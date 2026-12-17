import { StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { retrieveSkillSwapContext } from "../rag/ragService.js";
import { chatWithAssistant } from "../ai/chatService.js";

/**
 * LangGraph.js Stateful Workflow for SkillSwap AI Assistant
 * 
 * Simple 3-Node Architecture:
 * 
 *   START
 *     ↓
 *   1. understandIntent (Classify: skill_search vs general)
 *     ↓
 *   Is it skill_search?
 *     ├── YES ──→ 2. ragSearch (Retrieve mentors from MongoDB context) ──┐
 *     └── NO  ──────────────────────────────────────────────────────────┼─→ 3. generateResponse
 *                                                                               ↓
 *                                                                              END
 */

// 1. Define the LangGraph State Annotation
export const AssistantStateAnnotation = Annotation.Root({
  message: Annotation({
    reducer: (_, next) => next,
    default: () => "",
  }),
  history: Annotation({
    reducer: (_, next) => next,
    default: () => [],
  }),
  user: Annotation({
    reducer: (_, next) => next,
    default: () => null,
  }),
  intent: Annotation({
    reducer: (_, next) => next,
    default: () => "general",
  }),
  ragContext: Annotation({
    reducer: (_, next) => next,
    default: () => "",
  }),
  retrievedUsers: Annotation({
    reducer: (_, next) => next,
    default: () => [],
  }),
  reply: Annotation({
    reducer: (_, next) => next,
    default: () => "",
  }),
  suggestedQuestions: Annotation({
    reducer: (_, next) => next,
    default: () => [],
  }),
  suggestedAction: Annotation({
    reducer: (_, next) => next,
    default: () => null,
  }),
});

// Node 1: Understand Intent
async function understandIntentNode(state) {
  const text = (state.message || "").toLowerCase();

  const isSearchIntent =
    text.includes("teach") ||
    text.includes("learn") ||
    text.includes("find") ||
    text.includes("mentor") ||
    text.includes("partner") ||
    text.includes("who can") ||
    text.includes("looking for") ||
    text.includes("frontend") ||
    text.includes("backend") ||
    text.includes("react") ||
    text.includes("python");

  const intent = isSearchIntent ? "skill_search" : "general";
  return { intent };
}

// Node 2: RAG Search (executes only when intent === "skill_search")
async function ragSearchNode(state) {
  try {
    const { candidates, contextText } = await retrieveSkillSwapContext(
      state.message,
      state.user?._id
    );

    return {
      ragContext: contextText,
      retrievedUsers: candidates,
    };
  } catch (err) {
    console.warn("[LangGraph ragSearchNode] Warning:", err.message);
    return {
      ragContext: "",
      retrievedUsers: [],
    };
  }
}

// Node 3: Generate Response using state context
async function generateResponseNode(state) {
  // If RAG context was retrieved, augment message with it
  let augmentedMessage = state.message;
  if (state.ragContext && state.ragContext.trim().length > 0) {
    augmentedMessage = `${state.message}\n\n[Retrieved Database Mentors Context for RAG]:\n${state.ragContext}`;
  }

  const result = await chatWithAssistant({
    message: augmentedMessage,
    history: state.history,
    user: state.user,
  });

  // Suggest discover action if mentors were retrieved
  let suggestedAction = result.suggestedAction;
  if (state.retrievedUsers && state.retrievedUsers.length > 0 && !suggestedAction) {
    suggestedAction = {
      label: "View Mentors on Discover",
      route: "/discover",
    };
  }

  return {
    reply: result.reply,
    suggestedQuestions: result.suggestedQuestions,
    suggestedAction,
  };
}

// Build and compile the LangGraph workflow
const workflow = new StateGraph(AssistantStateAnnotation)
  .addNode("understandIntent", understandIntentNode)
  .addNode("ragSearch", ragSearchNode)
  .addNode("generateResponse", generateResponseNode)
  .addEdge(START, "understandIntent")
  .addConditionalEdges("understandIntent", (state) => {
    if (state.intent === "skill_search") {
      return "ragSearch";
    }
    return "generateResponse";
  })
  .addEdge("ragSearch", "generateResponse")
  .addEdge("generateResponse", END);

export const assistantGraph = workflow.compile();

/**
 * Execute the stateful LangGraph Assistant workflow
 */
export async function runAssistantGraph({ message, history = [], user = null }) {
  const result = await assistantGraph.invoke({
    message,
    history,
    user,
  });

  return {
    reply: result.reply,
    suggestedQuestions: result.suggestedQuestions,
    suggestedAction: result.suggestedAction,
    intent: result.intent,
    ragUsed: Boolean(result.ragContext && result.ragContext.length > 0),
    langgraph: true,
  };
}
