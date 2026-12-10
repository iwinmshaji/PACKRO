import mongoose from "mongoose";

const ids = { type: [{ type: mongoose.Schema.Types.ObjectId, ref: "items" }], default: [] };

const outfitSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    packageId: { type: mongoose.Schema.Types.ObjectId, ref: "packages", required: true },
    // Calendar day as YYYY-MM-DD so it never shifts with the viewer's timezone
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    topItemIds: ids,
    bottomItemIds: ids,
    otherItemIds: ids,
    notes: { type: String, trim: true, maxlength: 300, default: "" },
  },
  { timestamps: true }
);

outfitSchema.index({ packageId: 1, userId: 1, date: 1 });

export default mongoose.models.outfits || mongoose.model("outfits", outfitSchema);
