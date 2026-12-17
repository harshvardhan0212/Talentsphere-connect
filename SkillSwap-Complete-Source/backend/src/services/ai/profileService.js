import { executeAiQuery } from "./aiService.js";

/**
 * Heuristic profile analyzer
 */
function getHeuristicProfileAnalysis(user) {
  let score = 20;
  const strengths = [];
  const suggestions = [];

  if (user.fullName && user.fullName.trim().length > 3) {
    score += 10;
    strengths.push("Full name is clearly stated.");
  }

  if (user.college && user.branch) {
    score += 15;
    strengths.push("Academic institution and branch are well-documented.");
  } else {
    suggestions.push("Add your college name and academic branch to connect with campus peers.");
  }

  if (user.profilePic) {
    score += 15;
    strengths.push("Profile picture makes your profile authentic and approachable.");
  } else {
    suggestions.push("Upload a friendly profile picture to increase exchange requests by 3x.");
  }

  const offeredCount = (user.skillsOffered || []).length;
  if (offeredCount >= 3) {
    score += 20;
    strengths.push(`Strong teaching portfolio with ${offeredCount} skills listed.`);
  } else if (offeredCount > 0) {
    score += 10;
    suggestions.push("Add 1-2 more skills you can teach (e.g. Git, testing, or UI design).");
  } else {
    suggestions.push("Add the skills you can offer so potential partners can find you.");
  }

  const wantedCount = (user.skillsWanted || []).length;
  if (wantedCount >= 2) {
    score += 10;
    strengths.push("Clear learning goals established.");
  } else {
    suggestions.push("Specify 2-3 skills you want to learn to help the AI pair you with mentors.");
  }

  if (user.bio && user.bio.trim().length > 40) {
    score += 10;
    strengths.push("Detailed bio explaining your learning objectives.");
  } else if (user.bio && user.bio.trim().length > 0) {
    suggestions.push("Expand your bio with details about your projects, experience level, or study schedule.");
  } else {
    suggestions.push("Write a bio mentioning your current projects and preferred learning style.");
  }

  return {
    score: Math.min(100, Math.max(25, score)),
    summary:
      score >= 80
        ? "Excellent profile! You have a well-rounded skill portfolio and clear learning goals."
        : score >= 50
        ? "Good foundation. Adding project details and learning goals will significantly boost your match rate."
        : "Your profile is just starting out. Fill in key details to unlock top matches.",
    strengths,
    suggestions,
  };
}

/**
 * Analyzes the user's profile using AI with fallback
 */
export async function analyzeUserProfile(user) {
  const fallback = getHeuristicProfileAnalysis(user);

  const systemPrompt = `You are the SkillSwap Profile Auditor.
SkillSwap is a student skill-exchange platform.
Analyze the user's profile completeness, appeal to potential swap partners, and clarity of learning goals.
Compute an objective Profile Strength score (0 to 100).
Identify authentic strengths and provide 3-5 high-impact, actionable suggestions.
Output strictly valid JSON in this format:
{
  "score": 78,
  "summary": "Strong profile with clear frontend focus, but needs project highlights.",
  "strengths": [
    "Listed both offered and wanted skills",
    "College and branch clearly stated"
  ],
  "suggestions": [
    "Add more details about your React experience and projects built",
    "Add your proficiency level (beginner, intermediate, advanced) in your bio",
    "List preferred collaboration tools (e.g. Discord, Google Meet)"
  ]
}`;

  const prompt = `Student Profile:
- Full Name: ${user.fullName}
- College: ${user.college || "Not set"}
- Branch: ${user.branch || "Not set"}
- Year: ${user.year || "Not set"}
- Skills Offered: ${JSON.stringify(user.skillsOffered || [])}
- Skills Wanted: ${JSON.stringify(user.skillsWanted || [])}
- Bio: ${user.bio || "None provided"}
- Profile Picture: ${user.profilePic ? "Present" : "Missing"}`;

  const result = await executeAiQuery({
    systemPrompt,
    prompt,
    jsonMode: true,
    fallbackFn: () => fallback,
  });

  const parsed = result.data || fallback;

  return {
    score: Number(parsed.score) || fallback.score,
    summary: parsed.summary || fallback.summary,
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths : fallback.strengths,
    suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : fallback.suggestions,
    source: result.source || "ai",
  };
}

/**
 * Generates professional skill and bio descriptions from draft input
 */
export async function generateSkillDescription({ draft, skillName, user }) {
  const fallbackProfessional = draft
    ? `Passionate learner and developer with practical experience in ${skillName || "modern web technologies"}. Built hands-on projects, focusing on clean architecture, responsive design, and collaborative problem solving.`
    : `Skilled in ${skillName || "software development"} with a track record of building responsive, user-friendly projects and helping peers master technical concepts.`;

  const systemPrompt = `You are the SkillSwap Profile Writer.
SkillSwap is a student skill-exchange platform.
Transform the user's informal rough notes into polished, engaging, professional descriptions suitable for their SkillSwap bio and skill highlights.
Provide 3 variations: 'professional' (confident & polished), 'concise' (punchy 1-2 sentences), and 'detailed' (includes projects & learning ethos).
Output strictly valid JSON matching:
{
  "professional": "Frontend developer with hands-on experience in React.js, having built two production-ready web applications.",
  "concise": "Experienced React developer with two hands-on web projects under my belt.",
  "detailed": "Passionate frontend developer specializing in React.js and modern JavaScript. I have designed and delivered two full-stack web applications, focusing on responsive UI and component reusability. Eager to share React insights and collaborate with curious peers."
}`;

  const prompt = `Draft input by student: "${draft}"
Skill name (if provided): "${skillName || "General"}"
Student context: Branch: ${user?.branch || "Student"}, College: ${user?.college || "University"}`;

  const fallbackData = {
    professional: fallbackProfessional,
    concise: draft
      ? `Experienced in ${skillName || "development"}: ${draft}`
      : `Focused developer with practical experience in ${skillName || "software engineering"}.`,
    detailed: `${fallbackProfessional} Actively looking to exchange knowledge and collaborate with motivated peers.`,
  };

  const result = await executeAiQuery({
    systemPrompt,
    prompt,
    jsonMode: true,
    fallbackFn: () => fallbackData,
  });

  const parsed = result.data || fallbackData;

  return {
    success: true,
    descriptions: {
      professional: parsed.professional || fallbackData.professional,
      concise: parsed.concise || fallbackData.concise,
      detailed: parsed.detailed || fallbackData.detailed,
    },
    source: result.source || "ai",
  };
}
