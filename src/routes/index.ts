import { Router } from "express";
import { sql } from "drizzle-orm";

import { db } from "../config/db";
import adminAuthRoutes from "../modules/admin/auth/admin-auth.routes";
import authRoutes from "../modules/auth/auth.routes";
import adminMasterRoutes from "../modules/admin/masters/masters.routes";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/authorize.middleware";



export const router = Router();

// API welcome route
router.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Educare API is running",
  });
});

// Database health check
router.get("/health", async (_req, res) => {
  await db.execute(sql`SELECT 1`);

  res.json({
    success: true,
    message: "Educare API and database are running",
    database: "Connected",
  });
});

// Auth module
router.use("/auth", authRoutes);

// Admin routes

router.use("/admin/auth", adminAuthRoutes);
router.use("/admin/masters",authenticate, authorize("ADMIN"), adminMasterRoutes);