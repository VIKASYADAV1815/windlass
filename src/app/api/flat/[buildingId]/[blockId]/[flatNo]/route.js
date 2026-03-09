// src/app/api/flat/[buildingId]/[blockId]/[flatNo]/route.js
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Flat from "@/models/Flat";
import Building from "@/models/Building";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});


// ✅ GET Flat info
export async function GET(req, context) {
  await connectDB();
  const { buildingId, blockId, flatNo } = await context.params;

  try {
    const flatDoc = await Flat.findOne({ buildingId, blockId, flatNo: flatNo.toString() });
    if (flatDoc) return NextResponse.json({ data: flatDoc });

    const building = await Building.findOne({ id: buildingId });
    if (!building) return NextResponse.json({ error: "Building not found" }, { status: 404 });

    const block = building.blocks.find((b) => b.id === blockId);
    if (!block) return NextResponse.json({ error: "Block not found" }, { status: 404 });

    const flat = block.flats.find((f) => f.flatNo.toString() === flatNo.toString());
    if (!flat) return NextResponse.json({ error: "Flat not found" }, { status: 404 });

    return NextResponse.json({ data: flat });
  } catch (err) {
    console.error("GET Flat Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ✅ POST → Book flat (mark sold)
export async function POST(req, context) {
  await connectDB();
  const { buildingId, blockId, flatNo } = await context.params;

  try {
    const { buyerName, buyerCity, signature } = await req.json();
    if (!buyerName || !buyerCity || !signature) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const uploadRes = await cloudinary.uploader.upload(signature, { folder: "signatures" });

    await Building.updateOne(
      { id: buildingId },
      {
        $set: {
          "blocks.$[block].flats.$[flat].status": "sold",
          "blocks.$[block].flats.$[flat].buyerInfo": { name: buyerName, city: buyerCity },
          "blocks.$[block].flats.$[flat].signatureFile": uploadRes.secure_url,
          "blocks.$[block].flats.$[flat].signatureDate": new Date(),
        },
      },
      { arrayFilters: [{ "block.id": blockId }, { "flat.flatNo": flatNo.toString() }] }
    );

    await Flat.updateOne(
      { buildingId, blockId, flatNo: flatNo.toString() },
      {
        $set: {
          status: "sold",
          buyerInfo: { name: buyerName, city: buyerCity },
          signatureFile: uploadRes.secure_url,
          signatureDate: new Date(),
        },
      }
    );

    return NextResponse.json({ success: true, message: "Flat booked successfully" });
  } catch (err) {
    console.error("POST Booking Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ✅ PUT → Update flat status
export async function PUT(req, context) {
  await connectDB();
  const { buildingId, blockId, flatNo } = await context.params;

  try {
    const { status, buyerInfo, signatureFile, signatureDate } = await req.json();

    const updatedFlat = await Flat.findOneAndUpdate(
      { buildingId, blockId, flatNo },
      { $set: { status, buyerInfo: buyerInfo || null, signatureFile: signatureFile || null, signatureDate: signatureDate || null } },
      { new: true }
    );
    if (!updatedFlat) {
      return NextResponse.json({ error: "Flat not found in Flat collection" }, { status: 404 });
    }

    await Building.updateOne(
      { id: buildingId },
      {
        $set: {
          "blocks.$[block].flats.$[flat].status": status,
          "blocks.$[block].flats.$[flat].buyerInfo": buyerInfo || null,
          "blocks.$[block].flats.$[flat].signatureFile": signatureFile || null,
          "blocks.$[block].flats.$[flat].signatureDate": signatureDate || null,
        },
      },
      { arrayFilters: [{ "block.id": blockId }, { "flat.flatNo": flatNo }] }
    );

    return NextResponse.json({ success: true, message: "Flat updated in both collections", updatedFlat }, { status: 200 });
  } catch (error) {
    console.error("PUT Flat Update Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ✅ PATCH → Upload images to a flat
export async function PATCH(req, context) {
  await connectDB();
  const { buildingId, blockId, flatNo } = await context.params;

  try {
    const { images } = await req.json();
    if (!images || !Array.isArray(images) || images.length === 0) {
      return NextResponse.json({ error: "No images provided" }, { status: 400 });
    }

    // Upload all images to Cloudinary
    const uploadedImages = [];
    for (const img of images) {
      const res = await cloudinary.uploader.upload(img, { folder: "flats" });
      uploadedImages.push(res.secure_url);
    }

    // Save in Flat collection
    const updatedFlat = await Flat.findOneAndUpdate(
      { buildingId, blockId, flatNo: flatNo.toString() },
      { $push: { images: { $each: uploadedImages } } },
      { new: true }
    );

    // Save in Building collection
    await Building.updateOne(
      { id: buildingId },
      { $push: { "blocks.$[block].flats.$[flat].images": { $each: uploadedImages } } },
      { arrayFilters: [{ "block.id": blockId }, { "flat.flatNo": flatNo.toString() }] }
    );

    return NextResponse.json({ success: true, message: "Images uploaded successfully", images: uploadedImages, updatedFlat });
  } catch (err) {
    console.error("PATCH Image Upload Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}


// Delete api 
export async function DELETE(req, context) {
  await connectDB();
  const { buildingId, blockId, flatNo } = context.params;

  try {
    const { imageUrl } = await req.json();
    if (!imageUrl) {
      return NextResponse.json({ error: "No image URL provided" }, { status: 400 });
    }

    // Extract public_id from Cloudinary URL
    const parts = imageUrl.split("/");
    const fileName = parts[parts.length - 1].split(".")[0]; // remove extension
    const publicId = `flats/${fileName}`; // folder name used in PATCH

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(publicId);

    // Remove from Flat collection
    const updatedFlat = await Flat.findOneAndUpdate(
      { buildingId, blockId, flatNo: flatNo.toString() },
      { $pull: { images: imageUrl } },
      { new: true }
    );

    // Remove from Building collection
    await Building.updateOne(
      { id: buildingId },
      { $pull: { "blocks.$[block].flats.$[flat].images": imageUrl } },
      { arrayFilters: [{ "block.id": blockId }, { "flat.flatNo": flatNo.toString() }] }
    );

    return NextResponse.json({ success: true, message: "Image deleted successfully", updatedFlat });
  } catch (err) {
    console.error("DELETE Image Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}