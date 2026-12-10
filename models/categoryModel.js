import mongoose from "mongoose";

export const CATEGORY_TYPES = ["outfits", "skincare", "other", "custom"];

const categorySchema = new mongoose.Schema(
  {
    packageId: { type: mongoose.Schema.Types.ObjectId, ref: "packages", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    name: { type: String, required: true, trim: true, maxlength: 40 },
    type: { type: String, enum: CATEGORY_TYPES, required: true },
  },
  { timestamps: true }
);

categorySchema.index({ packageId: 1, userId: 1, createdAt: 1 });

export default mongoose.models.categories || mongoose.model("categories", categorySchema);
