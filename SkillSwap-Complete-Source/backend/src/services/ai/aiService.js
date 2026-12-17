/**
 * AI Service Module
 * Handles LLM API communications (Google Gemini & OpenAI-compatible),
 * response validation, error handling, timeouts, and graceful fallbacks.
 */

const TIMEOUT_MS = 15000;

/**
 * Extract clean JSON string from LLM output that might contain markdown fences
 */
export function extractJsonFromText(text) {
  if (!text || typeof text !== "string") return null;

  // Try direct parse first
  try {
    return JSON.parse(text.trim());
  } catch {
    // Continue with regex extraction
  }

  // Check for ```json ... ``` blocks
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (codeBlockMatch && codeBlockMatch[1]) {
    try {
      return JSON.parse(codeBlockMatch[1].trim());
    } catch {
      // Continue searching
    }
  }

  // Find first { or [ and match with last } or ]
  const firstBrace = text.indexOf("{");
  const firstBracket = text.indexOf("[");
  let startIdx = -1;
  let endIdx = -1;

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    startIdx = firstBrace;
    endIdx = text.lastIndexOf("}");
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
    endIdx = text.lastIndexOf("]");
  }

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    try {
      const candidate = text.substring(startIdx, endIdx + 1);
      return JSON.parse(candidate);
    } catch {
      // Failed to parse
    }
  }

  return null;
}

/**
 * Get active AI configuration from environment variables
 */
export function getAiConfig() {
  const apiKey =
    process.env.AI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.OPENAI_API_KEY ||
    "";

  const explicitProvider = process.env.AI_PROVIDER?.toLowerCase();
  let provider = "gemini";

  if (explicitProvider) {
    provider = explicitProvider;
  } else if (apiKey.startsWith("sk-")) {
    provider = "openai";
  }

  const model =
    process.env.AI_MODEL ||
    (provider === "gemini" ? "gemini-1.5-flash" : "gpt-4o-mini");

  return {
    apiKey: apiKey.trim(),
    provider,
    model,
    hasKey: Boolean(apiKey.trim()),
  };
}

/**
 * Call Google Gemini REST API
 */
async function callGeminiApi({ apiKey, model, prompt, systemPrompt, jsonMode = true }) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const parts = [];
    if (systemPrompt) {
      parts.push({ text: `System Instructions: ${systemPrompt}\n\n` });
    }
    parts.push({ text: prompt });

    const bodyPayload = {
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 2048,
        ...(jsonMode ? { responseMimeType: "application/json" } : {}),
      },
    };

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bodyPayload),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const candidate = data.candidates?.[0];
    const text = candidate?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error("Gemini returned an empty response");
    }

    return text;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Call OpenAI-compatible REST API
 */
async function callOpenAiApi({ apiKey, model, prompt, systemPrompt, jsonMode = true }) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const baseUrl = process.env.AI_BASE_URL || "https://api.openai.com/v1";
    const url = `${baseUrl}/chat/completions`;

    const messages = [];
    if (systemPrompt) {
      messages.push({ role: "system", content: systemPrompt });
    }
    messages.push({ role: "user", content: prompt });

    const bodyPayload = {
      model,
      messages,
      temperature: 0.4,
      ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
    };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(bodyPayload),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;

    if (!text) {
      throw new Error("OpenAI returned an empty response");
    }

    return text;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Executes an AI query or gracefully switches to the domain fallback function.
 * Ensures the platform is reliable, non-crashing, and fast.
 */
export async function executeAiQuery({
  systemPrompt = "",
  prompt,
  jsonMode = true,
  fallbackFn,
}) {
  const config = getAiConfig();

  if (!config.hasKey) {
    // Graceful fallback when no API key is configured yet
    if (typeof fallbackFn === "function") {
      return {
        data: fallbackFn(),
        source: "fallback",
        reason: "No API key configured",
      };
    }
    throw new Error("AI API Key is not configured in backend environment variables.");
  }

  try {
    let rawResult = "";
    if (config.provider === "openai") {
      rawResult = await callOpenAiApi({
        apiKey: config.apiKey,
        model: config.model,
        prompt,
        systemPrompt,
        jsonMode,
      });
    } else {
      rawResult = await callGeminiApi({
        apiKey: config.apiKey,
        model: config.model,
        prompt,
        systemPrompt,
        jsonMode,
      });
    }

    if (jsonMode) {
      const parsed = extractJsonFromText(rawResult);
      if (parsed) {
        return {
          data: parsed,
          source: "ai",
          provider: config.provider,
        };
      }
      throw new Error("Failed to parse structured JSON response from AI");
    }

    return {
      data: rawResult,
      source: "ai",
      provider: config.provider,
    };
  } catch (error) {
    console.warn(`[SkillSwap AI] Provider request failed: ${error.message}.`);

    if (typeof fallbackFn === "function") {
      console.info("[SkillSwap AI] Engaging intelligent heuristic fallback.");
      return {
        data: fallbackFn(error),
        source: "fallback",
        reason: error.message,
      };
    }

    throw error;
  }
}
