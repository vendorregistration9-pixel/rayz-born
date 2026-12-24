import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";

const COOKIE = "rb_session";
const DAYS = 14;

export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
export const newToken = () => randomBytes(32).toString("hex");

export const cookieOptions = (days: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  // Secure cookies need https. Set COOKIE_SECURE=true when the site is hosted.
  secure: process.env.COOKIE_SECURE === "true",
  path: "/",
  maxAge: days * 86400,
});

export async function createSession(userId: number) {
  const token = newToken();
  await db.session.create({
    data: { tokenHash: hashToken(token), userId, expiresAt: new Date(Date.now() + DAYS * 864e5) },
  });
  (await cookies()).set(COOKIE, token, cookieOptions(DAYS));
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  jar.delete(COOKIE);
}

/** Checked against the database on every request, so blocking a user works at once */
export const getUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const s = await db.session.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } });
  if (!s || s.expiresAt < new Date() || s.user.blocked) return null;
  const { id, name, email, phone, role } = s.user;
  return { id, name, email, phone, role, sessionHash: s.tokenHash };
});

export async function requireUser(next = "/account") {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdmin() {
  const user = await getUser();
  if (user?.role !== "ADMIN") redirect(`/login?next=/admin${user ? "&denied=1" : ""}`);
  return user;
}
