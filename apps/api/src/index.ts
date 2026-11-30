import { app } from "./app.ts";
import { PORT } from "./constants/server.ts";

app.listen(PORT, () => {
  console.info(`API listening on http://localhost:${PORT}`);
});
