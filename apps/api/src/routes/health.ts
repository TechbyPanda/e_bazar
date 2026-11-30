import { Router } from "express";

const healthRouter = Router();

// Liveness only: the process is up. Dependency checks belong in /ready (M6).
healthRouter.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

export default healthRouter;
