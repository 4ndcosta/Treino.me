import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.post("/api/analyze-assessment", async (req, res) => {
    try {
      const { assessment } = req.body;
      const key = process.env.GEMINI_API_KEY;
      
      if (!key) {
        return res.status(500).json({ error: "GEMINI_API_KEY environment variable is missing" });
      }

      const ai = new GoogleGenAI({ apiKey: key });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: `Analyze this fitness assessment and suggest a workout strategy. Return ONLY a valid JSON object.
Assessment: ${JSON.stringify(assessment)}
Expected JSON Format:
{
  "objective": "identified objective",
  "level": "INICIANTE | INTERMEDIÁRIO | AVANÇADO",
  "frequency": "recommended frequency",
  "split": "suggested weekly split (e.g. ABC, Full Body, Upper/Lower)",
  "duration": "estimated duration per session",
  "strategy": "general strategy",
  "attentionPoints": "points to pay attention to",
  "notes": "notes for the personal trainer"
}`
      });
      
      let text = response.text || "{}";
      text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const result = JSON.parse(text);
      res.json(result);
    } catch (error) {
      console.error("AI Analysis Error:", error);
      res.status(500).json({ error: "Failed to analyze assessment" });
    }
  });

  app.post("/api/generate-workout", async (req, res) => {
    try {
      const { studentProfile, analysis } = req.body;
      const key = process.env.GEMINI_API_KEY;
      
      if (!key) {
        return res.status(500).json({ error: "GEMINI_API_KEY environment variable is missing" });
      }

      const ai = new GoogleGenAI({ apiKey: key });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: `Generate a workout plan based on this profile and analysis. Return ONLY a valid JSON object.
Profile: ${JSON.stringify(studentProfile)}
Analysis: ${JSON.stringify(analysis)}
Expected JSON Format:
{
  "name": "Workout Name",
  "objective": "Primary Objective",
  "level": "INICIANTE | INTERMEDIÁRIO | AVANÇADO",
  "frequency": number (days per week),
  "days": [
    {
      "name": "e.g., TREINO A",
      "muscleGroups": ["Peito", "Tríceps", "Ombros"],
      "exercises": [
        {
          "name": "Supino Reto",
          "sets": 3,
          "reps": "10-12",
          "rest": 60,
          "suggestedLoad": "Ajustar",
          "observation": "Controlar descida"
        }
      ]
    }
  ]
}`
      });
      
      let text = response.text || "{}";
      text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const result = JSON.parse(text);
      res.json(result);
    } catch (error) {
      console.error("AI Generation Error:", error);
      res.status(500).json({ error: "Failed to generate workout" });
    }
  });

  app.post("/api/coach", async (req, res) => {
    try {
      const { prompt, context } = req.body;
      const key = process.env.GEMINI_API_KEY;
      
      if (!key) {
        return res.status(500).json({ error: "GEMINI_API_KEY environment variable is missing" });
      }

      const ai = new GoogleGenAI({ apiKey: key });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `You are an AI fitness coach answering a student's question based ONLY on their current workout.
Workout Context: ${JSON.stringify(context)}
Student Question: ${prompt}
Respond in Portuguese in a helpful, concise, and motivating manner. Do not diagnose conditions or prescribe medical advice.
If the student asks to change the workout, politely tell them to talk to their personal trainer.`
      });
      
      res.json({ reply: response.text });
    } catch (error) {
      console.error("AI Coach Error:", error);
      res.status(500).json({ error: "Failed to get coach response" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:\${PORT}`);
  });
}

startServer();
