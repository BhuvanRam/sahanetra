import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

const config = loadConfig();
const app = createApp(config);

const server = app.listen(config.port, "0.0.0.0", () => {
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : config.port;
  console.log(`SahaNetra backend listening on http://127.0.0.1:${port}`);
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
