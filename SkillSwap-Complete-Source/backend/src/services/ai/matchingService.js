import mongoose from "mongoose";
import User from "../../models/User.js";
import AiMatch from "../../models/AiMatch.js";
import { executeAiQuery } from "./aiService.js";

/**
 * Normalizes a skill string for comparison (lowercase, trimmed, stripping symbols)
 */
function normalizeSkill(s) {
  return String(s || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s+#]/g, "");
}

/**
 * Check if two skills are matching or semantically overlapping
 */
function skillsOverlap(skillA, skillB) {
  const a = normalizeSkill(skillA);
  const b = normalizeSkill(skillB);
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.includes(b) || b.includes(a)) return true;

  // Synonyms/equivalents
  const equivalents = [
    ["react", "reactjs", "react.js", "frontend", "front end"],
    ["node", "nodejs", "node.js", "backend", "express", "expressjs"],
    ["js", "javascript", "ecmascript"],
    ["ts", "typescript"],
    ["py", "python", "django", "flask"],
    ["machine learning", "ml", "data science", "ai", "deep learning"],
    ["ui", "ux", "ui/ux", "figma", "design", "graphic design"],
    ["c++", "cpp", "c", "dsa", "data structures"],
  ];

  for (const group of equivalents) {
    const hasA = group.some((item) => a.includes(item) || item.includes(a));
    const hasB = group.some((item) => b.includes(item) || item.includes(b));
    if (hasA && hasB) return true;
  }

  return false;
}

/**
 * Heuristic matching algorithm used as instant calculation or fallback
 */
function calculateHeuristicMatch(userA, userB) {
  const aOffered = userA.skillsOffered || [];
  const aWanted = userA.skillsWanted || [];
  const bOffered = userB.skillsOffered || [];
  const bWanted = userB.skillsWanted || [];

  const userLearnsFromPartner = [];
  const partnerLearnsFromUser = [];

  // Skills User A wants that User B offers
  for (const wanted of aWanted) {
    const matched = bOffered.find((offered) => skillsOverlap(wanted, offered));
    if (matched && !userLearnsFromPartner.includes(matched)) {
      userLearnsFromPartner.push(matched);
    }
  }

  // Skills User B wants that User A offers
  for (const wanted of bWanted) {
    const matched = aOffered.find((offered) => skillsOverlap(wanted, offered));
    if (matched && !partnerLearnsFromUser.includes(matched)) {
      partnerLearnsFromUser.push(matched);
    }
  }

  const reasons = [];
  let score = 20; // baseline

  if (userLearnsFromPartner.length > 0) {
    score += 35;
    reasons.push(
      `You want to learn ${userLearnsFromPartner.join(", ")} and they offer it.`
    );
  }

  if (partnerLearnsFromUser.length > 0) {
    score += 35;
    reasons.push(
      `They want to learn ${partnerLearnsFromUser.join(", ")} and you can teach it.`
    );
  }

  // Mutual perfect swap bonus
  if (userLearnsFromPartner.length > 0 && partnerLearnsFromUser.length > 0) {
    score = Math.min(98, score + 10);
    reasons.unshift("Direct mutual skill exchange: perfect pair match!");
  }

  // Complementary academic background
  if (userA.branch && userB.branch) {
    if (userA.branch.toLowerCase() === userB.branch.toLowerCase()) {
      score = Math.min(100, score + 5);
      reasons.push(`Both study ${userA.branch}.`);
    }
  }

  if (reasons.length === 0) {
    reasons.push("Potential peer learner exploring collaborative study.");
  }

  return {
    score: Math.min(100, Math.max(15, score)),
    reasons,
    matchedSkills: {
      userLearnsFromPartner,
      partnerLearnsFromUser,
    },
  };
}

/**
 * Match a specific pair of users using AI (with heuristic fallback)
 */
