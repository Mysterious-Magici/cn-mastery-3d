import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import cnRoutes from "./routes/cnRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health Check Route
app.get("/", (req, res) => {
  res.json({ status: "OK", message: "CN Mastery Platform Backend is running" });
});

// Mount API Routes
app.use("/api/cn", cnRoutes);

// Connect to MongoDB Atlas and start server
const startServer = async () => {
  try {
    if (process.env.MONGO_URI && !process.env.MONGO_URI.includes("your_mongodb")) {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("[OK] Connected to MongoDB Atlas");
    } else {
      console.log("[WARN] MONGO_URI not set yet. Running in curriculum/AI-only mode.");
    }

    app.listen(PORT, () => {
      console.log(`[OK] Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("[FAIL] Server startup error:", err.message);
    process.exit(1);
  }
};

startServer();