import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getUser } from "@/lib/auth";
import { fail, handleError, isId, pick } from "@/lib/api";
import library from "@/models/libraryItemModel";
import { LIBRARY_KINDS } from "@/lib/kinds";

export async function PUT(req, { params }) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const { id } = await params;
    if (!isId(id)) return fail("Item not found.", 404);
    await connectDB();

    const body = pick(await req.json().catch(() => ({})), ["kind", "name", "image", "description", "notes"]);
    if (body.kind !== undefined && !LIBRARY_KINDS.includes(body.kind)) return fail("Choose a section for this item.");
    if (body.name !== undefined && !String(body.name).trim()) return fail("Give the item a name.");

    const updated = await library.findOneAndUpdate({ _id: id, userId: user._id }, body, { new: true, runValidators: true });
    if (!updated) return fail("Item not found.", 404);
    return NextResponse.json(updated, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}

// Removes it from the library only; copies already in packages stay
export async function DELETE(req, { params }) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const { id } = await params;
    if (!isId(id)) return fail("Item not found.", 404);
    await connectDB();

    const deleted = await library.findOneAndDelete({ _id: id, userId: user._id });
    if (!deleted) return fail("Item not found.", 404);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}
