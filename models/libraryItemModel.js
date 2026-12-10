import mongoose from "mongoose";

import { LIBRARY_KINDS } from "@/lib/kinds";

// A user's global item library, kept outside packages and copied into them

const libraryItemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    kind: { type: String, enum: LIBRARY_KINDS, required: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    image: { type: String, default: "" },
    description: { type: String, trim: true, maxlength: 300, default: "" },
    notes: { type: String, trim: true, maxlength: 500, default: "" },
  },
  { timestamps: true }
);

libraryItemSchema.index({ userId: 1, kind: 1, createdAt: -1 });

export default mongoose.models.libraryitems || mongoose.model("libraryitems", libraryItemSchema);
