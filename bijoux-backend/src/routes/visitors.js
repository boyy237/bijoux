import { createHash, randomUUID } from "node:crypto";
import { Router } from "express";
import { pool } from "../db/pool.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
const VISITOR_COOKIE = "bijoux_visitor";
const VISITOR_COOKIE_MAX_AGE = 2 * 365 * 24 * 60 * 60 * 1000;

router.post("/", async (req, res, next) => {
  if (req.session?.role === "admin") {
    return res.json({ success: true });
  }

  try {
    let visitorId = req.cookies?.[VISITOR_COOKIE];
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(visitorId || "")) {
      visitorId = randomUUID();
      res.cookie(VISITOR_COOKIE, visitorId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: VISITOR_COOKIE_MAX_AGE,
        path: "/",
      });
    }

    const visitorHash = createHash("sha256").update(visitorId).digest("hex");
    await pool.query(
      "INSERT INTO site_visitors (visitor_hash) VALUES ($1) ON CONFLICT (visitor_hash) DO NOTHING",
      [visitorHash]
    );
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

router.get("/stats", requireAdmin, async (req, res, next) => {
  try {
    const { rows } = await pool.query("SELECT COUNT(*) AS total FROM site_visitors");
    res.json({ visitorsTotal: Number(rows[0].total) });
  } catch (error) {
    next(error);
  }
});

export default router;
