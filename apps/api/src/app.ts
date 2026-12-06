import express from "express";
import { JSON_BODY_LIMIT } from "./constants/server.ts";
import { GRAPHQL_ENDPOINT, yoga } from "./graphql/schema.ts";
import { errorHandler } from "./middleware/errorHandler.ts";
import { notFound } from "./middleware/notFound.ts";
import productsRouter from "./modules/products/products.routes.ts";
import healthRouter from "./routes/health.ts";

export const app = express();

app.use(express.json({ limit: JSON_BODY_LIMIT }));

app.use(healthRouter);
app.use("/api/v1/products", productsRouter);
app.use(GRAPHQL_ENDPOINT, yoga);

// Order matters: notFound after every router, errorHandler last.
app.use(notFound);
app.use(errorHandler);
