import { Router } from "express";
import { db } from "@workspace/db";
import { kits } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateKitBody, GetKitParams, DeleteKitParams } from "@workspace/api-zod";
import { ai } from "@workspace/integrations-gemini-ai";

const router = Router();

// GET /api/kits
router.get("/kits", async (req, res) => {
  try {
    const allKits = await db.select().from(kits).orderBy(kits.createdAt);
    res.json(allKits.map(kitToResponse));
  } catch (err) {
    req.log.error({ err }, "Failed to list kits");
    res.status(500).json({ error: "Failed to list kits" });
  }
});

// POST /api/kits
router.post("/kits", async (req, res) => {
  try {
    const parsed = CreateKitBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid request body" });
    }

    const { title, sourceType, sourceUrl, pdfText } = parsed.data;

    if (sourceType === "youtube" && !sourceUrl) {
      return res.status(400).json({ error: "sourceUrl is required for YouTube kits" });
    }
    if (sourceType === "pdf" && !pdfText) {
      return res.status(400).json({ error: "pdfText is required for PDF kits" });
    }

    const [kit] = await db.insert(kits).values({
      title,
      sourceType,
      sourceUrl: sourceUrl ?? null,
      status: "processing",
    }).returning();

    // Process in background
    processKit(kit.id, sourceType, sourceUrl ?? null, pdfText ?? null).catch((err) => {
      req.log.error({ err, kitId: kit.id }, "Background kit processing failed");
    });

    res.status(201).json(kitToResponse(kit));
  } catch (err) {
    req.log.error({ err }, "Failed to create kit");
    res.status(500).json({ error: "Failed to create kit" });
  }
});

// GET /api/kits/:id
router.get("/kits/:id", async (req, res) => {
  try {
    const parsed = GetKitParams.safeParse({ id: req.params.id });
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid kit ID" });
    }

    const [kit] = await db.select().from(kits).where(eq(kits.id, parsed.data.id));
    if (!kit) {
      return res.status(404).json({ error: "Kit not found" });
    }

    res.json(kitToResponse(kit));
  } catch (err) {
    req.log.error({ err }, "Failed to get kit");
    res.status(500).json({ error: "Failed to get kit" });
  }
});

// DELETE /api/kits/:id
router.delete("/kits/:id", async (req, res) => {
  try {
    const parsed = DeleteKitParams.safeParse({ id: req.params.id });
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid kit ID" });
    }

    const [deleted] = await db.delete(kits).where(eq(kits.id, parsed.data.id)).returning();
    if (!deleted) {
      return res.status(404).json({ error: "Kit not found" });
    }

    res.status(204).end();
  } catch (err) {
    req.log.error({ err }, "Failed to delete kit");
    res.status(500).json({ error: "Failed to delete kit" });
  }
});

function kitToResponse(kit: typeof kits.$inferSelect) {
  return {
    id: kit.id,
    title: kit.title,
    sourceType: kit.sourceType,
    sourceUrl: kit.sourceUrl ?? null,
    status: kit.status,
    summary: kit.summary ?? null,
    mcqs: kit.mcqs ?? null,
    urduTranslation: kit.urduTranslation ?? null,
    romanUrduTranslation: kit.romanUrduTranslation ?? null,
    createdAt: kit.createdAt.toISOString(),
    updatedAt: kit.updatedAt.toISOString(),
  };
}

async function processKit(
  kitId: number,
  sourceType: string,
  sourceUrl: string | null,
  pdfText: string | null,
) {
  try {
    let rawText = "";

    if (sourceType === "youtube" && sourceUrl) {
      // Extract YouTube video ID
      const videoId = extractYouTubeId(sourceUrl);
      if (!videoId) throw new Error("Invalid YouTube URL");

      // Use Gemini to analyze the YouTube video via its URL directly
      rawText = `YouTube video: ${sourceUrl}`;
    } else if (pdfText) {
      rawText = pdfText;
    }

    let contents: Parameters<typeof ai.models.generateContent>[0]["contents"];

    if (sourceType === "youtube" && sourceUrl) {
      contents = [{
        role: "user",
        parts: [
          { fileData: { mimeType: "video/*", fileUri: sourceUrl } },
          { text: buildYouTubePrompt() },
        ],
      }];
    } else {
      contents = [{
        role: "user",
        parts: [{ text: buildTextPrompt(rawText) }],
      }];
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        maxOutputTokens: 8192,
        responseMimeType: "application/json",
      },
    });

    const jsonText = response.text ?? "{}";
    const result = JSON.parse(jsonText);

    await db.update(kits).set({
      status: "completed",
      summary: result.summary ?? null,
      mcqs: typeof result.mcqs === "string" ? result.mcqs : JSON.stringify(result.mcqs ?? []),
      urduTranslation: result.urdu_translation ?? null,
      romanUrduTranslation: result.roman_urdu_translation ?? null,
      updatedAt: new Date(),
    }).where(eq(kits.id, kitId));
  } catch (err) {
    await db.update(kits).set({
      status: "failed",
      updatedAt: new Date(),
    }).where(eq(kits.id, kitId));
    throw err;
  }
}

function extractYouTubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

function buildYouTubePrompt(): string {
  return `You are an educational content processor. Carefully watch and analyze the YouTube video provided above.

Based on the actual video content, generate a comprehensive Student Success Kit in JSON format with these exact fields:

{
  "summary": "Bullet-point summary of key concepts (use \\n• for each bullet point, minimum 5 bullets)",
  "mcqs": [
    {
      "question": "Question text",
      "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
      "answer": "A) Option 1",
      "explanation": "Brief explanation"
    }
  ],
  "urdu_translation": "Complete Urdu translation of the summary in Nastaleeq script (اردو متن یہاں)",
  "roman_urdu_translation": "Complete Roman Urdu translation of the summary (e.g., Yeh aik example hai)"
}

Generate 5-8 MCQs. Return ONLY valid JSON, no markdown.`;
}

function buildTextPrompt(text: string): string {
  const truncated = text.slice(0, 15000);
  return `You are an educational content processor. Analyze this educational content and generate a comprehensive Student Success Kit in JSON format:

CONTENT:
${truncated}

Generate with these exact fields:

{
  "summary": "Bullet-point summary of key concepts (use \\n• for each bullet point, minimum 5 bullets)",
  "mcqs": [
    {
      "question": "Question text",
      "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
      "answer": "A) Option 1",
      "explanation": "Brief explanation"
    }
  ],
  "urdu_translation": "Complete Urdu translation of the summary in Nastaleeq script (اردو متن یہاں)",
  "roman_urdu_translation": "Complete Roman Urdu translation of the summary (e.g., Yeh aik example hai)"
}

Generate 5-8 MCQs. Return ONLY valid JSON, no markdown.`;
}

export default router;
