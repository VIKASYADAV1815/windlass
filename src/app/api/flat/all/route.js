import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Flat from "@/models/Flat";

export async function GET() {
  await connectDB();

  try {
    // Fetch all flats from the collection (lean for performance)
    const flats = await Flat.find().sort({ createdAt: 1 }).lean();

    return NextResponse.json({ data: flats });
  } catch (err) {
    console.error("GET All Flats Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
