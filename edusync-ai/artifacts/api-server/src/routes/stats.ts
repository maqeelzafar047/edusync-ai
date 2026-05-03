import { Router } from "express";
import { db } from "@workspace/db";
import { kits } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router = Router();

// GET /api/stats
router.get("/stats", async (req, res) => {
  try {
    const [total] = await db.select({ count: count() }).from(kits);
    const [completed] = await db.select({ count: count() }).from(kits).where(eq(kits.status, "completed"));
    const [youtube] = await db.select({ count: count() }).from(kits).where(eq(kits.sourceType, "youtube"));
    const [pdf] = await db.select({ count: count() }).from(kits).where(eq(kits.sourceType, "pdf"));

    res.json({
      totalKits: Number(total?.count ?? 0),
      completedKits: Number(completed?.count ?? 0),
      youtubeSources: Number(youtube?.count ?? 0),
      pdfSources: Number(pdf?.count ?? 0),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get stats");
    res.status(500).json({ error: "Failed to get stats" });
  }
});

export default router;
