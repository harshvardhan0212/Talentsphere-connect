import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  matchSkills,
  recommendSkills,
  createRoadmap,
  saveRoadmap,
  fetchRoadmaps,
  analyzeProfile,
  generateDescription,
  searchSkills,
  chatAssistant,
} from "../controllers/aiController.js";

const router = Router();

// Protect all AI routes with authentication
router.use(protect);

// 1. Skill Matching
router.post("/match", matchSkills);

// 2. Skill Recommendations
router.post("/recommend-skills", recommendSkills);

// 3. Learning Roadmap Generator
router.post("/generate-roadmap", createRoadmap);
router.post("/save-roadmap", saveRoadmap);
router.get("/roadmaps", fetchRoadmaps);

// 4. Profile Analyzer
router.post("/analyze-profile", analyzeProfile);

// 5. Skill Description Generator
router.post("/generate-description", generateDescription);

// 6. AI Skill Search (Natural Language)
router.post("/search", searchSkills);

// 7. AI Assistant Chat
router.post("/chat", chatAssistant);

export default router;
