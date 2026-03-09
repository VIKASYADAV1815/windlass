import mongoose from "mongoose";

const FlatSchema = new mongoose.Schema(
  {
    // 🔗 Relations
    buildingId: { type: String, required: true },
    blockId: { type: String, required: true },
    buildingName: { type: String, required: true },

    // 🏠 Flat Details
    flatNo: { type: String, required: true },
    bhk: { type: String, required: true },
    area: { type: String },
    bedrooms: { type: Number },
    bathrooms: { type: Number },
    balcony: { type: Number },

    // 💰 Sales Info
    status: {
      type: String,
      enum: ["available", "sold"],
      default: "available",
    },

    // 🧾 Buyer Info
    buyerInfo: {
      name: { type: String },
      city: { type: String },
    },

    // 📸 Media
    images: { type: [String], default: [] },

    // ✍️ Digital Signature
    signatureFile: { type: String },
    signatureDate: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.models.Flat || mongoose.model("Flat", FlatSchema);
