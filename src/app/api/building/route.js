import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Building from "@/models/Building";

// ✅ Get all buildings
export async function GET() {
  try {
    await connectDB();

    const buildings = await Building.find({}).lean();

    return NextResponse.json({
      success: true,
      count: buildings.length,
      data: buildings,
    });
  } catch (error) {
    console.error("❌ Error fetching buildings:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch buildings" },
      { status: 500 }
    );
  }
}
// ✅ Update flat status inside Building collection
export async function PUT(req) {
  try {
    await connectDB();
    const { buildingId, blockId, flatNo, status } = await req.json();

    // find the building
    const building = await Building.findOne({ _id: buildingId });
    if (!building) {
      return NextResponse.json({ success: false, error: "Building not found" }, { status: 404 });
    }

    // find the block
    const block = building.blocks.find((b) => b._id.toString() === blockId);
    if (!block) {
      return NextResponse.json({ success: false, error: "Block not found" }, { status: 404 });
    }

    // find the flat
    const flat = block.flats.find((f) => f.number === flatNo);
    if (!flat) {
      return NextResponse.json({ success: false, error: "Flat not found" }, { status: 404 });
    }

    // update flat status
    flat.status = status;
    await building.save();

    return NextResponse.json({ success: true, message: "Flat updated" });
  } catch (error) {
    console.error("❌ Error updating flat:", error);
    return NextResponse.json({ success: false, error: "Failed to update flat" }, { status: 500 });
  }
}

