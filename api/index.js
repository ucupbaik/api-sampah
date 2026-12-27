import express from "express";
import multer from "multer";
import { z } from "zod";
import fs from "fs";
import os from "os";

const upload = multer({ dest: os.tmpdir() });
const app = express();

const ROBOFLOW_API_KEY = process.env.ROBOFLOW_API_KEY;
if (!ROBOFLOW_API_KEY) throw new Error("ROBOFLOW_API_KEY env var is required");
const ROBOFLOW_URL = `https://serverless.roboflow.com/cd32/workflows/custom-workflow`;

const PredictionSchema = z.object({
  outputs: z.array(
    z.object({
      object: z.object({
        label: z.string(),
        confidence: z.number(),
        description: z.string().optional(),
      }).nullable().optional(),
    })
  ),
});

app.post("/api/detect", upload.single("image"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "File tidak ditemukan." });

  try {
    const imageBuffer = fs.readFileSync(req.file.path);
    const base64Image = imageBuffer.toString("base64");

    const response = await fetch(
      ROBOFLOW_URL,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: ROBOFLOW_API_KEY,
          inputs: {
            image: { type: "base64", value: base64Image },
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Roboflow error:", errorText);
      return res.status(502).json({ error: "Gagal menghubungi Roboflow." });
    }

    const rawJson = await response.json();
    console.log("Roboflow response:", JSON.stringify(rawJson, null, 2));

    const validated = PredictionSchema.parse(rawJson);
    const best = validated.outputs[0]?.object || null;

    return res.json({ object: best });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error" });
  } finally {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
  }
});

// --- LOGIKA LISTEN UNTUK LOKAL ---
if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`\n🚀 Server Lokal Berjalan!`);
    console.log(`🔗 URL: http://localhost:${PORT}`);
    console.log(`🛠️  Gunakan Postman/Insomnia untuk POST ke http://localhost:${PORT}/api/detect\n`);
  });
}

export default app;
