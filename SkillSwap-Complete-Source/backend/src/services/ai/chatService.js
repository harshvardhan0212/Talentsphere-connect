import { executeAiQuery } from "./aiService.js";

/**
 * Intelligent domain-specific response generator when LLM API is unavailable
 */
function getHeuristicChatResponse(message, user) {
  const msg = (message || "").toLowerCase();

  if (msg.includes("c++") && (msg.includes("ml") || msg.includes("machine learning"))) {
    return {
      reply: `Since you already know C++, you have a fantastic foundation in memory management and algorithmic thinking! To transition into Machine Learning, I recommend starting with:
1. **Python Essentials**: Fast syntax ramp-up, leveraging your strong OOP foundation.
2. **Scientific Libraries**: NumPy, Pandas, and Matplotlib for manipulating datasets.
3. **Core Statistics & Linear Algebra**: Probability distributions, matrix math, and gradient descent intuition.
4. **Machine Learning Frameworks**: Scikit-Learn for classical algorithms, then PyTorch for deep neural networks.

You can also use SkillSwap's **Discover** tab to find peers offering Python or Data Science who want to learn C++ from you!`,
      suggestedQuestions: [
        "What are great starter projects combining C++ and ML?",
        "How do I create a study roadmap on SkillSwap?",
        "What questions should I ask a potential Python partner?",
      ],
      suggestedAction: {
        label: "Create ML Roadmap",
        route: "/roadmap",
      },
    };
  }

  if (msg.includes("roadmap") || msg.includes("learning plan") || msg.includes("what to learn")) {
    return {
      reply: `I can help you build a personalized learning roadmap! 
On SkillSwap, roadmaps analyze what you already teach (like ${
        (user?.skillsOffered || []).slice(0, 2).join(", ") || "your current skills"
      }) and what you want to learn (like ${
        (user?.skillsWanted || []).slice(0, 2).join(", ") || "your target skills"
      }).

You can head over to our **AI Roadmap Generator** to create a structured timeline with milestone checklists!`,
      suggestedQuestions: [
        "Generate a Full-Stack Web Development roadmap",
        "How do I find a partner to learn with?",
        "How do I boost my profile strength?",
      ],
      suggestedAction: {
        label: "Open AI Roadmap Generator",
        route: "/roadmap",
      },
    };
  }

  if (msg.includes("partner") || msg.includes("find") || msg.includes("match") || msg.includes("swap")) {
    return {
      reply: `SkillSwap matches you based on mutual learning compatibility! 
- Check the **Dashboard** for your top AI Skill Matches with match scores (e.g. 92% Match).
- Or use the **Discover** tab and try our **AI Natural Language Search** (e.g. *"I want someone who can teach me frontend development"*).
- When you find a partner, send them a Skill Request specifying what you want to learn!`,
      suggestedQuestions: [
        "What message should I send when requesting a skill swap?",
        "What questions should I ask in our first session?",
        "How do ratings and reviews work on SkillSwap?",
      ],
      suggestedAction: {
        label: "Find Partners on Discover",
        route: "/discover",
      },
    };
  }

  if (msg.includes("question") || msg.includes("ask") || msg.includes("first session")) {
    return {
      reply: `Here are 5 great icebreaker questions to ask a new SkillSwap partner:
1. *"What kind of projects have you built using this skill?"*
2. *"How do you prefer to learn — code reviews, live pair programming, or sharing resource links?"*
3. *"How much time each week can you dedicate to our skill exchange?"*
4. *"What is the main concept you're hoping I can explain to you in return?"*
5. *"Would you like to set up a shared GitHub repo or Figma file for our practice sessions?"*`,
      suggestedQuestions: [
        "How do I propose a realistic schedule?",
        "How do I update my profile bio?",
      ],
    };
  }

  if (msg.includes("profile") || msg.includes("improve") || msg.includes("strength")) {
    return {
      reply: `To make your SkillSwap profile attract the best partners:
1. **List 3+ skills offered** and **2+ skills wanted** so our AI matchmaking engine finds complementary peers.
2. **Use our AI Description Generator** in the Profile tab to convert casual notes into a polished bio.
3. **Add your College & Branch** to connect with classmates and campus learners.
4. **Upload a clear profile picture** to build trust!`,
      suggestedQuestions: [
        "Help me write a professional bio for React",
        "How do reviews affect my match ranking?",
      ],
      suggestedAction: {
        label: "Improve Profile",
        route: "/profile",
      },
    };
  }

  // Default helpful response
  return {
    reply: `Hello ${user?.fullName ? user.fullName.split(" ")[0] : "there"}! I'm your SkillSwap AI Assistant. 

I can help you:
- Find high-compatibility skill partners
- Formulate personalized learning roadmaps
- Polish your profile descriptions and bio
- Prepare questions for partner learning sessions
- Explore trending technologies that match your background

What would you like to explore today?`,
    suggestedQuestions: [
      "Find the best skill partners for me",
      "Generate a personalized learning roadmap",
      "What skills should I learn next?",
      "How do I get started with a skill exchange?",
    ],
  };
}

/**
 * Handle AI assistant chat conversation
 */
export async function chatWithAssistant({ message, history = [], user }) {
  const fallback = getHeuristicChatResponse(message, user);

  const systemPrompt = `You are the SkillSwap AI Assistant, a warm, knowledgeable mentor embedded in the SkillSwap student skill-exchange platform.
SkillSwap helps students swap skills (e.g. User A teaches React and learns Python; User B teaches Python and learns React).
Platform features include:
- AI Skill Partner Matching with compatibility percentage & mutual reasons
- AI Skill Recommendations & Natural Language Search
- AI Learning Roadmap Generator
- AI Profile Strength Analyzer & Description Generator
- Real-time chat, Skill Requests, Reviews, and Geo-nearby learner discovery.

Context of current user:
- Name: ${user?.fullName || "Student"}
- Skills Offered: ${JSON.stringify(user?.skillsOffered || [])}
- Skills Wanted: ${JSON.stringify(user?.skillsWanted || [])}
- College: ${user?.college || "N/A"}
- Branch: ${user?.branch || "N/A"}

Provide helpful, encouraging, concise answers formatted cleanly with markdown bullets or numbers.
Keep advice grounded in skill exchange, student learning, and SkillSwap features.
Output strict JSON matching:
{
  "reply": "Your markdown answer here...",
  "suggestedQuestions": ["Follow-up question 1?", "Follow-up question 2?"],
  "suggestedAction": {
    "label": "Optional button label e.g. View Discover",
    "route": "/discover"
  }
}`;

  const prompt = `Conversation history:
${history.slice(-4).map((h) => `${h.role === "user" ? "User" : "Assistant"}: ${h.text}`).join("\n")}

User says: "${message}"`;

  const result = await executeAiQuery({
    systemPrompt,
    prompt,
    jsonMode: true,
    fallbackFn: () => fallback,
  });

  const parsed = result.data || fallback;

  return {
    reply: parsed.reply || fallback.reply,
    suggestedQuestions:
      Array.isArray(parsed.suggestedQuestions) && parsed.suggestedQuestions.length > 0
        ? parsed.suggestedQuestions
        : fallback.suggestedQuestions,
    suggestedAction: parsed.suggestedAction || fallback.suggestedAction,
    source: result.source || "ai",
  };
}
