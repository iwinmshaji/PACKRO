import mongoose from "mongoose";

const packageSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    number: { type: Number, required: true, min: 1 },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    description: { type: String, trim: true, maxlength: 300, default: "" },
    coverImage: { type: String, default: "" },
  },
  { timestamps: true }
);

packageSchema.index({ userId: 1, createdAt: -1 });
packageSchema.index({ userId: 1, number: 1 });

export default mongoose.models.packages || mongoose.model("packages", packageSchema);
