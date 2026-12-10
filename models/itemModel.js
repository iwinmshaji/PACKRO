import mongoose from "mongoose";

// Only used for items in the Outfits category: which wardrobe column they live in
export const SLOTS = ["top", "bottom", "other"];

const itemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    packageId: { type: mongoose.Schema.Types.ObjectId, ref: "packages", required: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "categories", required: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    image: { type: String, default: "" },
    description: { type: String, trim: true, maxlength: 300, default: "" },
    notes: { type: String, trim: true, maxlength: 500, default: "" },
    quantity: { type: Number, default: 1, min: 1, max: 999 },
    slot: { type: String, enum: [...SLOTS, null], default: null },
    // Set when the item was copied in from the library
    libraryItemId: { type: mongoose.Schema.Types.ObjectId, ref: "libraryitems", default: null },
  },
  { timestamps: true }
);

itemSchema.index({ categoryId: 1, userId: 1, createdAt: -1 });
itemSchema.index({ packageId: 1, userId: 1 });

export default mongoose.models.items || mongoose.model("items", itemSchema);
