"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { SHOW_DEMO_RESET_LINK } from "@/config/site";
import { createSession, destroySession, hashToken, newToken, requireUser } from "@/lib/auth";
import { mergeGuestCart } from "@/lib/cart";
import { db } from "@/lib/db";
import { done, fail, Form, type Result } from "@/lib/form";
import { safePath } from "@/lib/format";

const refresh = () => revalidatePath("/", "layout");

// Simple guard against password guessing: 8 wrong tries, then wait 10 minutes.
// It lives in memory, so use a shared store if the site ever runs on several servers.
const tries = new Map<string, { n: number; until: number }>();
function tooMany(key: string) {
  const t = tries.get(key);
  if (t && t.until < Date.now()) tries.delete(key);
  return (tries.get(key)?.n ?? 0) >= 8;
}
function addTry(key: string) {
  if (tries.size > 5000) tries.clear();
  tries.set(key, { n: (tries.get(key)?.n ?? 0) + 1, until: Date.now() + 6e5 });
}
const DUMMY = bcrypt.hashSync("not-a-real-password", 10);

export async function register(fd: FormData): Promise<Result> {
  const f = new Form(fd);
  const name = f.text("name", "your name", { max: 100 });
  const email = f.email();
  const phone = f.phone("phone", true);
  const password = f.password();
  if (!f.errors.password && fd.get("confirm") !== password) f.errors.confirm = "The passwords do not match.";
  if (f.bad) return f.fail();
  if (await db.user.findUnique({ where: { email } })) return fail("Check the highlighted fields.", { email: "This email already has an account. Log in instead." });
  const user = await db.user.create({ data: { name, email, phone, passwordHash: await bcrypt.hash(password, 10) } });
  await createSession(user.id);
  await mergeGuestCart(user.id);
  refresh();
  redirect(safePath(f.raw("next")));
}

export async function login(fd: FormData): Promise<Result> {
  const f = new Form(fd);
  const email = f.email();
  const password = String(fd.get("password") ?? "");
  if (!password) f.errors.password = "Enter your password.";
  if (f.bad) return f.fail();
  const key = `${email}|${(await headers()).get("x-forwarded-for") ?? ""}`;
  if (tooMany(key)) return fail("Too many wrong tries. Wait 10 minutes and try again.");
  const user = await db.user.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY);
  if (!user || !ok) {
    addTry(key);
    return fail("The email or password is wrong.");
  }
  if (user.blocked) return fail("This account is blocked. Contact us for help.");
  tries.delete(key);
  await destroySession();
  await createSession(user.id);
  await mergeGuestCart(user.id);
  refresh();
  redirect(safePath(f.raw("next"), user.role === "ADMIN" ? "/admin" : "/account"));
}

export async function logout(): Promise<Result> {
  await destroySession();
  refresh();
  redirect("/");
}

export async function forgotPassword(fd: FormData): Promise<Result> {
  const f = new Form(fd);
  const email = f.email();
  if (f.bad) return f.fail();
  const message = "If this email has an account, a reset link is ready. It works for 30 minutes.";
  const user = await db.user.findUnique({ where: { email } });
  // The demo link is never shown for admin accounts. Otherwise anyone could take over the admin panel.
  if (!user || user.blocked || user.role === "ADMIN") return done(message);
  const token = newToken();
  await db.passwordReset.deleteMany({ where: { userId: user.id } });
  await db.passwordReset.create({ data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 18e5) } });
  // When email is connected, send this link by email here.
  return { ...done(message), demoLink: SHOW_DEMO_RESET_LINK ? `/reset-password?token=${token}` : undefined };
}

export async function resetPassword(token: string, fd: FormData): Promise<Result> {
  const f = new Form(fd);
  const password = f.password();
  if (!f.errors.password && fd.get("confirm") !== password) f.errors.confirm = "The passwords do not match.";
  if (f.bad) return f.fail();
  const r = await db.passwordReset.findUnique({ where: { tokenHash: hashToken(String(token)) } });
  if (!r || r.expiresAt < new Date()) return fail("This reset link has expired or was already used. Ask for a new one.");
  await db.user.update({ where: { id: r.userId }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  await db.passwordReset.deleteMany({ where: { userId: r.userId } });
  await db.session.deleteMany({ where: { userId: r.userId } });
  return done("Password changed. Log in with the new one.", "/login");
}

export async function updateProfile(fd: FormData): Promise<Result> {
  const user = await requireUser("/account/profile");
  const f = new Form(fd);
  const data = { name: f.text("name", "your name", { max: 100 }), email: f.email(), phone: f.phone("phone", true) };
  if (f.bad) return f.fail();
  const other = await db.user.findUnique({ where: { email: data.email } });
  if (other && other.id !== user.id) return fail("Check the highlighted fields.", { email: "Another account uses this email." });
  await db.user.update({ where: { id: user.id }, data });
  refresh();
  return done("Profile saved.");
}

export async function changePassword(fd: FormData): Promise<Result> {
  const user = await requireUser("/account/password");
  const f = new Form(fd);
  const row = await db.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!(await bcrypt.compare(String(fd.get("current") ?? ""), row.passwordHash))) f.errors.current = "This is not your current password.";
  const password = f.password();
  if (!f.errors.password && fd.get("confirm") !== password) f.errors.confirm = "The passwords do not match.";
  if (f.bad) return f.fail();
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  await db.session.deleteMany({ where: { userId: user.id, NOT: { tokenHash: user.sessionHash } } });
  return done("Password changed. Other devices are logged out.");
}
