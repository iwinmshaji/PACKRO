import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getUser } from "@/lib/auth";
import { fail, handleError, isId } from "@/lib/api";
import categories from "@/models/categoryModel";
import items from "@/models/itemModel";
import library from "@/models/libraryItemModel";
import { KINDS_FOR_CATEGORY } from "@/lib/kinds";

// Copy library items into a package category (photo URL is reused, nothing is re-uploaded)
export async function POST(req) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const { categoryId, libraryItemIds } = await req.json().catch(() => ({}));
    if (!isId(categoryId)) return fail("Category not found.", 404);
    const ids = [...new Set(Array.isArray(libraryItemIds) ? libraryItemIds.map(String) : [])].filter(isId);
    if (!ids.length) return fail("Pick at least one item.");
    await connectDB();

    const category = await categories.findOne({ _id: categoryId, userId: user._id }).lean();
    if (!category) return fail("Category not found.", 404);

    const allowed = KINDS_FOR_CATEGORY[category.type];
    const source = await library.find({ _id: { $in: ids }, userId: user._id, kind: { $in: allowed } }).lean();
    if (!source.length) return fail("Those items can't go into this category.");

    // Skip items already copied into this category
    const existing = await items
      .find({ categoryId, userId: user._id, libraryItemId: { $in: source.map((s) => s._id) } })
      .select("libraryItemId")
      .lean();
    const have = new Set(existing.map((e) => String(e.libraryItemId)));

    const docs = source
      .filter((s) => !have.has(String(s._id)))
      .map((s) => ({
        userId: user._id,
        packageId: category.packageId,
        categoryId: category._id,
        libraryItemId: s._id,
        name: s.name,
        image: s.image,
        description: s.description,
        notes: s.notes,
        quantity: 1,
        slot: category.type === "outfits" ? s.kind : null,
      }));
    const created = docs.length ? await items.insertMany(docs) : [];
    return NextResponse.json({ added: created, skipped: source.length - created.length }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
