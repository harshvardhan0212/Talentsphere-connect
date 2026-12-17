import AiRoadmap from "../../models/AiRoadmap.js";
import { executeAiQuery } from "./aiService.js";

/**
 * Normalizes string for easy matching
 */
function hasSkill(userSkills = [], targetSkill = "") {
  const target = targetSkill.toLowerCase();
  return userSkills.some((s) => {
    const norm = s.toLowerCase();
    return norm.includes(target) || target.includes(norm);
  });
}

/**
 * Heuristic roadmap template generator
 */
function getHeuristicRoadmap(goal, user) {
  const goalLower = (goal || "").toLowerCase();
  const knownSkills = [...(user?.skillsOffered || [])];

  let summary = `Personalized roadmap toward mastering ${goal || "your chosen domain"}, tailored to your current background.`;
  let estimatedDuration = "3 to 6 months";
  let rawSteps = [];

  if (
    goalLower.includes("full") ||
    goalLower.includes("stack") ||
    goalLower.includes("web")
  ) {
    summary =
      "A structured pathway taking you from core web fundamentals to modern full-stack application architecture and cloud deployment.";
    estimatedDuration = "4 to 6 months";
    rawSteps = [
      {
        stepNumber: 1,
        title: "HTML5, Semantic Markup & CSS3",
        description: "Master modern layout techniques including Flexbox, Grid, and responsive mobile-first design.",
        skillsCovered: ["HTML5", "CSS3", "Responsive Design"],
        estimatedTime: "2-3 weeks",
      },
      {
        stepNumber: 2,
        title: "JavaScript Fundamentals & ES6+",
        description: "Deep dive into async programming, DOM manipulation, closures, promises, and modern syntax.",
        skillsCovered: ["JavaScript", "ES6+", "Async/Await"],
        estimatedTime: "3-4 weeks",
      },
      {
        stepNumber: 3,
        title: "Version Control with Git & GitHub",
        description: "Branching workflows, pull requests, merge conflict resolution, and open source collaboration.",
        skillsCovered: ["Git", "GitHub"],
        estimatedTime: "1 week",
      },
      {
        stepNumber: 4,
        title: "Frontend Frameworks: React & State Management",
        description: "Component architecture, hooks, routing, global state, and integration with external APIs.",
        skillsCovered: ["React", "React Hooks", "Tailwind CSS"],
        estimatedTime: "4 weeks",
      },
      {
        stepNumber: 5,
        title: "Backend Development with Node.js & Express",
        description: "Build scalable web servers, custom middleware, RESTful API design, and error handling patterns.",
        skillsCovered: ["Node.js", "Express.js", "REST APIs"],
        estimatedTime: "3-4 weeks",
      },
      {
        stepNumber: 6,
        title: "Database Modeling with MongoDB & Mongoose",
        description: "Schema design, aggregation pipelines, relationships, indexing, and persistent database queries.",
        skillsCovered: ["MongoDB", "Mongoose", "Database Design"],
        estimatedTime: "2-3 weeks",
      },
      {
        stepNumber: 7,
        title: "Authentication, Security & Web Sockets",
        description: "Implement JWT tokens, password hashing with bcrypt, role-based access, and real-time Socket.io events.",
        skillsCovered: ["JWT Auth", "Bcrypt", "Socket.io", "Web Security"],
        estimatedTime: "2 weeks",
      },
      {
        stepNumber: 8,
        title: "Testing, CI/CD & Cloud Deployment",
        description: "Automated unit and integration testing, containerization, and hosting on platforms like Vercel and Render.",
        skillsCovered: ["CI/CD", "Docker", "Cloud Deployment"],
        estimatedTime: "2 weeks",
      },
    ];
  } else if (goalLower.includes("data") || goalLower.includes("ml") || goalLower.includes("machine learning") || goalLower.includes("ai")) {
    summary =
      "A comprehensive curriculum bridging scientific computing, statistical modeling, and hands-on deep learning deployments.";
    estimatedDuration = "4 to 6 months";
    rawSteps = [
      {
        stepNumber: 1,
        title: "Python for Data Science Fundamentals",
        description: "Core programming syntax, list comprehensions, object-oriented concepts, and Pythonic patterns.",
        skillsCovered: ["Python", "Jupyter Notebooks"],
        estimatedTime: "2 weeks",
      },
      {
        stepNumber: 2,
        title: "Data Manipulation & Analysis with NumPy and Pandas",
        description: "Array computing, series manipulation, exploratory data cleaning, and filtering datasets.",
        skillsCovered: ["NumPy", "Pandas"],
        estimatedTime: "3 weeks",
      },
      {
        stepNumber: 3,
        title: "Data Visualization & Storytelling",
        description: "Plotting trends and generating visual dashboards with Matplotlib, Seaborn, and Plotly.",
        skillsCovered: ["Matplotlib", "Seaborn"],
        estimatedTime: "2 weeks",
      },
      {
        stepNumber: 4,
        title: "Classical Machine Learning with Scikit-Learn",
        description: "Supervised and unsupervised models: regression, decision trees, random forests, clustering, and cross-validation.",
        skillsCovered: ["Scikit-Learn", "Model Evaluation"],
        estimatedTime: "4 weeks",
      },
      {
        stepNumber: 5,
        title: "Deep Learning Foundations (PyTorch or TensorFlow)",
        description: "Neural network mechanics, backpropagation, CNNs for computer vision, and RNNs/Transformers for sequences.",
        skillsCovered: ["PyTorch", "Deep Learning"],
        estimatedTime: "5 weeks",
      },
      {
        stepNumber: 6,
        title: "Model Deployment & LLM Application Engineering",
        description: "Serving inference endpoints using FastAPI, containerizing models, and integrating frontier LLM APIs.",
        skillsCovered: ["FastAPI", "Docker", "Hugging Face"],
        estimatedTime: "3 weeks",
      },
    ];
  } else {
    // Universal default roadmap
    rawSteps = [
      {
        stepNumber: 1,
        title: "Foundations and Core Concepts",
        description: `Understand the fundamental principles, terminology, and baseline tools required for ${goal}.`,
        skillsCovered: ["Core Principles", "Development Setup"],
        estimatedTime: "2-3 weeks",
      },
      {
        stepNumber: 2,
        title: "Hands-on Practical Implementations",
        description: "Apply your knowledge to build practical exercises and solve real-world problems.",
        skillsCovered: ["Practical Applications", "Problem Solving"],
        estimatedTime: "3-4 weeks",
      },
      {
        stepNumber: 3,
        title: "Intermediate Workflows & Best Practices",
        description: "Adopt industry standard patterns, code quality, modularity, and peer collaboration.",
        skillsCovered: ["Architecture", "Best Practices"],
        estimatedTime: "3-4 weeks",
      },
      {
        stepNumber: 4,
        title: "Portfolio Capstone Project",
        description: `Design and deliver an end-to-end showcase project demonstrating your mastery of ${goal}.`,
        skillsCovered: ["Project Delivery", "Portfolio Presentation"],
        estimatedTime: "4 weeks",
      },
    ];
  }

  // Determine status of each step based on user's existing skills
  let foundFirstInProgress = false;
  const steps = rawSteps.map((s) => {
    const isCompleted = s.skillsCovered.some((sc) => hasSkill(knownSkills, sc));
    let status = "upcoming";

    if (isCompleted) {
      status = "completed";
    } else if (!foundFirstInProgress) {
      status = "in-progress";
      foundFirstInProgress = true;
    }

    return {
      ...s,
      status,
    };
  });

  return {
    goal: goal || "Software Development",
    summary,
    estimatedDuration,
    steps,
  };
}

