import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { matchUserPair, getTopSkillMatches } from "../services/ai/matchingService.js";
import { recommendSkillsForUser } from "../services/ai/recommendationService.js";
import {
  generateRoadmap,
  saveUserRoadmap,
  getUserRoadmaps,
} from "../services/ai/roadmapService.js";
import {
  analyzeUserProfile,
  generateSkillDescription,
} from "../services/ai/profileService.js";
import { searchWithRag } from "../services/rag/ragService.js";
import { runAssistantGraph } from "../services/langgraph/assistantGraph.js";
import { cacheGet, cacheSet } from "../services/cache.js";

/**
 * 1. AI Skill Matching System
 * POST /api/ai/match
 */
export const matchSkills = asyncHandler(async (req, res) => {
  const { targetUserId } = req.body;

  if (targetUserId) {
    if (String(targetUserId) === String(req.user._id)) {
      throw new ApiError(400, "Cannot calculate skill match with yourself");
    }

    const targetUser = await User.findById(targetUserId).select("-password");
    if (!targetUser) {
      throw new ApiError(404, "Target user not found");
    }

    const matchResult = await matchUserPair(req.user, targetUser);
    return res.status(200).json({
      success: true,
      match: matchResult,
    });
  }

  // Get top matches across platform for current user
  const matches = await getTopSkillMatches(req.user);
  res.status(200).json({
    success: true,
    count: matches.length,
    matches,
  });
});

/**
 * 2. AI Skill Recommendations (with memory Caching)
 * POST /api/ai/recommend-skills
 */
export const recommendSkills = asyncHandler(async (req, res) => {
  const userProfile = {
    skillsOffered: req.body.skillsOffered || req.user.skillsOffered || [],
    skillsWanted: req.body.skillsWanted || req.user.skillsWanted || [],
    branch: req.body.branch || req.user.branch || "",
    college: req.body.college || req.user.college || "",
    bio: req.body.bio || req.user.bio || "",
  };

  // Simple memory cache lookup
  const cacheKey = `ai:recs:${req.user._id}:${(userProfile.skillsOffered || []).slice().sort().join(",")}`;
  const cached = await cacheGet(cacheKey);
  if (cached) {
    return res.status(200).json({
      ...cached,
      cached: true,
    });
  }

  const result = await recommendSkillsForUser(userProfile);

  // Cache in memory for 1 hour (3600 seconds)
  await cacheSet(cacheKey, result, 3600);

  res.status(200).json(result);
});

/**
 * 3. AI Learning Roadmap Generator (with memory Caching)
 * POST /api/ai/generate-roadmap
 */
export const createRoadmap = asyncHandler(async (req, res) => {
  const { goal } = req.body;

  if (!goal || !goal.trim()) {
    throw new ApiError(400, "Please provide a career or learning goal");
  }

  const cleanGoal = goal.trim();
  const cacheKey = `ai:roadmap:${req.user._id}:${cleanGoal.toLowerCase()}:${(req.user.skillsOffered || []).slice().sort().join(",")}`;

  // Simple memory cache lookup
  const cached = await cacheGet(cacheKey);
  if (cached) {
    return res.status(200).json({
      ...cached,
      cached: true,
    });
  }

  const roadmap = await generateRoadmap({
    goal: cleanGoal,
    user: req.user,
  });

  const responseData = {
    success: true,
    roadmap,
  };

  // Cache in memory for 2 hours (7200 seconds)
  await cacheSet(cacheKey, responseData, 7200);

  res.status(200).json(responseData);
});

/**
 * Save Roadmap
 * POST /api/ai/save-roadmap
 */
export const saveRoadmap = asyncHandler(async (req, res) => {
  const { goal, summary, estimatedDuration, steps } = req.body;

  if (!goal || !Array.isArray(steps) || steps.length === 0) {
    throw new ApiError(400, "Roadmap goal and steps are required");
  }

  const saved = await saveUserRoadmap(req.user._id, {
    goal,
    summary,
    estimatedDuration,
    steps,
  });

  res.status(201).json({
    success: true,
    message: "Roadmap saved successfully",
    roadmap: saved,
  });
});

/**
 * Get Saved Roadmaps
 * GET /api/ai/roadmaps
 */
export const fetchRoadmaps = asyncHandler(async (req, res) => {
  const roadmaps = await getUserRoadmaps(req.user._id);
  res.status(200).json({
    success: true,
    count: roadmaps.length,
    roadmaps,
  });
});

/**
 * 4. AI Profile Analyzer
 * POST /api/ai/analyze-profile
 */
export const analyzeProfile = asyncHandler(async (req, res) => {
  const userToAnalyze = {
    fullName: req.body.fullName ?? req.user.fullName,
    college: req.body.college ?? req.user.college,
    branch: req.body.branch ?? req.user.branch,
    year: req.body.year ?? req.user.year,
    skillsOffered: req.body.skillsOffered ?? req.user.skillsOffered ?? [],
    skillsWanted: req.body.skillsWanted ?? req.user.skillsWanted ?? [],
    bio: req.body.bio ?? req.user.bio ?? "",
    profilePic: req.body.profilePic ?? req.user.profilePic,
  };

  const analysis = await analyzeUserProfile(userToAnalyze);

  res.status(200).json({
    success: true,
    analysis,
  });
});

/**
 * 5. AI Skill Description Generator
 * POST /api/ai/generate-description
 */
export const generateDescription = asyncHandler(async (req, res) => {
  const { draft, skillName } = req.body;

  if (!draft || !draft.trim()) {
    throw new ApiError(400, "Please provide a rough description or draft notes");
  }

  const result = await generateSkillDescription({
    draft: draft.trim(),
    skillName: skillName ? skillName.trim() : "",
    user: req.user,
  });

  res.status(200).json(result);
});

/**
 * 6. AI Skill Search (Using RAG Pipeline + memory Cache)
 * POST /api/ai/search
 */
export const searchSkills = asyncHandler(async (req, res) => {
  const { query } = req.body;

  if (!query || !query.trim()) {
    throw new ApiError(400, "Search query is required");
  }

  const cleanQuery = query.trim();
  const cacheKey = `ai:search:${cleanQuery.toLowerCase()}:${req.user._id}`;

  // Simple memory cache lookup
  const cached = await cacheGet(cacheKey);
  if (cached) {
    return res.status(200).json({
      ...cached,
      cached: true,
    });
  }

  // RAG Search: Retrieve MongoDB context -> Augment with LangChain Prompt -> Generate grounded answer
  const searchResults = await searchWithRag({
    query: cleanQuery,
    currentUserId: req.user._id,
  });

  const responseData = {
    success: true,
    ...searchResults,
  };

  // Cache in memory for 30 minutes (1800 seconds)
  await cacheSet(cacheKey, responseData, 1800);

  res.status(200).json(responseData);
});

/**
 * 7. AI SkillSwap Assistant Chat (Using LangGraph 3-Node Workflow)
 * POST /api/ai/chat
 */
export const chatAssistant = asyncHandler(async (req, res) => {
  const { message, history } = req.body;

  if (!message || !message.trim()) {
    throw new ApiError(400, "Message cannot be empty");
  }

  // Execute LangGraph stateful assistant workflow:
  // Node 1 (understandIntent) -> [if skill search: Node 2 (ragSearch)] -> Node 3 (generateResponse)
  const chatResponse = await runAssistantGraph({
    message: message.trim(),
    history: Array.isArray(history) ? history : [],
    user: req.user,
  });

  res.status(200).json({
    success: true,
    ...chatResponse,
  });
});
