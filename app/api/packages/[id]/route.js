import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getUser } from "@/lib/auth";
import { fail, handleError, isId, pick } from "@/lib/api";
import packages from "@/models/packageModel";
import categories from "@/models/categoryModel";
import items from "@/models/itemModel";
import outfits from "@/models/outfitModel";

export async function GET(req, { params }) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const { id } = await params;
    if (!isId(id)) return fail("Package not found.", 404);
    await connectDB();

    const pkg = await packages.findOne({ _id: id, userId: user._id }).lean();
    if (!pkg) return fail("Package not found.", 404);

    const [cats, counts, plannedOutfits, recentItems] = await Promise.all([
      categories.find({ packageId: id, userId: user._id }).sort({ createdAt: 1 }).lean(),
      items.aggregate([
        { $match: { packageId: pkg._id, userId: user._id } },
        { $group: { _id: "$categoryId", count: { $sum: 1 } } },
      ]),
      outfits.countDocuments({ packageId: id, userId: user._id }),
      items.find({ packageId: id, userId: user._id }).sort({ createdAt: -1 }).limit(10).select("name image categoryId").lean(),
    ]);

    const countOf = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
    const withCounts = cats.map((c) => ({ ...c, itemCount: countOf[String(c._id)] || 0 }));

    return NextResponse.json(
      {
        ...pkg,
        categories: withCounts,
        totalItems: withCounts.reduce((s, c) => s + c.itemCount, 0),
        plannedOutfits,
        recentItems,
      },
      { status: 200 }
    );
  } catch (err) {
    return handleError(err);
  }
}

export async function PUT(req, { params }) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const { id } = await params;
    if (!isId(id)) return fail("Package not found.", 404);
    await connectDB();

    const body = pick(await req.json().catch(() => ({})), ["name", "description", "coverImage"]);
    if (body.name !== undefined && !String(body.name).trim()) return fail("Give your package a name.");

    const updated = await packages.findOneAndUpdate({ _id: id, userId: user._id }, body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return fail("Package not found.", 404);
    return NextResponse.json(updated, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req, { params }) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const { id } = await params;
    if (!isId(id)) return fail("Package not found.", 404);
    await connectDB();

    const deleted = await packages.findOneAndDelete({ _id: id, userId: user._id });
    if (!deleted) return fail("Package not found.", 404);
    const scope = { packageId: id, userId: user._id };
    await Promise.all([categories.deleteMany(scope), items.deleteMany(scope), outfits.deleteMany(scope)]);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}
