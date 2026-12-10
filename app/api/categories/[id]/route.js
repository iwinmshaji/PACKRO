import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getUser } from "@/lib/auth";
import { fail, handleError, isId } from "@/lib/api";
import categories from "@/models/categoryModel";
import packages from "@/models/packageModel";
import items from "@/models/itemModel";

export async function GET(req, { params }) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const { id } = await params;
    if (!isId(id)) return fail("Category not found.", 404);
    await connectDB();

    const category = await categories.findOne({ _id: id, userId: user._id }).lean();
    if (!category) return fail("Category not found.", 404);
    const pkg = await packages.findOne({ _id: category.packageId, userId: user._id }).select("name number").lean();
    return NextResponse.json({ ...category, package: pkg }, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}

// Rename a custom category
export async function PUT(req, { params }) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const { id } = await params;
    if (!isId(id)) return fail("Category not found.", 404);
    await connectDB();

    const { name } = await req.json().catch(() => ({}));
    if (!String(name || "").trim()) return fail("Give the category a name.");
    const updated = await categories.findOneAndUpdate(
      { _id: id, userId: user._id, type: "custom" },
      { name },
      { new: true, runValidators: true }
    );
    if (!updated) return fail("Only custom categories can be renamed.", 404);
    return NextResponse.json(updated, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}

// Delete a custom category and its items (the three main ones stay)
export async function DELETE(req, { params }) {
  try {
    const user = await getUser();
    if (!user) return fail("Please log in again.", 401);
    const { id } = await params;
    if (!isId(id)) return fail("Category not found.", 404);
    await connectDB();

    const deleted = await categories.findOneAndDelete({ _id: id, userId: user._id, type: "custom" });
    if (!deleted) return fail("Only custom categories can be deleted.", 404);
    await items.deleteMany({ categoryId: id, userId: user._id });
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    return handleError(err);
  }
}
