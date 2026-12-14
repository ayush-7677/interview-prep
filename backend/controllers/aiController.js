import { GoogleGenAI, Type } from "@google/genai";
import { questionAnswerPrompt, conceptExplainPrompt } from "../utils/prompts.js";

// Gemini retires older models over time. Keep the default on a current Flash
// model and allow overriding it without code changes.
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

let aiClient = null;

const getClient = () => {
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
};

const isConfigured = () => {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && !key.startsWith("your_"));
};

/**
 * Turn an upstream Gemini error into a message the UI can show. The generic
 * "please try again" text hides actionable problems (retired model, quota,
 * bad key), so map the common cases and include a short upstream excerpt.
 */
const friendlyAiError = (error, action) => {
  const raw = String(error?.message || error || "");
  const lower = raw.toLowerCase();
  const upstream = raw.replace(/\s+/g, " ").slice(0, 220);

  if (lower.includes("api key") || lower.includes("api_key") || lower.includes("unauthenticated")) {
    return "The Gemini API key is invalid. Check GEMINI_API_KEY in backend/.env.";
  }
  if (
    lower.includes("no longer available") ||
    lower.includes("not found") ||
    lower.includes("404")
  ) {
    return `The configured Gemini model (${MODEL}) is unavailable. Set GEMINI_MODEL in backend/.env to a supported model such as gemini-3.5-flash.`;
  }
  if (
    lower.includes("quota") ||
    lower.includes("rate limit") ||
    lower.includes("resource_exhausted") ||
    lower.includes("429")
  ) {
    return "Gemini rate limit or quota reached. Wait a moment and try again.";
  }
  if (lower.includes("overloaded") || lower.includes("503") || lower.includes("unavailable")) {
    return "Gemini is temporarily overloaded. Please try again in a few seconds.";
  }
  if (lower.includes("safety") || lower.includes("blocked")) {
    return "Gemini blocked this request. Try rephrasing the role or topics.";
  }

  return upstream
    ? `Failed to ${action} with AI. ${upstream}`
    : `Failed to ${action} with AI. Please try again.`;
};

/** Parse JSON returned by the model, tolerating stray markdown fences. */
const parseModelJson = (text) => {
  if (!text || !text.trim()) {
    throw new Error("The AI returned an empty response");
  }

  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  return JSON.parse(cleaned);
};

const questionSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      question: { type: Type.STRING },
      answer: { type: Type.STRING },
    },
    required: ["question", "answer"],
    propertyOrdering: ["question", "answer"],
  },
};

const explanationSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    explanation: { type: Type.STRING },
  },
  required: ["title", "explanation"],
  propertyOrdering: ["title", "explanation"],
};

// @desc    Generate interview questions and answers with Gemini
// @route   POST /api/ai/generate-questions
// @access  Private
export const generateInterviewQuestions = async (req, res) => {
  try {
    const { role, experience, topicsToFocus, numberOfQuestions, existingQuestions } = req.body;

    if (!role || !experience || !topicsToFocus) {
      return res.status(400).json({
        message: "Role, experience, and topicsToFocus are required",
      });
    }

    if (!isConfigured()) {
      return res.status(500).json({
        message:
          "AI service is not configured. Add a valid GEMINI_API_KEY to backend/.env and restart the server.",
      });
    }

    const count = Math.min(Math.max(parseInt(numberOfQuestions, 10) || 10, 1), 20);
    const existing = Array.isArray(existingQuestions) ? existingQuestions : [];

    const prompt = questionAnswerPrompt(role, experience, topicsToFocus, count, existing);

    const response = await getClient().models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: questionSchema,
        temperature: 0.9,
      },
    });

    const parsed = parseModelJson(response.text);
    const questions = Array.isArray(parsed) ? parsed : parsed?.questions;

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(502).json({ message: "The AI did not return any questions. Please try again." });
    }

    const validQuestions = questions
      .filter((q) => q && typeof q.question === "string" && typeof q.answer === "string")
      .map((q) => ({ question: q.question.trim(), answer: q.answer.trim() }));

    if (validQuestions.length === 0) {
      return res.status(502).json({ message: "The AI returned an invalid question format. Please try again." });
    }

    return res.json(validQuestions);
  } catch (error) {
    console.error("generateInterviewQuestions error:", error);
    return res.status(500).json({ message: friendlyAiError(error, "generate questions") });
  }
};

// @desc    Generate a deep concept explanation for a question
// @route   POST /api/ai/generate-explanation
// @access  Private
export const generateConceptExplanation = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({ message: "A question is required" });
    }

    if (!isConfigured()) {
      return res.status(500).json({
        message:
          "AI service is not configured. Add a valid GEMINI_API_KEY to backend/.env and restart the server.",
      });
    }

    const response = await getClient().models.generateContent({
      model: MODEL,
      contents: conceptExplainPrompt(question.trim()),
      config: {
        responseMimeType: "application/json",
        responseSchema: explanationSchema,
        temperature: 0.7,
      },
    });

    const parsed = parseModelJson(response.text);

    if (!parsed?.title || !parsed?.explanation) {
      return res.status(502).json({ message: "The AI returned an invalid explanation. Please try again." });
    }

    return res.json({
      title: String(parsed.title).trim(),
      explanation: String(parsed.explanation).trim(),
    });
  } catch (error) {
    console.error("generateConceptExplanation error:", error);
    return res.status(500).json({ message: friendlyAiError(error, "generate an explanation") });
  }
};
