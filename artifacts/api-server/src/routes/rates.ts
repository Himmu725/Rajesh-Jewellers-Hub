import { Router, type IRouter } from "express";
import { db, ratesTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAuth";

const router: IRouter = Router();

const DEFAULT_GOLD_RATE = 60000;
const DEFAULT_SILVER_RATE = 70000;

// GET /rates - Get latest gold/silver rates (public)
router.get("/rates", async (_req, res): Promise<void> => {
  const [latest] = await db
    .select()
    .from(ratesTable)
    .orderBy(desc(ratesTable.lastUpdated))
    .limit(1);

  if (!latest) {
    res.json({
      id: 0,
      goldRate: DEFAULT_GOLD_RATE,
      silverRate: DEFAULT_SILVER_RATE,
      lastUpdated: new Date().toISOString(),
    });
    return;
  }

  res.json({
    id: latest.id,
    goldRate: parseFloat(latest.goldRate),
    silverRate: parseFloat(latest.silverRate),
    lastUpdated: latest.lastUpdated.toISOString(),
  });
});

// PUT /admin/rates - Update rates (admin only)
router.put("/admin/rates", requireAdmin, async (req, res): Promise<void> => {
  const { goldRate, silverRate } = req.body;

  if (goldRate === undefined || silverRate === undefined) {
    res.status(400).json({ error: "goldRate and silverRate are required" });
    return;
  }

  const [rate] = await db
    .insert(ratesTable)
    .values({
      goldRate: String(goldRate),
      silverRate: String(silverRate),
      lastUpdated: new Date(),
    })
    .returning();

  res.json({
    id: rate.id,
    goldRate: parseFloat(rate.goldRate),
    silverRate: parseFloat(rate.silverRate),
    lastUpdated: rate.lastUpdated.toISOString(),
  });
});

export default router;
