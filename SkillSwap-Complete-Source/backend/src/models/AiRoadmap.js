import mongoose from "mongoose";

const roadmapStepSchema = new mongoose.Schema(
  {
    stepNumber: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    skillsCovered: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["completed", "in-progress", "upcoming"],
      default: "upcoming",
    },
    estimatedTime: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const aiRoadmapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    goal: {
      type: String,
      required: true,
      trim: true,
    },
    summary: {
      type: String,
      default: "",
    },
    estimatedDuration: {
      type: String,
      default: "",
    },
    steps: {
      type: [roadmapStepSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const AiRoadmap = mongoose.model("AiRoadmap", aiRoadmapSchema);

export default AiRoadmap;
