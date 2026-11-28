import express from "express";
import multer from "multer";
import sharp from "sharp";
import Groq from "groq-sdk";
import Progress from "../models/Progress.js";
import { cnModules } from "../data/cnCurriculum.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});

const getGroqClient = () => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing in backend/.env");
  }
  return new Groq({ apiKey: process.env.GROQ_API_KEY });
};

// 1. GET all B.Tech Computer Networks modules
router.get("/modules", (req, res) => {
  res.json({ success: true, count: cnModules.length, modules: cnModules });
});

// 2. GET student progress & rewards
router.get("/progress/:studentId", async (req, res) => {
  try {
    let progress = await Progress.findOne({ studentId: req.params.studentId });
    if (!progress) {
      progress = await Progress.create({ studentId: req.params.studentId });
    }
    res.json({ success: true, progress });
  } catch (err) {
    res.status(500).json({ success: false, message: "Database error", error: err.message });
  }
});

// 3. POST submit quiz & calculate XP/Badges
router.post("/quiz/submit", async (req, res) => {
  try {
    const { studentId = "btech-student-1", moduleId, score, total } = req.body;
    const xpEarned = score * 25;

    let progress = await Progress.findOne({ studentId });
    if (!progress) {
      progress = new Progress({ studentId });
    }

    progress.xp += xpEarned;
    progress.level = Math.floor(progress.xp / 100) + 1;
    progress.quizHistory.push({ moduleId, score, total });

    if (score === total && !progress.completedModules.includes(moduleId)) {
      progress.completedModules.push(moduleId);
    }

    // Unlock Badges
    if (progress.xp >= 50 && !progress.badges.includes("Packet Explorer")) {
      progress.badges.push("Packet Explorer");
    }
    if (progress.completedModules.length >= 3 && !progress.badges.includes("Routing Ninja")) {
      progress.badges.push("Routing Ninja");
    }
    if (progress.completedModules.length === 7 && !progress.badges.includes("OSI Grandmaster")) {
      progress.badges.push("OSI Grandmaster");
    }

    await progress.save();
    res.json({ success: true, xpEarned, progress });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to save quiz score", error: err.message });
  }
});

// 4. POST Groq AI Computer Networks Tutor
router.post("/ai-tutor", async (req, res) => {
  try {
    const { question, topic = "Computer Networks" } = req.body;
    if (!question) {
      return res.status(400).json({ success: false, message: "Question is required." });
    }

    const groq = getGroqClient();
    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        {
          role: "system",
          content:
            "You are an expert B.Tech Computer Networks professor. Explain concepts clearly " +
            "with real-world analogies, exam-ready bullet points, and protocol examples. Keep answers concise.",
        },
        {
          role: "user",
          content: `Topic: ${topic}\nStudent Question: ${question}`,
        },
      ],
      temperature: 0.3,
      max_tokens: 1024,
    });

    res.json({
      success: true,
      answer: completion.choices[0].message.content,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Groq AI Tutor error", error: err.message });
  }
});

// 5. POST Image Processing (Sharp) + Groq Vision Network Diagram Analyzer
router.post("/analyze-diagram", upload.single("diagram"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Please upload a network diagram image." });
    }

    // Image Processing Pipeline with Sharp: resize, normalize contrast, sharpen edges, convert to JPEG
    const processedBuffer = await sharp(req.file.buffer)
      .resize({ width: 1024, withoutEnlargement: true })
      .normalize()
      .sharpen()
      .jpeg({ quality: 85 })
      .toBuffer();

    const metadata = await sharp(processedBuffer).metadata();
    const base64Image = processedBuffer.toString("base64");

    const groq = getGroqClient();
    const completion = await groq.chat.completions.create({
      model: "qwen/qwen3.8-27b",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text:
                req.body.prompt ||
                "Analyze this Computer Networks diagram for a B.Tech student. Identify the topology/layers/protocols shown, explain how data flows through it, and highlight any potential bottlenecks or exam key points.",
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      temperature: 0.2,
      max_tokens: 1024,
    });

    res.json({
      success: true,
      imageStats: {
        processedWidth: metadata.width,
        processedHeight: metadata.height,
        format: metadata.format,
        sizeKB: Math.round(processedBuffer.length / 1024),
      },
      analysis: completion.choices[0].message.content,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Diagram analysis error", error: err.message });
  }
});

export default router;