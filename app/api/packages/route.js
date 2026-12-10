import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getUser } from "@/lib/auth";
import { fail, handleError, pick } from "@/lib/api";
import packages from "@/models/packageModel";
import categories from "@/models/categoryModel";
import items from "@/models/itemModel";
import outfits from "@/models/outfitModel";

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function GET(req) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    await connectDB();

    const q = (req.nextUrl.searchParams.get("q") || "").trim();
    const filter = { userId: user._id };
    if (q) filter.name = { $regex: escape(q), $options: "i" };

    const list = await packages.find(filter).sort({ number: 1 }).lean();
    const ids = list.map((p) => p._id);

    const [cats, itemCounts, outfitCounts] = await Promise.all([
      categories.find({ packageId: { $in: ids }, userId: user._id }).select("_id type packageId").lean(),
      items.aggregate([
        { $match: { packageId: { $in: ids }, userId: user._id } },
        { $group: { _id: "$categoryId", count: { $sum: 1 } } },
      ]),
      outfits.aggregate([
        { $match: { packageId: { $in: ids }, userId: user._id } },
        { $group: { _id: "$packageId", count: { $sum: 1 } } },
      ]),
    ]);

    const typeOf = Object.fromEntries(cats.map((c) => [String(c._id), c.type]));
    const pkgOf = Object.fromEntries(cats.map((c) => [String(c._id), String(c.packageId)]));
    const catsByPkg = {};
    for (const row of itemCounts) {
      const pid = pkgOf[String(row._id)];
      if (!pid) continue;
      const t = typeOf[String(row._id)] === "custom" ? "other" : typeOf[String(row._id)];
      catsByPkg[pid] ||= { outfits: 0, skincare: 0, other: 0 };
      catsByPkg[pid][t] += row.count;
    }
    const outfitsByPkg = Object.fromEntries(outfitCounts.map((r) => [String(r._id), r.count]));

    const result = list.map((p) => {
      const counts = catsByPkg[String(p._id)] || { outfits: 0, skincare: 0, other: 0 };
      return {
        ...p,
        counts,
        totalItems: counts.outfits + counts.skincare + counts.other,
        plannedOutfits: outfitsByPkg[String(p._id)] || 0,
      };
    });
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    await connectDB();

    const body = pick(await req.json().catch(() => ({})), ["name", "description", "coverImage"]);
    if (!body.name?.trim()) return fail("Give your package a name.");

    const last = await packages.findOne({ userId: user._id }).sort({ number: -1 }).select("number").lean();
    const pkg = await packages.create({ ...body, userId: user._id, number: (last?.number || 0) + 1 });

    // Every package starts with the three main workspaces
    await categories.insertMany([
      { packageId: pkg._id, userId: user._id, name: "Outfits", type: "outfits" },
      { packageId: pkg._id, userId: user._id, name: "Skincare", type: "skincare" },
      { packageId: pkg._id, userId: user._id, name: "Other", type: "other" },
    ]);
    return NextResponse.json(pkg, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
