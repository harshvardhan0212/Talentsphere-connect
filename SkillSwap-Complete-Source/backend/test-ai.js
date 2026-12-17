/**
 * Verification Test Suite for SkillSwap AI Features
 * Includes:
 *   1. AI Skill Matching System
 *   2. AI Skill Recommendations
 *   3. AI Learning Roadmap Generator
 *   4. AI Profile Analyzer
 *   5. AI Skill Description Generator
 *   6. Natural Language Search
 *   7. Conversational Chat
 *   8. JSON extraction utility
 *   9. Memory Cache Client (Graceful offline handling)
 *  10. Basic RAG & Embeddings (Cosine similarity, retriever, LangChain prompt)
 *  11. LangGraph.js Stateful Assistant Workflow
 */
import { matchUserPair } from "./src/services/ai/matchingService.js";
import { recommendSkillsForUser } from "./src/services/ai/recommendationService.js";
import { generateRoadmap } from "./src/services/ai/roadmapService.js";
import {
  analyzeUserProfile,
  generateSkillDescription,
} from "./src/services/ai/profileService.js";
import { searchSkillsNaturally } from "./src/services/ai/searchService.js";
import { chatWithAssistant } from "./src/services/ai/chatService.js";
import { extractJsonFromText } from "./src/services/ai/aiService.js";

// New Memory, RAG, and LangGraph modules
import {
  cacheGet,
  cacheSet,
  cacheDel,
} from "./src/services/cache.js";
import {
  cosineSimilarity,
  getEmbedding,
  retrieveSkillSwapContext,
  ragPromptTemplate,
  searchWithRag,
} from "./src/services/rag/ragService.js";
import { runAssistantGraph } from "./src/services/langgraph/assistantGraph.js";

let passedCount = 0;
let totalCount = 0;

function assert(condition, message) {
  totalCount++;
  if (condition) {
    console.log(`  ✓ ${message}`);
    passedCount++;
  } else {
    console.error(`  ✗ FAILED: ${message}`);
  }
}

