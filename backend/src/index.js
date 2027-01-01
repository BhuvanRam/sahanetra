import { createServer as createHttpServer } from "node:http";
import { createServer as createHttpsServer } from "node:https";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

const config = loadConfig();
const app = createApp(config);

const server = config.tlsEnabled
  ? createHttpsServer({ cert: config.tlsCert, key: config.tlsKey }, app)
  : createHttpServer(app);

server.listen(config.port, "0.0.0.0", () => {
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : config.port;
  const scheme = config.tlsEnabled ? "https" : "http";
  console.log(`SahaNetra backend listening on ${scheme}://0.0.0.0:${port}`);
  if (config.sessionSecretEphemeral) {
    console.log("SESSION_SECRET is not set. Using an ephemeral secret for this process.");
  }
  if (!config.authConfigured) {
    console.log("Teacher and admin credentials are not configured. POST /api/login will return auth_not_configured.");
  }
  if (!config.livekitConfigured) {
    console.log("LiveKit is not configured. POST /api/token will return livekit_not_configured.");
  }
});
