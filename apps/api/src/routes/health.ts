import { Router } from "express";
import { isDbReady } from "../config/db.ts";
import { AppError } from "../errors/AppError.ts";
import { ERROR_CODES } from "../errors/errorCodes.ts";

const healthRouter = Router();

// Liveness: the process is up. Never checks dependencies, so a DB outage doesn't restart the API.
healthRouter.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

// Readiness: the API can serve real requests (MongoDB reachable).
healthRouter.get("/ready", (_req, res) => {
  if (!isDbReady()) {
    throw new AppError(503, ERROR_CODES.NOT_READY, "Database is not reachable");
  }
  res.status(200).json({ status: "ready" });
});

export default healthRouter;
