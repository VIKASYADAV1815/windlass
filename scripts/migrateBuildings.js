// scripts/migrateBuildings.js
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });

/** 1️⃣ Connect MongoDB */
async function connectDB() {
  if (mongoose.connection.readyState >= 1) return;

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: "realestate",
    });
    console.log("🚀 MongoDB connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    process.exit(1);
  }
}

/** 2️⃣ Old Schema */
const oldFlatSchema = new mongoose.Schema(
  {
    flatNo: String,
    status: { type: String, enum: ["available", "sold"] },
    bhk: String,
  },
  { _id: false }
);

const oldBlockSchema = new mongoose.Schema(
  {
    id: String,
    name: String,
    flats: [oldFlatSchema],
  },
  { _id: false }
);

const oldBuildingSchema = new mongoose.Schema({
  id: String, // e.g., "ganga1"
  name: String, // e.g., "Ganga 1"
  blocks: [oldBlockSchema],
});

const OldBuilding =
  mongoose.models.OldBuilding ||
  mongoose.model("OldBuilding", oldBuildingSchema, "buildings");

/** 3️⃣ New Schema */
const flatSchema = new mongoose.Schema(
  {
    flatNo: String,
    status: { type: String, enum: ["available", "sold"] },
    bhk: String,
  },
  { _id: false }
);

const blockSchema = new mongoose.Schema(
  {
    id: String, // e.g., "G1", "A2"
    name: String,
    flats: [flatSchema],
  },
  { _id: false }
);

const buildingSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true }, // e.g., "ganga"
    name: String, // e.g., "Ganga"
    blocks: [blockSchema],
  },
  { timestamps: true }
);

const NewBuilding =
  mongoose.models.NewBuilding ||
  mongoose.model("NewBuilding", buildingSchema, "grouped_buildings");

/** 4️⃣ Helper: format block IDs like G1, A2, K3 */
function formatBlockId(parentName, blockName) {
  const firstLetter = parentName.charAt(0).toUpperCase(); // Ganga → G
  const numMatch = blockName.match(/(\d+)$/); // get trailing number
  const num = numMatch ? numMatch[1] : "";
  return `${firstLetter}${num}`;
}

/** 5️⃣ Migration Logic */
async function migrate() {
  await connectDB();

  const oldDocs = await OldBuilding.find();
  console.log(`📦 Found ${oldDocs.length} old building docs`);

  const grouped = {};

  for (const doc of oldDocs) {
    const match =
      doc.name.match(/^([A-Za-z]+)[\s-]?(\d+)$/) ||
      doc.id.match(/^([A-Za-z]+)(\d+)$/);

    if (!match) {
      console.warn(`⚠️ Skipping unmatched doc: id=${doc.id}, name=${doc.name}`);
      continue;
    }

    const parentName = match[1]; // e.g., "GANGA", "ALAKNANDA"
    const parentId = parentName.toLowerCase();

    if (!grouped[parentId]) {
      grouped[parentId] = {
        id: parentId,
        name: parentName,
        blocks: [],
      };
    }

    const blockId = formatBlockId(parentName, doc.name);

    console.log(`🔗 Grouping block "${doc.name}" → "${blockId}" under "${parentName}"`);

    grouped[parentId].blocks.push({
      id: blockId,
      name: blockId,
      flats: doc.blocks[0]?.flats || [],
    });
  }

  const groupedBuildings = Object.values(grouped);

  await NewBuilding.deleteMany({});
  await NewBuilding.insertMany(groupedBuildings);

  console.log(`✅ Migrated into ${groupedBuildings.length} grouped buildings`);
  mongoose.connection.close();
}

/** 6️⃣ Run Migration */
migrate();
