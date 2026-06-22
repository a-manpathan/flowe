import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with server-side key
const getAi = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not configured in environment variables.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

// 1. API: Suggest Quotation for Admin
app.post("/api/quotation-suggest", async (req, res) => {
  try {
    const { fullName, description, budget, deliveryDate } = req.body;

    const ai = getAi();
    if (!ai) {
      return res.status(500).json({ 
        error: "Gemini API key is missing. Please add GEMINI_API_KEY to your AI Studio Secrets panel." 
      });
    }

    const prompt = `
      You are an expert artisan florist specializing in creating custom flowers and floral decorations using pipe cleaners (chenille stems).
      The customer "${fullName}" has requested a custom design with the following details:
      - Description: "${description}"
      - Budget: ${budget || "Not specified"}
      - Delivery Date: ${deliveryDate}

      Generate a beautiful, premium, warm, and highly professional quotation response from the owner (named "Sarah").
      Include:
      1. A friendly enthusiastic greeting acknowledging their creative design idea.
      2. 2-3 specific craft suggestions (e.g., types of pipe cleaners, colors, techniques like double-looping petals or dusting with pastel powders for realistic look) that make it sound premium and handcrafted.
      3. A suggested realistic quote price (in USD, close to their budget if specified, or a reasonable artisan price like $25 - $80 depending on complexity).
      4. A warm closing.

      Format the response cleanly as a JSON object with two fields:
      "suggestedPrice": number (the price digit only),
      "message": "the text of the email/message response (use newlines \\n for paragraphs)"
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "{}";
    const data = JSON.parse(text);
    res.json(data);
  } catch (error: any) {
    console.error("Gemini suggestion failed:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI quotation" });
  }
});

// 2. API: AI Flower Advisory Chat
app.post("/api/ai-advisor", async (req, res) => {
  try {
    const { message, chatHistory } = req.body;

    const ai = getAi();
    if (!ai) {
      return res.status(500).json({ 
        error: "Gemini API key is missing. Please add GEMINI_API_KEY to your AI Studio Secrets' panel." 
      });
    }

    const systemInstruction = `
      You are "Flora", a warm, enthusiastic, and highly skilled expert assistant at the Handmade Pipe-Cleaner Flower Store.
      You help customers and DIY crafters learn how to make gorgeous flowers using chenille stems/pipe cleaners.
      Keep your responses friendly, encouraging, step-focused, and concise (under 150 words).
      Provide clear step-by-step instructions or tips (like using wire cutters, wrapping tape, fluffing the stems, etc.) when asked how to craft certain flowers like daisies, lavenders, tulips, or roses.
      Focus 100% on pipe-cleaner flower crafts.
    `;

    const contents = [
      { role: "user" as const, parts: [{ text: systemInstruction }] },
      ...(chatHistory || []).map((msg: any) => ({
        role: msg.role === "user" ? ("user" as const) : ("model" as const),
        parts: [{ text: msg.text }]
      })),
      { role: "user" as const, parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini advisor chat failed:", error);
    res.status(500).json({ error: error.message || "Failed to get advice" });
  }
});

// Vite Middleware for development asset serving and build routing
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer();
