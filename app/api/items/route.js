import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getUser } from "@/lib/auth";
import { fail, handleError, isId, pick } from "@/lib/api";
import categories from "@/models/categoryModel";
import items, { SLOTS } from "@/models/itemModel";

const FIELDS = ["name", "image", "description", "notes", "quantity", "slot"];

export async function GET(req) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const categoryId = req.nextUrl.searchParams.get("categoryId");
    if (!isId(categoryId)) return fail("Category not found.", 404);
    await connectDB();

    const filter = { categoryId, userId: user._id };
    const q = (req.nextUrl.searchParams.get("q") || "").trim();
    if (q) {
      const rx = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
      filter.$or = [{ name: rx }, { description: rx }, { notes: rx }];
    }
    const list = await items.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json(list, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const raw = await req.json().catch(() => ({}));
    if (!isId(raw.categoryId)) return fail("Category not found.", 404);
    await connectDB();

    const category = await categories.findOne({ _id: raw.categoryId, userId: user._id }).lean();
    if (!category) return fail("Category not found.", 404);

    const body = pick(raw, FIELDS);
    if (!String(body.name || "").trim()) return fail("Give the item a name.");
    if (category.type === "outfits") {
      if (!SLOTS.includes(body.slot)) return fail("Choose Tops, Bottoms or Others for this item.");
    } else {
      body.slot = null;
    }

    const item = await items.create({
      ...body,
      userId: user._id,
      packageId: category.packageId,
      categoryId: category._id,
    });
    return NextResponse.json(item, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
