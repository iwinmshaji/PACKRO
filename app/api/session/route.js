import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { createSession, destroySession } from "@/lib/auth";
import { fail, handleError } from "@/lib/api";
import users from "@/models/userModel";

// Enter with a username: existing users are loaded, new names are created
export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const username = String(body.username || "").trim().toLowerCase();
    if (!/^[a-z0-9_.-]{3,24}$/.test(username)) {
      return fail("Use 3–24 characters: letters, numbers, dot, dash or underscore.");
    }
    await connectDB();
    const user = await users.findOneAndUpdate(
      { username },
      { $setOnInsert: { username } },
      { upsert: true, new: true }
    );
    await createSession(user._id);
    return NextResponse.json({ username: user.username }, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE() {
  try {
    await destroySession();
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}
