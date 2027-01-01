import { createHmac, timingSafeEqual } from "node:crypto";

function encode(payload) {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

function sign(secret, body) {
  return createHmac("sha256", secret).update(body).digest("base64url");
}

export function createSessionToken(secret, payload) {
  const body = encode(payload);
  return `${body}.${sign(secret, body)}`;
}

export function readSessionToken(secret, token) {
  if (typeof token !== "string" || !token.includes(".")) {
    return null;
  }
  const [body, signature] = token.split(".");
  if (!body || !signature) {
    return null;
  }
  const expected = sign(secret, body);
  const actualBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expected);
  if (actualBuf.length !== expectedBuf.length || !timingSafeEqual(actualBuf, expectedBuf)) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

export function sessionCookieOptions(secure = false) {
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure,
  };
}
