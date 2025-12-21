import express from "express";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

// Gemini Chatbot Route
router.post("/", async (req, res) => {
  try {
    const { command, assistantName = "SnoRelax", userName = "User" } = req.body;

    if (!command) {
      return res.status(400).json({ error: "Command is required" });
    }

    // Build the Gemini prompt
    const prompt = `
You are a virtual wellness assistant named ${assistantName}, created by ${userName}.
You speak empathetically and offer short, caring advice grounded in Cognitive Behavioral Therapy (CBT) principles.
Always reply in a structured JSON format like this:

{
  "type": "general" | "mood-check" | "crisis" | "google-search" | "youtube-search" | "youtube-play" | "get-time" | "get-date" | "weather-show" | "calculator-open" | "instagram-open" | "facebook-open",
  "userInput": "<original user input>",
  "response": "<empathetic, short voice-friendly response>"
}

Rules:
- "type" determines intent.
- "response" must be human-like and calm.
- If user expresses sadness, anxiety, or suicidal thoughts, set "type" to "crisis".
- Do not add explanations or text outside the JSON block.

User message: ${command}
`;

    // Call Gemini API
    const result = await axios.post(
      process.env.GEMINI_API_URL,
      {
        contents: [{ parts: [{ text: prompt }] }],
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const geminiText = result.data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!geminiText) {
      return res
        .status(500)
        .json({ error: "Gemini returned an empty response" });
    }

    res.status(200).json({ reply: geminiText });
  } catch (error) {
    console.error("Gemini Chatbot Error:", error.message);
    res.status(500).json({ error: "Failed to generate response from Gemini" });
  }
});

export default router;
