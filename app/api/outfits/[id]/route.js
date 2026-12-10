import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getUser } from "@/lib/auth";
import { fail, handleError, isId } from "@/lib/api";
import { cleanOutfit, POPULATE } from "@/lib/outfits";
import outfits from "@/models/outfitModel";
import "@/models/itemModel";

export async function PUT(req, { params }) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const { id } = await params;
    if (!isId(id)) return fail("Outfit not found.", 404);
    await connectDB();

    const outfit = await outfits.findOne({ _id: id, userId: user._id });
    if (!outfit) return fail("Outfit not found.", 404);

    const { error, data } = await cleanOutfit(await req.json().catch(() => ({})), user._id, outfit.packageId);
    if (error) return fail(error);

    outfit.set(data);
    await outfit.save();
    await outfit.populate(POPULATE);
    return NextResponse.json(outfit, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req, { params }) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const { id } = await params;
    if (!isId(id)) return fail("Outfit not found.", 404);
    await connectDB();

    const deleted = await outfits.findOneAndDelete({ _id: id, userId: user._id });
    if (!deleted) return fail("Outfit not found.", 404);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}
