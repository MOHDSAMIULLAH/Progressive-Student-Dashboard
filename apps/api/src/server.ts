import { env } from "./config/env.js";
import { createApp } from "./app.js";

const app = createApp();

app.listen(env.apiPort, () => {
  console.log(`API listening on http://localhost:${env.apiPort}`);
});
