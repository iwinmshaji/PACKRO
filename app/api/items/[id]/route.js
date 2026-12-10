import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getUser } from "@/lib/auth";
import { fail, handleError, isId, pick } from "@/lib/api";
import items, { SLOTS } from "@/models/itemModel";
import outfits from "@/models/outfitModel";

export async function PUT(req, { params }) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const { id } = await params;
    if (!isId(id)) return fail("Item not found.", 404);
    await connectDB();

    const item = await items.findOne({ _id: id, userId: user._id });
    if (!item) return fail("Item not found.", 404);

    const body = pick(await req.json().catch(() => ({})), ["name", "image", "description", "notes", "quantity", "slot"]);
    if (body.name !== undefined && !String(body.name).trim()) return fail("Give the item a name.");
    if (body.slot !== undefined) {
      // Wardrobe items must stay in a column; other categories never have one
      if (item.slot === null) delete body.slot;
      else if (!SLOTS.includes(body.slot)) return fail("Choose Tops, Bottoms or Others for this item.");
    }

    item.set(body);
    await item.save();
    return NextResponse.json(item, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req, { params }) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const { id } = await params;
    if (!isId(id)) return fail("Item not found.", 404);
    await connectDB();

    const deleted = await items.findOneAndDelete({ _id: id, userId: user._id });
    if (!deleted) return fail("Item not found.", 404);

    // Remove the item from planned outfits, then drop outfits that became empty
    const scope = { packageId: deleted.packageId, userId: user._id };
    await outfits.updateMany(scope, { $pull: { topItemIds: deleted._id, bottomItemIds: deleted._id, otherItemIds: deleted._id } });
    await outfits.deleteMany({ ...scope, topItemIds: { $size: 0 }, bottomItemIds: { $size: 0 }, otherItemIds: { $size: 0 } });
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}
