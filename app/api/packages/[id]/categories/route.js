import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getUser } from "@/lib/auth";
import { fail, handleError, isId } from "@/lib/api";
import packages from "@/models/packageModel";
import categories from "@/models/categoryModel";

// Add a custom category to a package
export async function POST(req, { params }) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const { id } = await params;
    if (!isId(id)) return fail("Package not found.", 404);
    await connectDB();

    const pkg = await packages.exists({ _id: id, userId: user._id });
    if (!pkg) return fail("Package not found.", 404);

    const { name } = await req.json().catch(() => ({}));
    const clean = String(name || "").trim();
    if (!clean) return fail("Give the category a name.");

    const taken = await categories.exists({
      packageId: id,
      userId: user._id,
      name: { $regex: `^${clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    });
    if (taken) return fail("This package already has a category with that name.");

    const category = await categories.create({ packageId: id, userId: user._id, name: clean, type: "custom" });
    return NextResponse.json(category, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
