import express from "express";
import { errorHandler } from "./middleware/errorHandler.ts";
import { notFound } from "./middleware/notFound.ts";
import healthRouter from "./routes/health.ts";

export const app = express();

app.use(healthRouter);

// Order matters: notFound after every router, errorHandler last.
app.use(notFound);
app.use(errorHandler);
