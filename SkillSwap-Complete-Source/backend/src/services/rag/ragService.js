import mongoose from "mongoose";
import { PromptTemplate } from "@langchain/core/prompts";
import User from "../../models/User.js";
import { executeAiQuery } from "../ai/aiService.js";

/**
 * 1. Mathematical Cosine Similarity for Vector Embeddings
 * Computes: (A . B) / (||A|| * ||B||)
 */
export function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length || vecA.length === 0) {
    return 0;
  }
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Sparse token features hashed locally, with no embedding provider or stored vectors.
export function getEmbedding(text) {
  const vector = new Array(2048).fill(0);
  const tokens = String(text || "").toLowerCase().match(/[\p{L}\p{N}+#]+/gu) || [];
  for (const token of tokens) {
    let hash = 0;
    for (const char of token) hash = Math.imul(hash, 31) + char.codePointAt(0);
    vector[hash & 2047] = 1;
  }
  return vector;
}

export async function retrieveSkillSwapContext(query, currentUserId = null) {
  let candidates = [];

  if (mongoose.connection.readyState === 1) {
    const filter = {
      skillsOffered: { $exists: true, $not: { $size: 0 } },
    };
    if (currentUserId) {
      filter._id = { $ne: currentUserId };
    }
    candidates = await User.find(filter).select("fullName profilePic college branch rating reviewsCount skillsOffered skillsWanted bio").limit(30).lean();
  }

  if (candidates.length === 0) {
    return {
      candidates: [],
      contextText: "No registered peer mentors found in the database.",
    };
  }

  // Compute similarity / keyword relevance
  const queryVec = await getEmbedding(query);
  const scored = [];

  for (const user of candidates) {
    const userSummary = `${user.fullName} teaches ${user.skillsOffered?.join(", ") || ""}. Bio: ${user.bio || ""}`;
    const userVec = await getEmbedding(userSummary);
    const score = cosineSimilarity(queryVec, userVec);

    scored.push({
      user,
      similarityScore: score,
    });
  }

  // Sort descending by similarity
  scored.sort((a, b) => b.similarityScore - a.similarityScore);
  const topCandidates = scored.slice(0, 10).map((s) => s.user);

  // Build clean text context for LLM augmentation
  const contextLines = topCandidates.map((u, i) => {
    return `[Mentor ${i + 1}] ID: ${u._id} | Name: ${u.fullName} | College: ${u.college || "N/A"} | Teaches: ${u.skillsOffered?.join(", ")} | Rating: ${u.rating || 0} | Bio: ${u.bio || "No bio"}`;
  });

  return {
    candidates: topCandidates,
    contextText: contextLines.join("\n"),
  };
}

/**
 * 3. LangChain PromptTemplate definition
 */
export const ragPromptTemplate = PromptTemplate.fromTemplate(`
You are the SkillSwap RAG (Retrieval-Augmented Generation) Search Assistant.
Your task is to recommend suitable student mentors from the RETRIEVED DATABASE CONTEXT below to satisfy the student's search request.

RETRIEVED SKILLSWAP CONTEXT:
{context}

STUDENT SEARCH QUERY:
"{query}"

Instructions:
1. Identify the domain intent (e.g. "Frontend Development", "Backend Development", "Data Science").
2. Extract the key technical skills needed.
3. Compare the query against each mentor in the retrieved context.
4. Output STRICT JSON matching this exact structure:
{{
  "interpretedIntent": "Frontend Development",
  "keywords": ["React", "JavaScript", "HTML", "CSS"],
  "mentorExplanations": [
    {{
      "mentorId": "mentor_id_from_context",
      "matchedSkills": ["React", "JavaScript"],
      "matchReason": "Teaches React and JavaScript which directly cover frontend development.",
      "relevanceScore": 92
    }}
  ]
}}
`);

/**
 * 4. Execute RAG Search Pipeline (Retrieve -> Augment -> Generate)
 * Replaces or enhances the standard search endpoint
 */
export async function searchWithRag({ query, currentUserId = null }) {
  if (!query || !query.trim()) {
    return {
      query: "",
      interpretedIntent: "",
      keywords: [],
      totalMatches: 0,
      users: [],
      rag: true,
    };
  }

  // Step 1: RETRIEVE relevant data from MongoDB
  const { candidates, contextText } = await retrieveSkillSwapContext(query, currentUserId);

  // Step 2: AUGMENT prompt using LangChain PromptTemplate
  const formattedPrompt = await ragPromptTemplate.format({
    context: contextText,
    query: query.trim(),
  });

  const systemPrompt = "You are the SkillSwap RAG Search Assistant. Return strict JSON grounded in the retrieved context.";

  // Step 3: GENERATE grounded response using LLM (or heuristic fallback)
  const fallbackFn = () => {
    const terms = new Set(query.toLowerCase().match(/[\p{L}\p{N}+#]+/gu) || []);
    if (terms.has("frontend")) ["react", "vue", "angular", "html", "css"].forEach(t => terms.add(t));
    if (terms.has("backend")) ["node", "express", "django", "fastapi"].forEach(t => terms.add(t));
    const mentorExplanations = candidates.flatMap(user => {
      const matchedSkills = user.skillsOffered.filter(skill =>
        skill.toLowerCase().split(/[^\p{L}\p{N}+#]+/u).some(token =>
          token && terms.has(token)));
      if (!matchedSkills.length) return [];
      return [{
        mentorId: String(user._id),
        matchedSkills,
        matchReason: "Teaches " + matchedSkills.join(", "),
        relevanceScore: Math.min(100, 70 + matchedSkills.length * 10),
      }];
    });
    const keywords = [...new Set([
      ...mentorExplanations.flatMap(item => item.matchedSkills),
      ...[...terms].filter(t => !/^(i|need|someone|who|can|teach|me|a|the|to|learn|and|for|in|with)$/.test(t)),
    ])];
    return {
      interpretedIntent: "Skill Exchange Retrieval",
      keywords,
      mentorExplanations,
    };
  };

  const aiResult = await executeAiQuery({
    systemPrompt,
    prompt: formattedPrompt,
    jsonMode: true,
    fallbackFn,
  });

  const parsed = aiResult.data || fallbackFn();
  const interpretedIntent = parsed.interpretedIntent || "Skill Exchange Search";
  const keywords = Array.isArray(parsed.keywords) ? parsed.keywords : [query];
  const explanations = Array.isArray(parsed.mentorExplanations) ? parsed.mentorExplanations : [];

  // Merge LLM generated explanations with the retrieved candidate documents
  const enrichedUsers = candidates.map((cand) => {
    const matchedExp = explanations.find((exp) => String(exp.mentorId) === String(cand._id));
    const matchedSkills = matchedExp?.matchedSkills || (aiResult.source === "fallback" ? [] : null) || (cand.skillsOffered || []).filter((s) =>
      keywords.some((k) => s.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(s.toLowerCase()))
    );

    return {
      _id: cand._id,
      fullName: cand.fullName,
      profilePic: cand.profilePic,
      college: cand.college,
      branch: cand.branch,
      rating: cand.rating,
      reviewsCount: cand.reviewsCount,
      skillsOffered: cand.skillsOffered,
      skillsWanted: cand.skillsWanted,
      bio: cand.bio,
      matchedSkills,
      matchReason:
        matchedExp?.matchReason ||
        `Teaches ${matchedSkills.join(", ") || "relevant skills"} matching your goal of ${interpretedIntent}.`,
      relevanceScore: matchedExp?.relevanceScore || Math.min(95, Math.max(60, matchedSkills.length * 30 + 30)),
    };
  });

  // Filter out candidates with 0 relevance if we have many
  const filteredUsers = enrichedUsers.filter((u) => u.matchedSkills.length > 0);
  filteredUsers.sort((a, b) => b.relevanceScore - a.relevanceScore);

  return {
    query,
    interpretedIntent,
    keywords,
    totalMatches: filteredUsers.length,
    users: filteredUsers,
    source: aiResult.source || "ai",
    rag: true,
    ragMethod: "RAG-style retrieval using MongoDB context + LangChain prompt",
  };
}