/**
 * Generate a personalized roadmap using AI (with heuristic fallback)
 */
export async function generateRoadmap({ goal, user }) {
  const fallback = getHeuristicRoadmap(goal, user);

  const systemPrompt = `You are the SkillSwap AI Career & Learning Architect.
SkillSwap is a student skill-exchange platform.
Generate a comprehensive, personalized, step-by-step learning roadmap tailored to the student's stated goal and current abilities.
Evaluate the student's current skills. If they already know the technologies in a step, mark status as "completed". Mark their active learning focus as "in-progress", and future steps as "upcoming".
Output STRICT valid JSON in this exact structure:
{
  "goal": "Full-Stack Developer",
  "summary": "A progressive curriculum from web basics to scalable cloud applications...",
  "estimatedDuration": "4-6 months",
  "steps": [
    {
      "stepNumber": 1,
      "title": "HTML & CSS Core",
      "description": "Learn semantic HTML and responsive modern CSS layouts.",
      "skillsCovered": ["HTML", "CSS"],
      "status": "completed",
      "estimatedTime": "2 weeks"
    }
  ]
}`;

  const prompt = `Student Goal: "${goal}"
Student's Current Skills (Offered/Teaches): ${JSON.stringify(user.skillsOffered || [])}
Student's Target Skills (Wanted/Learning): ${JSON.stringify(user.skillsWanted || [])}
Student Academic Branch: ${user.branch || "General"}
Student Bio: ${user.bio || "N/A"}`;

  const result = await executeAiQuery({
    systemPrompt,
    prompt,
    jsonMode: true,
    fallbackFn: () => fallback,
  });

  const parsed = result.data || fallback;
  const steps =
    Array.isArray(parsed.steps) && parsed.steps.length > 0
      ? parsed.steps
      : fallback.steps;

  return {
    goal: parsed.goal || goal,
    summary: parsed.summary || fallback.summary,
    estimatedDuration: parsed.estimatedDuration || fallback.estimatedDuration,
    steps,
    source: result.source || "ai",
  };
}

/**
 * Save roadmap to user's history
 */
export async function saveUserRoadmap(userId, roadmapData) {
  const roadmap = await AiRoadmap.create({
    userId,
    goal: roadmapData.goal,
    summary: roadmapData.summary,
    estimatedDuration: roadmapData.estimatedDuration,
    steps: roadmapData.steps,
  });

  return roadmap;
}

/**
 * Retrieve saved roadmaps for user
 */
export async function getUserRoadmaps(userId) {
  return AiRoadmap.find({ userId }).sort({ createdAt: -1 });
}
