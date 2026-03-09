"use client";
import { useState, useEffect } from "react";
import { Clock, CheckCircle, Search, Edit2, X } from "lucide-react";

export default function FlatsTable() {
  const [flats, setFlats] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [tempStatus, setTempStatus] = useState({}); // store status per flat

  
  useEffect(() => {
    const fetchFlats = async () => {
      try {
        const res = await fetch("/api/building");
        const result = await res.json();

        if (result.success) {
          const allFlats = [];
          result.data.forEach((building) => {
            building.blocks.forEach((block) => {
              block.flats.forEach((flat, index) => {
                const blockNumber = block.name.replace(/\D/g, "");
                const buildingDisplay = `${building.name} ${blockNumber}`;

                // ✅ Generate a unique ID for each flat
                const uniqueId =
                  flat._id ||
                  `${building.name}-${block.name}-${
                    flat.number ?? flat.flatNo ?? index
                  }`;

                allFlats.push({
                  id: uniqueId,
                  building: building.name.toLowerCase(), // API: building name
                  block: block.name, // API: block name
                  flatNoActual: flat.number ?? flat.flatNo ?? index, // API: actual number
                  buildingDisplay, // display with formatted name
                  flatNo: flat.number
                    ? String(flat.number).padStart(3, "0")
                    : flat.flatNo
                    ? String(flat.flatNo).padStart(3, "0")
                    : "-",
                  status: flat.status,
                });
              });
            });
          });
          setFlats(allFlats);
        }
      } catch (err) {
        console.error("❌ Error fetching flats:", err);
      }
    };
    fetchFlats();
  }, []);

  const startEditing = (flat) => {
    setEditingId(flat.id);
    setTempStatus((prev) => ({ ...prev, [flat.id]: flat.status }));
  };

  const saveStatus = async (flat) => {
    console.log("Saving status for flat:", flat);
    try {
      const res = await fetch(
        `/api/flat/${flat.building}/${flat.block}/${flat.flatNoActual}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: tempStatus[flat.id] }),
        }
      );

      const result = await res.json();
      if (result.success) {
        setFlats((prev) =>
          prev.map((f) =>
            f.id === flat.id ? { ...f, status: tempStatus[flat.id] } : f
          )
        );
      }
    } catch (err) {
      console.error("❌ Error updating flat status:", err);
    }
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const filteredFlats = flats.filter((flat) =>
    (flat.flatNo || "").toString().toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 mt-6 bg-white rounded-xl shadow-md text-sm">
      <h2 className="text-xl font-bold text-gray-800 mb-3">🏠 Flats List</h2>

      {/* 🔍 Search */}
      <div className="flex flex-col sm:flex-row gap-3 mb-3">
        <div className="relative w-full sm:w-1/2">
          <input
            type="text"
            placeholder="Search by Flat No"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full p-2 pl-8 rounded border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-400 text-sm"
          />
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>
      </div>

      {/* 🏢 Flats Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 font-semibold text-gray-700">Building</th>
              <th className="p-2 font-semibold text-gray-700">Flat No</th>
              <th className="p-2 font-semibold text-gray-700">Status</th>
              <th className="p-2 font-semibold text-gray-700">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredFlats.map((flat) => (
              <tr key={flat.id} className="border-b border-gray-200">
                <td className="p-2 font-medium">{flat.buildingDisplay}</td>
                <td className="p-2 font-medium">{flat.flatNo}</td>
                <td className="p-2">
                  {editingId === flat.id ? (
                    <select
                      value={tempStatus[flat.id] || flat.status}
                      onChange={(e) =>
                        setTempStatus((prev) => ({
                          ...prev,
                          [flat.id]: e.target.value,
                        }))
                      }
                      className="px-2 py-1 rounded border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-400 text-sm"
                    >
                      <option value="available">Available</option>
                      <option value="sold">Sold</option>
                    </select>
                  ) : (
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-white text-xs font-semibold ${
                        flat.status.toLowerCase() === "available"
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                    >
                      {flat.status.toLowerCase() === "available" ? (
                        <CheckCircle className="w-3 h-3 mr-1" />
                      ) : (
                        <Clock className="w-3 h-3 mr-1" />
                      )}
                      {flat.status}
                    </span>
                  )}
                </td>
                <td className="p-2 flex items-center gap-2">
                  {editingId === flat.id ? (
                    <>
                      <button
                        onClick={() => saveStatus(flat)}
                        className="px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-xs"
                      >
                        Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="px-2 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition-colors text-xs flex items-center gap-1"
                      >
                        <X className="w-3 h-3" /> Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => startEditing(flat)}
                      className="p-1 bg-blue-400 text-white rounded hover:bg-blue-500 transition-colors"
                      title="Edit Status"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredFlats.length === 0 && (
          <p className="mt-3 text-gray-500 text-center text-sm">
            No flats found.
          </p>
        )}
      </div>
    </div>
  );
}
