import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getUser } from "@/lib/auth";
import { fail, handleError, isId } from "@/lib/api";
import { cleanOutfit, POPULATE } from "@/lib/outfits";
import packages from "@/models/packageModel";
import outfits from "@/models/outfitModel";
import "@/models/itemModel";

export async function GET(req) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const packageId = req.nextUrl.searchParams.get("packageId");
    if (!isId(packageId)) return fail("Package not found.", 404);
    await connectDB();

    const list = await outfits
      .find({ packageId, userId: user._id })
      .sort({ date: 1, createdAt: 1 })
      .populate(POPULATE)
      .lean();
    return NextResponse.json(list, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const body = await req.json().catch(() => ({}));
    if (!isId(body.packageId)) return fail("Package not found.", 404);
    await connectDB();

    if (!(await packages.exists({ _id: body.packageId, userId: user._id }))) return fail("Package not found.", 404);
    const { error, data } = await cleanOutfit(body, user._id, body.packageId);
    if (error) return fail(error);

    const outfit = await outfits.create({ ...data, userId: user._id, packageId: body.packageId });
    await outfit.populate(POPULATE);
    return NextResponse.json(outfit, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
