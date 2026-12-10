import crypto from "crypto";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/mongodb";
import users from "@/models/userModel";
import sessions from "@/models/sessionModel";

const COOKIE = "packo_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

const hash = (token) => crypto.createHash("sha256").update(token).digest("hex");

export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString("base64url");
  await sessions.create({
    userId,
    tokenHash: hash(token),
    expiresAt: new Date(Date.now() + MAX_AGE * 1000),
  });
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

// Returns the logged-in user document, or null
export async function getUser() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  await connectDB();
  const session = await sessions.findOne({ tokenHash: hash(token), expiresAt: { $gt: new Date() } });
  if (!session) return null;
  return users.findById(session.userId);
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) {
    await connectDB();
    await sessions.deleteOne({ tokenHash: hash(token) });
  }
  store.delete(COOKIE);
}
