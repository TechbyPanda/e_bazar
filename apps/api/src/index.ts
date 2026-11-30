import express from "express";
import { PORT } from "./constants/server.ts";

const app = express();

app.listen(PORT, () => {
  console.info(`API listening on http://localhost:${PORT}`);
});
