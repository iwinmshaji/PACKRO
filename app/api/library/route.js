import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getUser } from "@/lib/auth";
import { fail, handleError, pick } from "@/lib/api";
import library from "@/models/libraryItemModel";
import { LIBRARY_KINDS } from "@/lib/kinds";

export async function GET(req) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    await connectDB();

    const filter = { userId: user._id };
    const kinds = (req.nextUrl.searchParams.get("kinds") || "").split(",").filter((k) => LIBRARY_KINDS.includes(k));
    if (kinds.length) filter.kind = { $in: kinds };
    const list = await library.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json(list, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    await connectDB();

    const body = pick(await req.json().catch(() => ({})), ["kind", "name", "image", "description", "notes"]);
    if (!LIBRARY_KINDS.includes(body.kind)) return fail("Choose a section for this item.");
    if (!String(body.name || "").trim()) return fail("Give the item a name.");
    const item = await library.create({ ...body, userId: user._id });
    return NextResponse.json(item, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
