import { AccessToken } from "livekit-server-sdk";
import { missingLivekitFields } from "./config.js";

export async function mintRoomToken(config, { identity, name, room, role }) {
  const missing = missingLivekitFields(config);
  if (missing.length > 0) {
    const error = new Error("livekit_not_configured");
    error.code = "livekit_not_configured";
    error.missing = missing;
    throw error;
  }

  const token = new AccessToken(config.livekitApiKey, config.livekitApiSecret, {
    identity,
    name,
    ttl: "6h",
    metadata: JSON.stringify({ role }),
  });
  token.addGrant({
    roomJoin: true,
    room,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
    roomAdmin: role === "teacher",
  });

  return {
    token: await token.toJwt(),
    livekitUrl: config.livekitUrl,
    room,
    identity,
    name,
    role,
    expiresInSeconds: 6 * 60 * 60,
  };
}
