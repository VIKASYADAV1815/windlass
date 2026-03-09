import mongoose from "mongoose";
import XLSX from "xlsx";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });

// 1️⃣ MongoDB connection
async function connectDB() {
  if (mongoose.connection.readyState >= 1) {
    console.log("✅ MongoDB already connected");
    return;
  }

  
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

// 2️⃣ Define Schemas
const flatSchema = new mongoose.Schema(
  {
    flatNo: { type: String, required: true },
    status: { type: String, enum: ["available", "sold"], required: true },
    bhk: { type: String, required: true },
  },
  { _id: false }
);

const blockSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  totalFloors: { type: Number, required: true },
  flats: [flatSchema],
});

const buildingSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  type: { type: String, default: "residential" },
  blocks: [blockSchema],
});

const Building =
  mongoose.models.Building || mongoose.model("Building", buildingSchema);
const Flat = mongoose.models.Flat || mongoose.model("Flat", flatSchema);

// 3️⃣ Read Excel
function readExcel(filePath) {
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  return XLSX.utils.sheet_to_json(sheet);
}

// 4️⃣ Transform Excel → DB
function transformData(excelData) {
  const buildingsMap = {};

  excelData.forEach((row) => {
    const project = row["Sub Project"]?.trim();
    const block = row["Sub Project"]?.trim(); // Assuming block info comes from "Sub Project"
    const unitNo = row["Unit No"];
    const bhk = row["Flat Type"];
    const area = row["Saleable Area Sq Ft."];
    const status =
      row["Status"]?.toLowerCase() === "sold" ? "sold" : "available";

    if (!project || !unitNo) return;

    const buildingId = project.toLowerCase().replace(/\s+/g, "");
    const blockId = block;

    // Add to building and block map if not already present
    if (!buildingsMap[buildingId]) {
      buildingsMap[buildingId] = {
        id: buildingId,
        name: project,
        type: "residential",
        blocks: [],
      };
    }

    if (!buildingsMap[buildingId].blocks.find((b) => b.id === blockId)) {
      buildingsMap[buildingId].blocks.push({
        id: blockId,
        name: block,
        totalFloors: 10, // Default value, modify if needed
        flats: [],
      });
    }

    // Add flats to their respective blocks
    const blockData = buildingsMap[buildingId].blocks.find(
      (b) => b.id === blockId
    );

    blockData.flats.push({
      flatNo: String(unitNo),
      status,
      bhk,
    });
  });

  // Format and return buildings
  return { buildings: Object.values(buildingsMap) };
}

// 5️⃣ Import Data
async function importData() {
  await connectDB();

  const excelData = readExcel("./windlass.xlsx");

  console.log("🟢 Excel headers:", Object.keys(excelData[0]));
  console.log("🟢 Sample row:", excelData[0]);

  const { buildings } = transformData(excelData);

  await Building.deleteMany({});
  await Building.insertMany(buildings);

  console.log(`✅ Inserted Buildings: ${buildings.length}`);
  console.log("🎉 Data Imported Successfully");

  mongoose.connection.close();
}

importData();
