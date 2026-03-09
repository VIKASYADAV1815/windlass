// scripts/updateFlatsFromDB.js
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });

// 1️⃣ Connect to MongoDB
async function connectDB() {
  if (mongoose.connection.readyState >= 1) return;

  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: "realestate" });
    console.log("🚀 MongoDB connected");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    process.exit(1);
  }
}

// 2️⃣ Mongoose model (matches your existing flats collection)
const flatSchema = new mongoose.Schema({}, { strict: false }); // keep all fields
const Flat = mongoose.models.Flat || mongoose.model("Flat", flatSchema, "flats");

// 3️⃣ Helpers to format buildingId and blockId
function formatBuildingId(buildingName = "") {
  // "Alaknanda 1" -> "alaknanda"
  return buildingName.replace(/\d+$/, "").trim().toLowerCase();
}

function formatBlockId(buildingName = "") {
  // "Alaknanda 1" -> "A1", "Ganga 2" -> "G2"
  const firstLetter = buildingName.charAt(0).toUpperCase();
  const numMatch = buildingName.match(/(\d+)$/);
  const num = numMatch ? numMatch[1] : "";
  return `${firstLetter}${num}`;
}

// 4️⃣ Update logic
async function updateFlatsFromDB() {
  await connectDB();

  const allFlats = await Flat.find({});
  console.log(`📦 Found ${allFlats.length} flats in database`);

  for (const flat of allFlats) {
    const buildingId = formatBuildingId(flat.buildingName || "");
    const blockId = formatBlockId(flat.buildingName || "");

    const updateFields = {
      buildingId,
      blockId,
      buildingName: flat.buildingName,
      flatNo: flat.flatNo,
      bhk: flat.bhk,
      area: flat.area,
      bedrooms: flat.bedrooms || null,
      bathrooms: flat.bathrooms || null,
      balcony: flat.balcony || null,
      facing: flat.facing || null,
      status: flat.status,
      images: null, 

    };

    await Flat.findByIdAndUpdate(flat._id, { $set: updateFields });

    console.log(`✅ Updated flat ${flat.flatNo} → Building: ${buildingId}, Block: ${blockId}`);
  }

  console.log("🎉 All flats updated!");
  mongoose.connection.close();
}

updateFlatsFromDB();
