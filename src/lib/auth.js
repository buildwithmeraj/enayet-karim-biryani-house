import crypto from "node:crypto";
import { cookies } from "next/headers";

const SESSION_COOKIE = "admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    throw new Error("SESSION_SECRET is missing");
  }

  return secret;
}

function encodeBase64Url(value) {
  return Buffer.from(value, "utf8").toString("base64url");
}

function decodeBase64Url(value) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function sign(payloadBase64Url, secret) {
  return crypto.createHmac("sha256", secret).update(payloadBase64Url).digest("base64url");
}

export function createSessionToken() {
  const payload = {
    role: "admin",
    exp: Date.now() + SESSION_TTL_MS,
  };

  const payloadBase64Url = encodeBase64Url(JSON.stringify(payload));
  const signature = sign(payloadBase64Url, getSessionSecret());

  return `${payloadBase64Url}.${signature}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) {
    return null;
  }

  const [payloadBase64Url, signature] = token.split(".");
  if (!payloadBase64Url || !signature) {
    return null;
  }

  const expected = sign(payloadBase64Url, getSessionSecret());
  if (signature !== expected) {
    return null;
  }

  let payload;
  try {
    payload = JSON.parse(decodeBase64Url(payloadBase64Url));
  } catch {
    return null;
  }

  if (!payload?.exp || Date.now() > payload.exp) {
    return null;
  }

  if (payload.role !== "admin") {
    return null;
  }

  return payload;
}

export async function getServerSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  return verifySessionToken(token);
}

export function getSessionCookieName() {
  return SESSION_COOKIE;
}

export function getSessionMaxAgeSeconds() {
  return Math.floor(SESSION_TTL_MS / 1000);
}
