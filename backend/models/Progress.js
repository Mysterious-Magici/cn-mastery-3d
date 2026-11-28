import mongoose from "mongoose";

const progressSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, unique: true, default: "btech-student-1" },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    completedModules: [{ type: String }],
    badges: [{ type: String }],
    quizHistory: [
      {
        moduleId: String,
        score: Number,
        total: Number,
        date: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("Progress", progressSchema);