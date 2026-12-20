import crypto from "crypto";
import { normalizeRoomCode } from "./gameLogic.js";

const COOKIE_PREFIX = "rrsc_session_";
const COOKIE_MAX_AGE = 60 * 60 * 24; // 24 hours

export function getRoomCookieName(roomCode) {
  return `${COOKIE_PREFIX}${normalizeRoomCode(roomCode)}`;
}

export function generateSessionToken() {
  return crypto.randomBytes(32).toString("hex");
}

export function hashSessionToken(token) {
  const pepper = process.env.SESSION_TOKEN_PEPPER || "";
  return crypto.createHash("sha256").update(`${token}:${pepper}`).digest("hex");
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  };
}

export function attachSessionCookie(response, roomCode, token) {
  response.cookies.set(getRoomCookieName(roomCode), token, getSessionCookieOptions());
  return response;
}

export function readSessionTokenFromRequest(request, roomCode) {
  const cookieName = getRoomCookieName(roomCode);
  return request.cookies.get(cookieName)?.value || null;
}

export function cryptoRandomInt(max) {
  return crypto.randomInt(0, max);
}
