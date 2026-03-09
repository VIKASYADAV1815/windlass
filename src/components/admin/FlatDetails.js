"use client";
import { useEffect, useState } from "react";
import {
  Clock,
  CheckCircle,
  Edit,
  UploadCloud,
  Eye,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";

export default function FlatDetails() {
  const [flats, setFlats] = useState([]);
  const [filteredFlats, setFilteredFlats] = useState([]);
  const [selectedFlat, setSelectedFlat] = useState(null);
  const [filterBHK, setFilterBHK] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [newImages, setNewImages] = useState([]);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    async function fetchFlats() {
      try {
        const res = await fetch("/api/flat/all");
        const data = await res.json();
        setFlats(data.data || []);
        setFilteredFlats(data.data || []);
      } catch (err) {
        toast.error("Failed to fetch flats");
        console.error("Error fetching flats:", err);
      }
    }
    fetchFlats();
  }, []);

  // Filter logic
  useEffect(() => {
    let filtered = [...flats];
    if (filterBHK) filtered = filtered.filter((f) => f.bhk === filterBHK);
    if (filterStatus)
      filtered = filtered.filter((f) => f.status === filterStatus);
    setFilteredFlats(filtered);
  }, [filterBHK, filterStatus, flats]);

 // Upload new images
const handleImageUpload = async () => {
  if (!newImages.length) {
    toast.error("Please select at least one image");
    return;
  }

  try {
    toast.loading("Uploading images...");

    // Convert files to Base64 for backend PATCH API
    const convertToBase64 = (file) =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = (err) => reject(err);
      });

    const base64Images = await Promise.all(
      Array.from(newImages).map((file) => convertToBase64(file))
    );

    // Call PATCH API
    const res = await fetch(
      `/api/flat/${selectedFlat.buildingId}/${selectedFlat.blockId}/${selectedFlat.flatNo}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images: base64Images }),
      }
    );

    const data = await res.json();
    if (data.success) {
      setSelectedFlat(data.updatedFlat);
      setFlats((prev) =>
        prev.map((f) =>
          f.flatNo === data.updatedFlat.flatNo &&
          f.blockId === data.updatedFlat.blockId
            ? data.updatedFlat
            : f
        )
      );
      setNewImages([]);
      setEditing(false);
      toast.dismiss();
      toast.success("Images uploaded successfully!");
    } else {
      throw new Error(data.error || "Upload failed");
    }
  } catch (err) {
    toast.dismiss();
    toast.error("Image upload failed");
    console.error(err);
  }
};

// Delete image
const handleDeleteImage = async (imgUrl) => {
  try {
    toast.loading("Deleting image...");

    const res = await fetch(
      `/api/flat/${selectedFlat.buildingId}/${selectedFlat.blockId}/${selectedFlat.flatNo}`,
      {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: imgUrl }),
      }
    );

    const data = await res.json();
    if (data.success) {
      setSelectedFlat(data.updatedFlat);
      setFlats((prev) =>
        prev.map((f) =>
          f.flatNo === data.updatedFlat.flatNo &&
          f.blockId === data.updatedFlat.blockId
            ? data.updatedFlat
            : f
        )
      );
      toast.dismiss();
      toast.success("Image deleted successfully!");
    } else {
      throw new Error(data.error || "Delete failed");
    }
  } catch (err) {
    toast.dismiss();
    toast.error("Failed to delete image");
    console.error(err);
  }
};
  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        🏠 Flat Management
      </h2>

      {/* Filters */}
      <div className="bg-white shadow-sm p-4 rounded-xl flex flex-wrap gap-4 mb-6">
        <select
          className="border p-2 rounded-md"
          value={filterBHK}
          onChange={(e) => setFilterBHK(e.target.value)}
        >
          <option value="">All BHK</option>
          <option value="1BHK">1 BHK</option>
          <option value="2BHK">2 BHK</option>
          <option value="3BHK">3 BHK</option>
        </select>

        <select
          className="border p-2 rounded-md"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="available">Available</option>
          <option value="sold">Sold</option>
        </select>
      </div>

      {/* Flat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFlats.map((flat) => (
          <div
            key={`${flat.buildingId}-${flat.blockId}-${flat.flatNo}`}
            className="bg-white shadow-md rounded-xl overflow-hidden hover:shadow-xl transition-shadow flex flex-col"
          >
            {/* Cover Image */}
            <div className="h-40 bg-gray-200">
              {flat.images?.length > 0 ? (
                <img
                  src={flat.images[0]}
                  alt={`Flat ${flat.flatNo}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="h-full flex items-center justify-center text-gray-500">
                  No Image
                </div>
              )}
            </div>

            {/* Card Body */}
            <div className="p-4 flex flex-col flex-grow">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{flat.buildingName}</h3>
                  <p className="text-gray-500">
                    Flat No: {flat.flatNo} <br />
                    {flat.bhk}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                    flat.status === "available"
                      ? "bg-green-500 text-white"
                      : "bg-red-500 text-white"
                  }`}
                >
                  {flat.status === "available" ? (
                    <Clock className="w-3 h-3 mr-1" />
                  ) : (
                    <CheckCircle className="w-3 h-3 mr-1" />
                  )}
                  {flat.status}
                </span>
              </div>
              <button
                onClick={() => setSelectedFlat(flat)}
                className="mt-auto bg-blue-500 hover:bg-blue-600 text-white py-2 px-3 rounded-2xl flex items-center gap-2 justify-center transition"
              >
                <Eye className="w-4 h-4" /> View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredFlats.length === 0 && (
        <p className="col-span-full text-center text-gray-500 mt-6">
          No flats available.
        </p>
      )}

      {/* Flat View Modal */}
      {selectedFlat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-3xl relative overflow-y-auto max-h-[90vh] shadow-lg">
            <button
              onClick={() => {
                setSelectedFlat(null);
                setEditing(false);
              }}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 font-bold"
            >
              ✕
            </button>

            {/* Header */}
            <div className="mb-4">
              <h3 className="font-bold text-2xl mb-1">
                {selectedFlat.buildingName}
              </h3>
              <p className="text-gray-600">
                Flat No: {selectedFlat.flatNo} • BHK: {selectedFlat.bhk} •
                Status: {selectedFlat.status}
              </p>
            </div>

            {/* Image Gallery */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
              {selectedFlat.images?.length > 0 ? (
                selectedFlat.images.map((img, idx) => (
                  <div key={idx} className="relative group">
                    <img
                      src={img}
                      alt={`Flat ${selectedFlat.flatNo}`}
                      className="w-full h-32 object-cover rounded-lg border"
                    />
                    {editing && (
                      <button
                        onClick={() => handleDeleteImage(img)}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No images uploaded yet.</p>
              )}
            </div>

            {/* Edit Section */}
            <div className="border-t pt-4 mt-4">
              {editing ? (
                <div className="flex flex-col gap-3">
                  <input
                    type="file"
                    multiple
                    onChange={(e) => setNewImages(e.target.files)}
                    className="border rounded-md p-2"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleImageUpload}
                      className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md flex items-center gap-2 transition"
                    >
                      <UploadCloud className="w-4 h-4" /> Upload Images
                    </button>
                    <button
                      onClick={() => setEditing(false)}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 px-4 rounded-md transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setEditing(true)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 px-4 rounded-md flex items-center gap-2 transition"
                >
                  <Edit className="w-4 h-4" /> Edit Images
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
