import mongoose from "mongoose";
import User from "../../models/User.js";
import { executeAiQuery } from "./aiService.js";

/**
 * Heuristic semantic expansion for common skill categories
 */
function getHeuristicSkillKeywords(query) {
  const q = (query || "").toLowerCase();
  const matchedSkills = new Set();
  let intent = "general skill exchange";

  if (q.includes("front") || q.includes("frontend") || q.includes("ui")) {
    intent = "Frontend Development";
    ["react", "javascript", "html", "css", "vue", "angular", "tailwind", "next.js", "frontend"].forEach((s) =>
      matchedSkills.add(s)
    );
  }

  if (q.includes("back") || q.includes("backend") || q.includes("server") || q.includes("api")) {
    intent = "Backend Development";
    ["node", "nodejs", "node.js", "express", "expressjs", "mongodb", "rest", "api", "sql", "postgresql", "backend"].forEach((s) =>
      matchedSkills.add(s)
    );
  }

  if (q.includes("full") || q.includes("fullstack") || q.includes("full-stack")) {
    intent = "Full-Stack Development";
    ["react", "node", "express", "mongodb", "javascript", "fullstack", "next.js"].forEach((s) =>
      matchedSkills.add(s)
    );
  }

  if (q.includes("python") || q.includes("data") || q.includes("ml") || q.includes("ai") || q.includes("machine learning")) {
    intent = "Python & Machine Learning / Data Science";
    ["python", "machine learning", "data science", "pandas", "numpy", "django", "fastapi", "deep learning", "ai"].forEach((s) =>
      matchedSkills.add(s)
    );
  }

  if (q.includes("design") || q.includes("figma") || q.includes("graphic") || q.includes("ux")) {
    intent = "UI/UX & Graphic Design";
    ["figma", "ui/ux", "graphic design", "adobe", "photoshop", "illustrator", "design"].forEach((s) =>
      matchedSkills.add(s)
    );
  }

  if (q.includes("dsa") || q.includes("c++") || q.includes("cpp") || q.includes("java") || q.includes("algorithm")) {
    intent = "Data Structures & Core Programming";
    ["c++", "dsa", "data structures", "algorithms", "java", "c", "competitive programming"].forEach((s) =>
      matchedSkills.add(s)
    );
  }

  // Also include the raw words from query that look like skills
  const words = q.split(/\s+/).filter((w) => w.length > 2 && !["want", "someone", "who", "can", "teach", "learn", "using", "with", "like"].includes(w));
  words.forEach((w) => matchedSkills.add(w));

  return {
    interpretedIntent: intent,
    keywords: Array.from(matchedSkills),
  };
}

/**
 * Natural language skill search across users
 */
export async function searchSkillsNaturally({ query, currentUserId }) {
  if (!query || !query.trim()) {
    return {
      query: "",
      interpretedIntent: "",
      keywords: [],
      users: [],
    };
  }

  const fallback = getHeuristicSkillKeywords(query);

  const systemPrompt = `You are the SkillSwap Natural Language Search Interpreter.
SkillSwap is a student skill-exchange platform.
Given a student's natural language search prompt (such as "I want someone who can teach me frontend development" or "I want to learn backend development using JavaScript"), extract:
1. "interpretedIntent": A concise label of the learning domain (e.g., "Frontend Web Development").
2. "keywords": An array of technical skill names and frameworks that directly or indirectly satisfy this query.
Output strict JSON matching:
{
  "interpretedIntent": "Frontend Web Development",
  "keywords": ["React", "HTML", "CSS", "JavaScript", "Vue", "Next.js"]
}`;

  const prompt = `Search Query: "${query}"`;

  const aiResult = await executeAiQuery({
    systemPrompt,
    prompt,
    jsonMode: true,
    fallbackFn: () => fallback,
  });

  const parsed = aiResult.data || fallback;
  const keywords =
    Array.isArray(parsed.keywords) && parsed.keywords.length > 0
      ? parsed.keywords
      : fallback.keywords;
  const interpretedIntent = parsed.interpretedIntent || fallback.interpretedIntent;

  // Build MongoDB query: find users who offer at least one of the keywords (case-insensitive)
  const regexPatterns = keywords.map((k) => new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));

  const filter = {
    skillsOffered: { $in: regexPatterns },
  };

  if (currentUserId) {
    filter._id = { $ne: currentUserId };
  }

  let candidateUsers = [];
  if (mongoose.connection.readyState === 1) {
    candidateUsers = await User.find(filter)
      .select("-password")
      .limit(20);
  }

  // Score and annotate candidates based on which skills matched
  const scoredUsers = candidateUsers.map((user) => {
    const matchedSkills = (user.skillsOffered || []).filter((offered) =>
      keywords.some((kw) => offered.toLowerCase().includes(kw.toLowerCase()) || kw.toLowerCase().includes(offered.toLowerCase()))
    );

    const matchReason = matchedSkills.length > 0
      ? `Teaches ${matchedSkills.join(", ")}, which matches your goal of learning ${interpretedIntent}.`
      : `Offers skills related to your search for ${interpretedIntent}.`;

    return {
      _id: user._id,
      fullName: user.fullName,
      profilePic: user.profilePic,
      college: user.college,
      branch: user.branch,
      rating: user.rating,
      reviewsCount: user.reviewsCount,
      skillsOffered: user.skillsOffered,
      skillsWanted: user.skillsWanted,
      bio: user.bio,
      matchedSkills,
      matchReason,
      relevanceScore: Math.min(100, matchedSkills.length * 30 + (user.rating ? user.rating * 5 : 0)),
    };
  });

  // Sort by relevance score descending
  scoredUsers.sort((a, b) => b.relevanceScore - a.relevanceScore);

  return {
    query,
    interpretedIntent,
    keywords,
    totalMatches: scoredUsers.length,
    users: scoredUsers,
    source: aiResult.source || "ai",
  };
}
