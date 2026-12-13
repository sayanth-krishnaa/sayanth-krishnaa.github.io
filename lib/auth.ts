import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

function secret(): Uint8Array {
  const value = process.env.JWT_SECRET;
  if (!value || new TextEncoder().encode(value).length < 32) throw new Error("Admin authentication is not configured");
  return new TextEncoder().encode(value);
}
export const COOKIE_NAME = "admin_session";
export interface SessionPayload { username: string; role: "admin"; }
export async function createSession(username: string): Promise<string> {
  const token = await new SignJWT({ username, role: "admin" })
    .setProtectedHeader({ alg: "HS256" }).setIssuer("portfolio").setAudience("admin")
    .setIssuedAt().setExpirationTime("8h").sign(secret());
  cookies().set(COOKIE_NAME, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 28800 });
  return token;
}
export async function getSession(): Promise<SessionPayload | null> {
  try {
    const token = cookies().get(COOKIE_NAME)?.value;
    if (!token || !process.env.ADMIN_PASSWORD_HASH) return null;
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"], issuer: "portfolio", audience: "admin" });
    const username = process.env.ADMIN_USERNAME || "admin";
    return payload.role === "admin" && payload.username === username ? { username, role: "admin" } : null;
  } catch { return null; }
}
export async function deleteSession(): Promise<void> { cookies().delete(COOKIE_NAME); }
export async function verifyAdminCredentials(password: string): Promise<boolean> {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash || typeof password !== "string" || Buffer.byteLength(password, "utf8") > 72) return false;
  return bcrypt.compare(password, hash);
}
