import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });

async function renameCollection() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: "realestate" });
    console.log("🚀 Connected to MongoDB");

    const db = mongoose.connection.db;
    await db.collection("grouped_buildings").rename("buildings");

    console.log("✅ Collection renamed successfully!");
    mongoose.connection.close();
  } catch (error) {
    console.error("❌ Error renaming collection:", error);
  }
}

renameCollection();
