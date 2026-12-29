import express from "express";
import { JSON_BODY_LIMIT } from "./constants/server.ts";
import { GRAPHQL_ENDPOINT, yoga } from "./graphql/schema.ts";
import { errorHandler } from "./middleware/errorHandler.ts";
import { notFound } from "./middleware/notFound.ts";
import adminOrdersRouter from "./modules/orders/orders.admin.routes.ts";
import ordersRouter from "./modules/orders/orders.routes.ts";
import paymentsRouter from "./modules/payments/payments.routes.ts";
import productsRouter from "./modules/products/products.routes.ts";
import healthRouter from "./routes/health.ts";

export const app = express();

// Before express.json(): it needs the body untouched.
app.use("/api/v1/payments", paymentsRouter);
app.use(express.json({ limit: JSON_BODY_LIMIT }));

app.use(healthRouter);
app.use("/api/v1/products", productsRouter);
app.use("/api/v1/orders", ordersRouter);
app.use("/api/v1/admin/orders", adminOrdersRouter);
app.use(GRAPHQL_ENDPOINT, yoga);

// Order matters: notFound after every router, errorHandler last.
app.use(notFound);
app.use(errorHandler);
