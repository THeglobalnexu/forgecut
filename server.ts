import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Initialize Gemini SDK if GEMINI_API_KEY is available
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "forgecut-server",
      },
    },
  });
};

// AI Endpoint: Generate Video Script & Shot Breakdown
app.post("/api/ai/script-generator", async (req, res) => {
  try {
    const { topic, platform, duration, tone } = req.body;
    const ai = getAiClient();

    const prompt = `Create a video script and shot breakdown for a ${platform || 'YouTube'} video about "${topic}".
Target duration: ${duration || '60 seconds'}.
Tone: ${tone || 'Engaging & Fast-paced'}.

Return a JSON array of scenes, where each scene has:
- sceneNumber (number)
- visual (string description of the shot/clip)
- narration (string spoken script text)
- estimatedDuration (number in seconds)
- textOverlay (string keyword or caption to display)
- suggestedEffects (string array of suggested video/audio effects)
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              sceneNumber: { type: Type.NUMBER },
              visual: { type: Type.STRING },
              narration: { type: Type.STRING },
              estimatedDuration: { type: Type.NUMBER },
              textOverlay: { type: Type.STRING },
              suggestedEffects: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["sceneNumber", "visual", "narration", "estimatedDuration", "textOverlay"],
          },
        },
      },
    });

    const scriptData = JSON.parse(response.text || "[]");
    res.json({ success: true, script: scriptData });
  } catch (error: any) {
    console.error("Error generating AI script:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to generate AI script" });
  }
});

// AI Endpoint: Auto-Caption Generator
app.post("/api/ai/auto-captions", async (req, res) => {
  try {
    const { transcript, language = "English" } = req.body;
    const ai = getAiClient();

    const prompt = `Convert the following transcript or description into timed subtitle blocks for video editing in ${language}:
"${transcript}"

Format as JSON array of caption objects with:
- id (string)
- text (string, short punchy sentence or phrase 3-6 words)
- startTime (number in seconds)
- duration (number in seconds)
- style (object with highlightColor, uppercase: boolean)
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              text: { type: Type.STRING },
              startTime: { type: Type.NUMBER },
              duration: { type: Type.NUMBER },
              style: {
                type: Type.OBJECT,
                properties: {
                  highlightColor: { type: Type.STRING },
                  uppercase: { type: Type.BOOLEAN },
                },
              },
            },
            required: ["id", "text", "startTime", "duration"],
          },
        },
      },
    });

    const captions = JSON.parse(response.text || "[]");
    res.json({ success: true, captions });
  } catch (error: any) {
    console.error("Error generating auto captions:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to generate auto captions" });
  }
});

// AI Endpoint: AI Voiceover Speech Generation
app.post("/api/ai/voiceover", async (req, res) => {
  try {
    const { text, voiceName = "Kore" } = req.body;
    const ai = getAiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
      config: {
        responseModalities: ["AUDIO" as any],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No audio returned from Gemini TTS");
    }

    res.json({ success: true, audioBase64: base64Audio });
  } catch (error: any) {
    console.error("Error generating voiceover:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to generate voiceover" });
  }
});

// AI Endpoint: Auto Highlight / Cut Suggestions
app.post("/api/ai/highlight-suggestions", async (req, res) => {
  try {
    const { description } = req.body;
    const ai = getAiClient();

    const prompt = `Suggest viral clip highlights, hook titles, and key edit cuts for a video with the following concept: "${description}".
Return JSON object:
- hooks: array of catchy text titles
- recommendedCuts: array of { label: string, startSec: number, endSec: number, reason: string }
- recommendedFilters: array of filter preset names
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const suggestions = JSON.parse(response.text || "{}");
    res.json({ success: true, suggestions });
  } catch (error: any) {
    console.error("Error generating highlights:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to generate highlight suggestions" });
  }
});

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "ForgeCut Video Studio Engine" });
});

async function startServer() {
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
    console.log(`ForgeCut Studio Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
