const Groq = require("groq-sdk");
require("dotenv").config();

let groq;

function getGroqClient() {
  if (!groq && process.env.GROQ_API_KEY) {
    groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groq;
}

// Simple in-memory cache for bonus points
const analysisCache = new Map();

async function analyzeEmotion(text) {
  if (analysisCache.has(text)) {
    if (!text || text.trim() === "") {
      return { emotion: "none", keywords: [], summary: "No text provided." };
    }
    console.log("Returning cached analysis");
    return analysisCache.get(text);
  }

  const client = getGroqClient();
  if (!client) {
    console.warn("GROQ_API_KEY not found. Returning dummy data.");
    return {
      emotion: "neutral",
      keywords: ["placeholder"],
      summary: "Groq integration pending API key.",
    };
  }

  try {
    console.log(`Calling Groq for model: llama-3.3-70b-versatile`);
    const chatCompletion = await client.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant that analyzes nature journal entries. Always return valid JSON.",
        },
        {
          role: "user",
          content: `Analyze the following nature session journal entry and return JSON format:
          Text: "${text}"
          
          Expected JSON structure:
          {
            "emotion": "single word (e.g., calm, energetic, peaceful)",
            "keywords": ["list", "of", "nature", "keywords"],
            "summary": "one sentence summary of the experience"
          }`,
        },
      ],
      model: "llama-3.3-70b-versatile",
      response_format: { type: "json_object" },
    });
    console.log("Received response from Groq");

    const analysis = JSON.parse(chatCompletion.choices[0].message.content);

    analysisCache.set(text, analysis);
    return analysis;
  } catch (error) {
    console.error("Groq Analysis Error:", error);
    throw new Error("Failed to analyze emotion");
  }
}

module.exports = { analyzeEmotion };