async function runTests() {
  console.log("==================================================");
  console.log("🧪 RUNNING SKILLSWAP FULL AI TEST SUITE");
  console.log("   (Includes GenAI, Memory, RAG, LangChain, LangGraph)");
  console.log("==================================================\n");

  const mockUserA = {
    _id: "660000000000000000000001",
    fullName: "Aarav Sharma",
    skillsOffered: ["JavaScript", "React", "HTML/CSS"],
    skillsWanted: ["Python", "Machine Learning"],
    college: "National Institute of Technology",
    branch: "Computer Science",
    bio: "Passionate web developer looking to learn Python for data science.",
  };

  const mockUserB = {
    _id: "660000000000000000000002",
    fullName: "Priya Patel",
    skillsOffered: ["Python", "Django", "Data Science"],
    skillsWanted: ["React", "Frontend"],
    college: "National Institute of Technology",
    branch: "Computer Science",
    bio: "Python developer wanting to master modern React frontend interfaces.",
  };

  // 1. Test AI Matching
  console.log("1. Testing AI Skill Matching System...");
  const match = await matchUserPair(mockUserA, mockUserB);
  assert(typeof match.score === "number" && match.score >= 70, `Match score is high for mutual swap (${match.score}%)`);
  assert(Array.isArray(match.reasons) && match.reasons.length >= 2, `Match reasons generated (${match.reasons.length} reasons)`);
  assert(
    match.reasons.some((r) => r.toLowerCase().includes("python") || r.toLowerCase().includes("react")),
    "Reasons mention mutual skills (Python/React)"
  );

  // 2. Test Skill Recommendations
  console.log("\n2. Testing AI Skill Recommendations...");
  const recs = await recommendSkillsForUser(mockUserA);
  assert(Array.isArray(recs.recommendations) && recs.recommendations.length > 0, `Recommendations generated (${recs.recommendations?.length})`);
  assert(
    recs.recommendations.every((r) => r.skill && r.reason && r.category),
    "Each recommendation includes skill, category, and personalized reason"
  );

  // 3. Test Roadmap Generator
  console.log("\n3. Testing AI Learning Roadmap Generator...");
  const roadmap = await generateRoadmap({
    goal: "Full-Stack Web Developer",
    user: mockUserA,
  });
  assert(roadmap.goal.toLowerCase().includes("full-stack"), "Roadmap matches requested goal");
  assert(Array.isArray(roadmap.steps) && roadmap.steps.length >= 4, `Roadmap contains ${roadmap.steps?.length} progressive steps`);
  assert(
    roadmap.steps.some((s) => s.status === "completed"),
    "Recognizes user's current skills and marks completed steps"
  );
  assert(
    roadmap.steps.some((s) => s.status === "in-progress" || s.status === "upcoming"),
    "Contains upcoming / in-progress milestones"
  );

  // 4. Test Profile Analyzer
  console.log("\n4. Testing AI Profile Analyzer...");
  const analysis = await analyzeUserProfile(mockUserA);
  assert(typeof analysis.score === "number" && analysis.score > 0 && analysis.score <= 100, `Profile strength score calculated: ${analysis.score}/100`);
  assert(Array.isArray(analysis.strengths) && analysis.strengths.length > 0, "Identified strengths in profile");
  assert(Array.isArray(analysis.suggestions) && analysis.suggestions.length > 0, "Generated actionable improvement suggestions");

  // 5. Test Skill Description Generator
  console.log("\n5. Testing AI Skill Description Generator...");
  const desc = await generateSkillDescription({
    draft: "I know React and have made two projects",
    skillName: "React",
    user: mockUserA,
  });
  assert(desc.descriptions && typeof desc.descriptions.professional === "string", "Generated professional description");
  assert(typeof desc.descriptions.concise === "string", "Generated concise description");
  assert(typeof desc.descriptions.detailed === "string", "Generated detailed description");

  // 6. Test AI Skill Search
  console.log("\n6. Testing AI Skill Search (Natural Language)...");
  const searchA = await searchSkillsNaturally({
    query: "I want someone who can teach me frontend development",
  });
  assert(searchA.interpretedIntent.toLowerCase().includes("frontend"), "Interprets frontend development intent");
  assert(
    searchA.keywords.some((k) => ["react", "javascript", "html", "css"].includes(k.toLowerCase())),
    "Expands query into underlying skills (React, HTML, CSS, JS)"
  );

  // 7. Test AI Assistant Chat
  console.log("\n7. Testing AI SkillSwap Assistant Chat...");
  const chatReply = await chatWithAssistant({
    message: "I know C++ and want to learn machine learning. What should I learn first?",
    history: [],
    user: mockUserA,
  });
  assert(typeof chatReply.reply === "string" && chatReply.reply.length > 50, "Assistant provided a detailed reply");
  assert(
    chatReply.reply.toLowerCase().includes("python"),
    "Assistant recommends Python for C++ learners"
  );

  // 8. Test JSON Extractor Utility
  console.log("\n8. Testing JSON extraction utility...");
  const jsonWithMarkdown = "```json\n{\n  \"score\": 95,\n  \"status\": \"ok\"\n}\n```";
  const parsed = extractJsonFromText(jsonWithMarkdown);
  assert(parsed && parsed.score === 95, "Correctly extracts JSON from markdown fence");

  // ==========================================================
  // NEW TESTS: REDIS, RAG, EMBEDDINGS, LANGCHAIN, LANGGRAPH
  // ==========================================================

  await cacheSet("test", { ok: true }, 60);
  assert((await cacheGet("test"))?.ok, "Memory cache round trip");
  await cacheDel("test");
  assert(await cacheGet("test") === null, "Cache deletion");
  await cacheSet("expired", true, 0);
  assert(await cacheGet("expired") === null, "Cache expiration");

  // 10. Test Mathematical Cosine Similarity (Vector Embeddings)
  console.log("\n10. Testing Vector Embeddings & Cosine Similarity...");
  const vec1 = [1, 0, 0, 1];
  const vec2 = [1, 0, 0, 1];
  const vecOrthogonal = [0, 1, 1, 0];

  const identicalSim = cosineSimilarity(vec1, vec2);
  const orthogonalSim = cosineSimilarity(vec1, vecOrthogonal);

  assert(Math.abs(identicalSim - 1.0) < 0.001, `Identical vectors have cosine similarity = 1.0 (got ${identicalSim})`);
  assert(Math.abs(orthogonalSim - 0.0) < 0.001, `Orthogonal vectors have cosine similarity = 0.0 (got ${orthogonalSim})`);

  const embeddingA = await getEmbedding("frontend web development with React");
  const embeddingB = await getEmbedding("frontend React JavaScript development");
  assert(Array.isArray(embeddingA) && embeddingA.length > 0, `Generated embedding vector with ${embeddingA.length} dimensions`);
  const semanticSim = cosineSimilarity(embeddingA, embeddingB);
  assert(semanticSim > 0.5, `Related technical concepts have strong cosine similarity (${semanticSim.toFixed(2)})`);

  // 11. Test LangChain PromptTemplate & RAG Retriever
  console.log("\n11. Testing LangChain.js Prompt Template & RAG Pipeline...");
  assert(typeof ragPromptTemplate.format === "function", "LangChain PromptTemplate is properly initialized");

  const formattedPrompt = await ragPromptTemplate.format({
    context: "[Mentor 1] Aarav Sharma | Teaches: React, Node.js",
    query: "Find React mentor",
  });
  assert(formattedPrompt.includes("Aarav Sharma") && formattedPrompt.includes("Find React mentor"), "LangChain formats context + query into prompt");

  const ragResult = await searchWithRag({
    query: "I need someone who can teach frontend development",
    currentUserId: "660000000000000000000001",
  });
  assert(ragResult.rag === true, "RAG pipeline executed and flagged result with rag: true");
  assert(typeof ragResult.interpretedIntent === "string", `RAG interpreted intent: "${ragResult.interpretedIntent}"`);
  assert(Array.isArray(ragResult.keywords) && ragResult.keywords.length > 0, `RAG extracted skills: ${ragResult.keywords.join(", ")}`);
  assert(Array.isArray(ragResult.users), "RAG returned ranked candidate users array");

  // 12. Test LangGraph Stateful Assistant Workflow
  console.log("\n12. Testing LangGraph.js Stateful Workflow...");
  
  // Test Path A: Query with skill search intent -> should trigger ragSearch node
  const graphResultSearch = await runAssistantGraph({
    message: "Can you find someone who can teach me Python and Django?",
    history: [],
    user: mockUserA,
  });

  assert(graphResultSearch.langgraph === true, "LangGraph workflow completed successfully");
  assert(graphResultSearch.intent === "skill_search", `LangGraph classified intent as 'skill_search' (got '${graphResultSearch.intent}')`);
  assert(typeof graphResultSearch.reply === "string" && graphResultSearch.reply.length > 10, "LangGraph generated final response");
  assert(Array.isArray(graphResultSearch.suggestedQuestions), "LangGraph returned suggested questions");

  // Test Path B: General greeting -> routes directly to generateResponse
  const graphResultGeneral = await runAssistantGraph({
    message: "Hello! What can you help me with on SkillSwap?",
    history: [],
    user: mockUserA,
  });
  assert(graphResultGeneral.intent === "general", `LangGraph classified general query as 'general' (got '${graphResultGeneral.intent}')`);
  assert(typeof graphResultGeneral.reply === "string", "LangGraph produced conversational answer for general query");

  console.log("\n==================================================");
  console.log(`🏁 TEST RESULTS: ${passedCount} / ${totalCount} PASSED`);
  console.log("==================================================");

  if (passedCount !== totalCount) {
    process.exit(1);
  }

  // Allow Node event loop to cleanly exit if timers are pending
  process.exit(0);
}

runTests().catch((err) => {
  console.error("Test run error:", err);
  process.exit(1);
});
