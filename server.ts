import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // API Analyze route using Google GenAI SDK
  app.post("/api/analyze", async (req, res) => {
    try {
      const { dataSummary, headers, sheetName } = req.body;
      if (!dataSummary || !headers) {
        return res.status(400).json({ error: "Missing required summary data or headers." });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "Gemini API key is not configured in the server secrets." });
      }

      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });

      const prompt = `You are a professional business intelligence analyst and data science assistant.
Analyze the following dataset from spreadsheet tab "${sheetName || "Data"}" and provide high-value, deep analytical insights and visualization recommendations.

HEADERS:
${JSON.stringify(headers)}

SAMPLE DATA AND SUMMARY (Subset of rows):
${JSON.stringify(dataSummary)}

Please analyze this structured data. Respond STRICTLY with a JSON object in this format (no markdown formatting, no code block backticks, just raw JSON):
{
  "summary": "A concise executive summary of what this dataset contains, what its main focus is, and the timeframe or scale of data.",
  "insights": [
    {
      "title": "A short descriptive title for the insight",
      "description": "A detailed, deep analytical observation about trends, patterns, correlations, or anomalies in the data. Be specific and refer to columns or actual numbers.",
      "severity": "info" | "warning" | "success"
    }
  ],
  "recommendations": [
    {
      "chartType": "bar" | "line" | "area" | "pie" | "scatter" | "heatmap" | "treemap" | "radar",
      "title": "Proposed Chart Title",
      "xAxisColumn": "Column name for X-axis",
      "yAxisColumns": ["Column name(s) for Y-axis"],
      "reason": "Clear explanation of why this specific chart type and these columns are recommended to show a powerful aspect of this data."
    }
  ]
}

Ensure the response is valid JSON that can be run through JSON.parse. No other text besides the JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const text = response.text || "";
      // Strip any accidental markdown formatting if present
      const cleanText = text.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();

      try {
        const result = JSON.parse(cleanText);
        res.json(result);
      } catch (parseErr) {
        console.error("Failed to parse Gemini JSON. Raw text was:", text);
        res.status(500).json({ error: "Failed to parse insights from AI. Please try again.", rawText: cleanText });
      }

    } catch (err: any) {
      console.error("Gemini Analyze Error:", err);
      res.status(500).json({ error: err.message || "An error occurred during analysis." });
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
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
