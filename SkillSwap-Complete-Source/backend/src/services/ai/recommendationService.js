import { executeAiQuery } from "./aiService.js";

/**
 * Heuristic fallback for skill recommendations
 */
function getHeuristicRecommendations(user) {
  const offered = (user.skillsOffered || []).map((s) => s.toLowerCase());
  const wanted = (user.skillsWanted || []).map((s) => s.toLowerCase());
  const allCurrent = [...offered, ...wanted];

  const recommendations = [];

  const checkHas = (skillSub) =>
    allCurrent.some((s) => s.includes(skillSub));

  if (checkHas("html") || checkHas("css") || checkHas("javascript") || checkHas("js")) {
    if (!checkHas("react")) {
      recommendations.push({
        skill: "React",
        category: "Frontend Framework",
        reason: "Builds naturally on your JavaScript knowledge and is the most requested frontend library.",
        difficulty: "Intermediate",
      });
    }
    if (!checkHas("typescript")) {
      recommendations.push({
        skill: "TypeScript",
        category: "Programming Language",
        reason: "Adds type safety to your JavaScript projects and is standard in modern web development.",
        difficulty: "Intermediate",
      });
    }
    if (!checkHas("node") && !checkHas("express")) {
      recommendations.push({
        skill: "Node.js & Express",
        category: "Backend Development",
        reason: "Empowers you to leverage your JavaScript skills on the server side to build full-stack apps.",
        difficulty: "Intermediate",
      });
    }
    if (!checkHas("tailwind")) {
      recommendations.push({
        skill: "Tailwind CSS",
        category: "UI Styling",
        reason: "Accelerates your web styling with modern utility-first CSS classes.",
        difficulty: "Beginner-Friendly",
      });
    }
  }

  if (checkHas("python") || checkHas("py")) {
    if (!checkHas("fastapi") && !checkHas("django")) {
      recommendations.push({
        skill: "FastAPI",
        category: "Backend Framework",
        reason: "High-performance Python web framework ideal for building modern REST APIs and microservices.",
        difficulty: "Intermediate",
      });
    }
    if (!checkHas("pandas") && !checkHas("data")) {
      recommendations.push({
        skill: "Pandas & Data Analysis",
        category: "Data Science",
        reason: "Unlocks data analysis and manipulation capabilities using your existing Python fundamentals.",
        difficulty: "Intermediate",
      });
    }
    if (!checkHas("machine learning") && !checkHas("ml")) {
      recommendations.push({
        skill: "Machine Learning (Scikit-Learn)",
        category: "Artificial Intelligence",
        reason: "Natural progression from Python for predictive modeling and smart algorithms.",
        difficulty: "Advanced",
      });
    }
  }

  if (checkHas("c++") || checkHas("cpp") || checkHas("java") || checkHas("c")) {
    if (!checkHas("data structures") && !checkHas("dsa") && !checkHas("algorithms")) {
      recommendations.push({
        skill: "Data Structures & Algorithms",
        category: "Computer Science Core",
        reason: "Essential for technical coding interviews, problem solving, and software engineering roles.",
        difficulty: "Intermediate",
      });
    }
    if (!checkHas("system design")) {
      recommendations.push({
        skill: "System Design",
        category: "Architecture",
        reason: "Teaches you how to architect scalable, resilient distributed applications.",
        difficulty: "Advanced",
      });
    }
  }

  if (checkHas("figma") || checkHas("design") || checkHas("ui")) {
    if (!checkHas("design systems")) {
      recommendations.push({
        skill: "Design Systems",
        category: "Product Design",
        reason: "Elevates your design workflow by structuring reusable tokens and UI component libraries.",
        difficulty: "Intermediate",
      });
    }
    if (!checkHas("html") && !checkHas("css")) {
      recommendations.push({
        skill: "HTML5 & Modern CSS",
        category: "Frontend Basics",
        reason: "Helps you understand how your visual designs are translated into real interactive code.",
        difficulty: "Beginner-Friendly",
      });
    }
  }

  // Fallbacks if user has sparse profile
  if (recommendations.length < 3) {
    const generalPicks = [
      {
        skill: "Git & GitHub",
        category: "Developer Tools",
        reason: "Essential collaboration tool for open source and version-controlled team projects.",
        difficulty: "Beginner-Friendly",
      },
      {
        skill: "Docker & Containerization",
        category: "DevOps",
        reason: "Standardizes development and deployment environments across teams.",
        difficulty: "Intermediate",
      },
      {
        skill: "SQL & Relational Databases",
        category: "Data Management",
        reason: "Universal skill for querying, managing, and structuring persistent application data.",
        difficulty: "Beginner-Friendly",
      },
    ];

    for (const pick of generalPicks) {
      if (!allCurrent.some((s) => s.includes(pick.skill.toLowerCase()))) {
        recommendations.push(pick);
        if (recommendations.length >= 4) break;
      }
    }
  }

  return {
    recommendations: recommendations.slice(0, 5),
  };
}

/**
 * Recommend skills for a user using AI (with heuristic fallback)
 */
export async function recommendSkillsForUser(user) {
  const fallback = getHeuristicRecommendations(user);

  const systemPrompt = `You are the SkillSwap Skill Advisor.
SkillSwap is a student skill-exchange platform.
Given a student's skills, goals, branch, and bio, recommend 4 to 5 valuable skills they should learn next.
Each recommendation MUST include the skill name, category, difficulty, and a personalized "reason" explaining why it builds on what they already know.
Output strict JSON matching:
{
  "recommendations": [
    {
      "skill": "React",
      "category": "Frontend Framework",
      "reason": "Builds naturally on your JavaScript knowledge and opens full-stack opportunities.",
      "difficulty": "Intermediate"
    }
  ]
}`;

  const prompt = `Student Profile:
- Skills Offered: ${JSON.stringify(user.skillsOffered || [])}
- Skills Wanted: ${JSON.stringify(user.skillsWanted || [])}
- Academic Branch: ${user.branch || "General"}
- College: ${user.college || "N/A"}
- Bio: ${user.bio || "N/A"}`;

  const result = await executeAiQuery({
    systemPrompt,
    prompt,
    jsonMode: true,
    fallbackFn: () => fallback,
  });

  const parsed = result.data || fallback;
  const recommendations =
    Array.isArray(parsed.recommendations) && parsed.recommendations.length > 0
      ? parsed.recommendations
      : fallback.recommendations;

  return {
    success: true,
    source: result.source || "ai",
    recommendations,
  };
}
