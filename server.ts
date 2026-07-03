import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { PDFParse } from "pdf-parse";

// Load environment variables
dotenv.config();

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

/**
 * Executes a Gemini API call with exponential backoff on transient errors like 503, 429, etc.
 */
async function generateContentWithRetry(aiClient: any, options: any, maxRetries = 4, initialDelay = 1500) {
  let attempt = 0;
  const originalModel = options.model || "gemini-3.5-flash";
  
  while (true) {
    try {
      // If we've already tried and failed, switch to gemini-3.1-flash-lite as a highly available, low-latency alternative
      if (attempt >= 1 && originalModel === "gemini-3.5-flash") {
        options.model = "gemini-3.1-flash-lite";
      }
      return await aiClient.models.generateContent(options);
    } catch (err: any) {
      attempt++;
      const errMsg = err.message || "";
      const isTransient = errMsg.includes("503") || 
                          errMsg.includes("UNAVAILABLE") || 
                          errMsg.includes("high demand") || 
                          errMsg.includes("429") ||
                          errMsg.includes("RESOURCE_EXHAUSTED");

      if (isTransient) {
        if (attempt <= maxRetries) {
          const delay = initialDelay * Math.pow(2, attempt - 1) + Math.random() * 500;
          const currentModel = options.model;
          console.warn(`[Gemini API Warning] Retryable Error: Status is transient on model ${currentModel}. Attempt ${attempt}/${maxRetries}. Retrying in ${Math.round(delay)}ms... Error summary: ${errMsg}`);
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        } else {
          throw new Error("The AI model is currently experiencing exceptionally high demand. We made several automatic retries and tried fallback models, but the server remains saturated. Please wait a few moments and click 'Analyze Candidate' again to retry.");
        }
      }
      throw err;
    }
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json({ limit: "10mb" }));

  // API: Analyze Resume
  app.post("/api/analyze", async (req, res) => {
    try {
      const { resumeText, jobDescription } = req.body;

      if (!resumeText || !resumeText.trim()) {
        return res.status(400).json({ error: "Resume text is required." });
      }

      if (!jobDescription || !jobDescription.trim()) {
        return res.status(400).json({ error: "Job description is required." });
      }

      if (!apiKey) {
        return res.status(500).json({
          error: "GEMINI_API_KEY environment variable is not configured. Please supply it in the panel.",
        });
      }

      // Build structured model prompt
      const prompt = `You are a professional HR specialist and senior recruiter. 
Your task is to comprehensively analyze the following Candidate's Resume against the provided Job Description.

Candidate Resume:
\"\"\"
${resumeText}
\"\"\"

Job Description:
\"\"\"
${jobDescription}
\"\"\"

Analyze carefully and output the analysis exactly matching the requested JSON structure. Follow these extraction rules:
1. Candidate Info: Extract the name, email, and phone number from the resume. If email or phone is not found, use "N/A".
2. Extracted Skills: List all technical and non-technical skills mentioned in the resume.
3. Matched Skills: Match candidate's skills against those requested in the Job Description.
4. Missing Skills: List skills explicitly or implicitly requested in the job description that are missing from the resume.
5. Additional Skills: List candidate skills that are highly relevant to the field but are not explicitly demanded by this job description.
6. Match Score: Integer from 0 to 100 on how suitable the candidate is for this role.
7. Strengths: Synthesize the candidate's core strengths based on their experience, projects, or certifications.
8. Weaknesses: Synthesize the candidate's weaknesses in relation to this specific job description.
9. Areas for Improvement: Provide actionable tips on what the candidate can learn or acquire to improve their eligibility.
10. Candidate Summary: Generate a professional executive summary of the evaluation in exactly 3 to 5 sentences.
11. Hiring Recommendation: Evaluate and select strictly one of the following recommendations: "Highly Recommended", "Recommended", "Consider with Reservations", or "Not Recommended". Choose based on match criteria and overall fit.
12. Recommended Interview Questions: Generate 3 to 5 highly relevant, role-specific interview questions based on the candidate's matched/missing skills, strengths, and weaknesses.
`;

      const response = await generateContentWithRetry(ai, {
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an advanced, unbiased AI Resume Screening Assistant tailored for recruiters and HR professionals. Your evaluations are objective, factual, concise, and professional.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              candidateName: { type: Type.STRING, description: "Candidate's full name, extracted from the resume" },
              candidateEmail: { type: Type.STRING, description: "Candidate's email, extracted from the resume" },
              candidatePhone: { type: Type.STRING, description: "Candidate's phone number, extracted from the resume" },
              extractedSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "All skills found in the resume"
              },
              matchedSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Skills overlapping between resume and Job Description"
              },
              missingSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Skills mentioned in Job Description but missing in candidate resume"
              },
              additionalSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Extra relevant skills candidate possesses that are beneficial but not specified in JD"
              },
              matchScore: { type: Type.INTEGER, description: "Overall compatibility score from 0 to 100" },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Candidate's key qualifying highlights"
              },
              weaknesses: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Candidate's specific gaps or concerns for this role"
              },
              areasForImprovement: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Actionable guidance or steps to improve"
              },
              summary: { type: Type.STRING, description: "Executive candidate summary in exactly 3 to 5 sentences" },
              recommendation: {
                type: Type.STRING,
                description: "Hiring recommendation. Must be one of: Highly Recommended, Recommended, Consider with Reservations, Not Recommended"
              },
              recommendedQuestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 to 5 tailored, role-specific interview questions based on the candidate's strengths and weaknesses"
              }
            },
            required: [
              "candidateName",
              "candidateEmail",
              "candidatePhone",
              "extractedSkills",
              "matchedSkills",
              "missingSkills",
              "additionalSkills",
              "matchScore",
              "strengths",
              "weaknesses",
              "areasForImprovement",
              "summary",
              "recommendation",
              "recommendedQuestions"
            ]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response content from Gemini API.");
      }

      const result = JSON.parse(responseText.trim());
      return res.json(result);

    } catch (err: any) {
      console.error("Analysis API Error:", err);
      return res.status(500).json({
        error: err.message || "An error occurred during resume analysis.",
      });
    }
  });

  // API: Parse PDF Resume
  app.post("/api/parse-pdf", async (req, res) => {
    try {
      const { base64Data } = req.body;
      if (!base64Data) {
        return res.status(400).json({ error: "Missing base64Data of the PDF file." });
      }

      // Handle full Data URI format or raw base64 string
      const cleanBase64 = base64Data.includes("base64,")
        ? base64Data.split("base64,")[1]
        : base64Data;

      const buffer = Buffer.from(cleanBase64, "base64");
      // Use pdf-parse library to extract text via PDFParse class
      const parser = new PDFParse({ data: buffer });
      const parsedData = await parser.getText();
      await parser.destroy();

      if (!parsedData || typeof parsedData.text !== "string") {
        throw new Error("No readable text content extracted from this PDF.");
      }

      // Strip extra recurring whitespaces if needed, but preserve layout moderately
      const text = parsedData.text.trim();
      if (!text) {
        throw new Error("Extracted text is empty or blank.");
      }

      return res.json({ text });
    } catch (err: any) {
      console.error("PDF Parsing Error:", err);
      return res.status(500).json({
        error: err.message || "An error occurred during PDF text extraction.",
      });
    }
  });

  // Hot modules / Asset serving routes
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
    console.log(`AI Resume Screening Backend listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
