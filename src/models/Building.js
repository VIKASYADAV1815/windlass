import mongoose from "mongoose";

// 🏠 Flat
const FlatSchema = new mongoose.Schema({
  flatNo: { type: String, required: true }, 
  status: { 
    type: String, 
    enum: ["available", "sold"], 
    required: true 
  },
  bhk: { type: String, required: true }, 
}, { _id: false });

// 🏢 Block inside a building
const BlockSchema = new mongoose.Schema({
  id: { type: String, required: true },   // e.g. "Ganga1"
  name: { type: String, required: true }, // e.g. "Ganga 1"
  flats: { type: [FlatSchema], default: [] },
}, { _id: false });

// 🏬 Building schema
const BuildingSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // e.g. "ganga"
  name: { type: String, required: true },             // e.g. "Ganga Towers"
  blocks: { type: [BlockSchema], default: [] },
}, { timestamps: true });

export default mongoose.models.Building ||
mongoose.model("Building", BuildingSchema);