export async function matchUserPair(userA, userB) {
  const heuristic = calculateHeuristicMatch(userA, userB);

  const systemPrompt = `You are the SkillSwap AI Matchmaker. 
SkillSwap is a student skill-exchange platform where users swap knowledge.
Analyze User A (the current user) and User B (the prospective partner).
Calculate a realistic compatibility percentage (0 to 100) and generate 3-5 concise, compelling bullet reasons.
You MUST output strictly valid JSON matching this exact format:
{
  "score": 92,
  "reasons": [
    "You want to learn Python and they teach Python",
    "They want to learn React and you teach React",
    "Both of you share an interest in full-stack web applications"
  ],
  "matchedSkills": {
    "userLearnsFromPartner": ["Python"],
    "partnerLearnsFromUser": ["React"]
  }
}`;

  const prompt = `User A (Current User):
- Name: ${userA.fullName}
- Skills Offered (Can Teach): ${JSON.stringify(userA.skillsOffered || [])}
- Skills Wanted (Wants to Learn): ${JSON.stringify(userA.skillsWanted || [])}
- College: ${userA.college || "N/A"}
- Branch: ${userA.branch || "N/A"}
- Bio: ${userA.bio || "N/A"}

User B (Candidate Partner):
- Name: ${userB.fullName}
- Skills Offered (Can Teach): ${JSON.stringify(userB.skillsOffered || [])}
- Skills Wanted (Wants to Learn): ${JSON.stringify(userB.skillsWanted || [])}
- College: ${userB.college || "N/A"}
- Branch: ${userB.branch || "N/A"}
- Bio: ${userB.bio || "N/A"}`;

  const result = await executeAiQuery({
    systemPrompt,
    prompt,
    jsonMode: true,
    fallbackFn: () => heuristic,
  });

  const parsed = result.data || heuristic;
  const score = Number(parsed.score) || heuristic.score;
  const reasons = Array.isArray(parsed.reasons) && parsed.reasons.length
    ? parsed.reasons
    : heuristic.reasons;
  const matchedSkills = parsed.matchedSkills || heuristic.matchedSkills;

  // Persist or update match cache asynchronously if DB is connected
  try {
    if (mongoose.connection.readyState === 1) {
      await AiMatch.findOneAndUpdate(
        { userId: userA._id, matchedUserId: userB._id },
        {
          userId: userA._id,
          matchedUserId: userB._id,
          compatibilityScore: score,
          reasons,
          matchedSkills,
        },
        { upsert: true, new: true }
      );
    }
  } catch (err) {
    console.warn("Could not cache AI Match:", err.message);
  }

  return {
    score,
    reasons,
    matchedSkills,
    partner: {
      _id: userB._id,
      fullName: userB.fullName,
      profilePic: userB.profilePic,
      college: userB.college,
      branch: userB.branch,
      rating: userB.rating,
      skillsOffered: userB.skillsOffered,
      skillsWanted: userB.skillsWanted,
      bio: userB.bio,
    },
  };
}

/**
 * Find and rank top matching skill partners for the current user
 */
export async function getTopSkillMatches(currentUser, limit = 6) {
  const otherUsers = await User.find({
    _id: { $ne: currentUser._id },
    fullName: { $ne: "" },
    skillsOffered: { $exists: true, $not: { $size: 0 } },
  })
    .select("-password")
    .limit(30);

  if (!otherUsers.length) {
    return [];
  }

  // Pre-score using heuristic
  const scored = otherUsers.map((candidate) => {
    const match = calculateHeuristicMatch(currentUser, candidate);
    return {
      partner: candidate,
      score: match.score,
      reasons: match.reasons,
      matchedSkills: match.matchedSkills,
    };
  });

  // Sort descending by score
  scored.sort((a, b) => b.score - a.score);

  // Take top candidates
  const topCandidates = scored.slice(0, limit);

  // If top candidate has a high potential match and AI is enabled, enhance top candidate's reasons
  return topCandidates.map((item) => ({
    score: item.score,
    reasons: item.reasons,
    matchedSkills: item.matchedSkills,
    partner: {
      _id: item.partner._id,
      fullName: item.partner.fullName,
      profilePic: item.partner.profilePic,
      college: item.partner.college,
      branch: item.partner.branch,
      rating: item.partner.rating,
      reviewsCount: item.partner.reviewsCount,
      skillsOffered: item.partner.skillsOffered,
      skillsWanted: item.partner.skillsWanted,
      bio: item.partner.bio,
    },
  }));
}
