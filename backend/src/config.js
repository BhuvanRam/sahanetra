import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";

const backendRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function readSecretFile(secretsDir, name) {
  const path = join(secretsDir, name);
  if (!existsSync(path)) {
    return "";
  }
  return readFileSync(path, "utf8").trim();
}

function readValue(env, secretsDir, name) {
  const fromEnv = env[name];
  if (typeof fromEnv === "string" && fromEnv.trim() !== "" && fromEnv.trim() !== "UNSET") {
    return fromEnv.trim();
  }
  const fromFile = readSecretFile(secretsDir, name);
  return fromFile === "UNSET" ? "" : fromFile;
}

function account(id, role, username, passwordHash) {
  if (!username || !passwordHash) {
    return null;
  }
  return { id, role, username, passwordHash };
}

export function loadConfig(options = {}) {
  const env = options.env ?? process.env;
  const secretsDir = options.secretsDir ?? join(backendRoot, ".local", "secrets");
  const dataDir = options.dataDir ?? (readValue(env, secretsDir, "DATA_DIR") || join(backendRoot, ".data"));

  const sessionSecretFromStore = readValue(env, secretsDir, "SESSION_SECRET");
  const sessionSecret = sessionSecretFromStore || randomBytes(32).toString("hex");

  const teachers = [
    account(
      "teacher-1",
      "teacher",
      readValue(env, secretsDir, "TEACHER1_USERNAME"),
      readValue(env, secretsDir, "TEACHER1_PASSWORD_HASH"),
    ),
    account(
      "teacher-2",
      "teacher",
      readValue(env, secretsDir, "TEACHER2_USERNAME"),
      readValue(env, secretsDir, "TEACHER2_PASSWORD_HASH"),
    ),
  ].filter(Boolean);

  const admin = account(
    "admin",
    "admin",
    readValue(env, secretsDir, "ADMIN_USERNAME"),
    readValue(env, secretsDir, "ADMIN_PASSWORD_HASH"),
  );

  const livekitUrl = readValue(env, secretsDir, "LIVEKIT_URL");
  const livekitApiKey = readValue(env, secretsDir, "LIVEKIT_API_KEY");
  const livekitApiSecret = readValue(env, secretsDir, "LIVEKIT_API_SECRET");

  const corsOrigins = (readValue(env, secretsDir, "CORS_ORIGINS") || "http://localhost:5173,http://localhost:3000")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  return {
    backendRoot,
    port: Number(options.port ?? env.PORT ?? 3001),
    storage: readValue(env, secretsDir, "STORAGE") || "local",
    awsRegion: readValue(env, secretsDir, "AWS_REGION") || "eu-west-2",
    summariesBucket: readValue(env, secretsDir, "SUMMARIES_BUCKET"),
    tlsCert: readValue(env, secretsDir, "TLS_CERT"),
    tlsKey: readValue(env, secretsDir, "TLS_KEY"),
    cookieSecure: (readValue(env, secretsDir, "COOKIE_SECURE") || "").toLowerCase() === "true",
    dataDir,
    secretsDir,
    sessionSecret,
    sessionSecretEphemeral: !sessionSecretFromStore,
    teachers,
    admin,
    authConfigured: teachers.length > 0 || Boolean(admin),
    livekitUrl,
    livekitApiKey,
    livekitApiSecret,
    livekitConfigured: Boolean(livekitUrl && livekitApiKey && livekitApiSecret),
    tlsEnabled: Boolean(
      (readValue(env, secretsDir, "TLS_CERT") || "") && (readValue(env, secretsDir, "TLS_KEY") || ""),
    ),
    corsOrigins,
    cookieName: "sahanetra_session",
    now: options.now ?? (() => new Date()),
    setTimeout: options.setTimeout ?? setTimeout,
    clearTimeout: options.clearTimeout ?? clearTimeout,
  };
}

export function missingLivekitFields(config) {
  const missing = [];
  if (!config.livekitUrl) missing.push("LIVEKIT_URL");
  if (!config.livekitApiKey) missing.push("LIVEKIT_API_KEY");
  if (!config.livekitApiSecret) missing.push("LIVEKIT_API_SECRET");
  return missing;
}
