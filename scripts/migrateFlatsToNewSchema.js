// scripts/migrateFlatsToNewSchema.js
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });

// 1️⃣ Connect to MongoDB
async function connectDB() {
  if (mongoose.connection.readyState >= 1) return;

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: "realestate",
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("🚀 MongoDB connected");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    process.exit(1);
  }
}

// 2️⃣ Existing Flats model (old schema)
const oldFlatSchema = new mongoose.Schema({}, { strict: false });
const OldFlat =
  mongoose.models.OldFlat ||
  mongoose.model("OldFlat", oldFlatSchema, "flats");

// 3️⃣ New Flats model (without `status`)
const flatSchema = new mongoose.Schema(
  {
    buildingId: { type: String, required: true },
    blockId: { type: String, required: true },
    buildingName: { type: String, required: true },
    flatNo: { type: String, required: true },
    bhk: { type: String, required: true },
    area: { type: String },
    bedrooms: { type: Number },
    bathrooms: { type: Number },
    balcony: { type: Number },
    buyerInfo: {
      name: { type: String },
      city: { type: String },
    },
    images: { type: [String], default: [] },
    signatureFile: { type: String },
    signatureDate: { type: Date },
  },
  { timestamps: true }
);
const Flat =
  mongoose.models.Flat || mongoose.model("Flat", flatSchema, "flats");

// 4️⃣ Helpers
function formatBuildingId(buildingName = "") {
  return buildingName.replace(/\d+$/, "").trim().toLowerCase();
}
function formatBlockId(buildingName = "") {
  const firstLetter = buildingName.charAt(0).toUpperCase();
  const numMatch = buildingName.match(/(\d+)$/);
  const num = numMatch ? numMatch[1] : "";
  return `${firstLetter}${num}`;
}

// 5️⃣ Migration
async function migrateFlats() {
  await connectDB();

  const allFlats = await OldFlat.find({});
  console.log(`📦 Found ${allFlats.length} flats`);

  for (const flat of allFlats) {
    const buildingId = formatBuildingId(flat.buildingName || "");
    const blockId = formatBlockId(flat.buildingName || "");

    const newFlatData = {
      buildingId,
      blockId,
      buildingName: flat.buildingName || "",
      flatNo: flat.flatNo || "",
      bhk: flat.bhk || "",
      area: flat.area || "",
      bedrooms: flat.bedrooms !== undefined ? flat.bedrooms : null,
      bathrooms: flat.bathrooms !== undefined ? flat.bathrooms : null,
      balcony: flat.balcony !== undefined ? flat.balcony : null,
      buyerInfo: flat.buyerInfo || { name: "", city: "" },
      images: Array.isArray(flat.images) ? flat.images : [],
      signatureFile: flat.signatureFile || "",
      signatureDate: flat.signatureDate || null,
      createdAt: flat.createdAt || new Date(),
      updatedAt: flat.updatedAt || new Date(),
    };

    // 🔥 Exclude `status` since we moved it to Building schema
    await Flat.findByIdAndUpdate(flat._id, { $set: newFlatData }, { upsert: true });

    console.log(`✅ Migrated flat ${flat.flatNo} → Building: ${buildingId}, Block: ${blockId}`);
  }

  console.log("🎉 Migration completed!");
  mongoose.connection.close();
}

migrateFlats();
