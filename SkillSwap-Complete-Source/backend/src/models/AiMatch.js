import mongoose from "mongoose";

const aiMatchSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    matchedUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    compatibilityScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    reasons: {
      type: [String],
      default: [],
    },
    matchedSkills: {
      userLearnsFromPartner: {
        type: [String],
        default: [],
      },
      partnerLearnsFromUser: {
        type: [String],
        default: [],
      },
    },
  },
  {
    timestamps: true,
  }
);

aiMatchSchema.index({ userId: 1, matchedUserId: 1 }, { unique: true });

const AiMatch = mongoose.model("AiMatch", aiMatchSchema);

export default AiMatch;
