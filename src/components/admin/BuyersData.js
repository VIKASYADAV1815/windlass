"use client";
import { useEffect, useState } from "react";

export default function BuyersData() {
  const [buyers, setBuyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchBuyers = async () => {
      try {
        const res = await fetch("/api/flat/all"); // 👈 make sure this matches your folder name
        const json = await res.json();

        // only flats with buyer info
        const withBuyers = (json.data || []).filter(
          (flat) => flat.buyerInfo?.name && flat.buyerInfo?.city
        );

        setBuyers(withBuyers);
      } catch (err) {
        console.error("Error fetching buyers:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBuyers();
  }, []);

  const filteredBuyers = buyers.filter((flat) => {
    const term = searchTerm.toLowerCase();
    return (
      flat.buyerInfo?.name?.toLowerCase().includes(term) ||
      flat.buyerInfo?.city?.toLowerCase().includes(term) ||
      flat.flatNo?.toLowerCase().includes(term) ||
      flat.buildingName?.toLowerCase().includes(term) ||
      flat.blockId?.toLowerCase().includes(term)
    );
  });

  if (loading) {
    return <p className="p-6 text-gray-500">Loading buyers...</p>;
  }

  return (
    <div className="p-6 bg-white rounded-xl shadow-md">
      <h2 className="text-xl font-bold text-gray-800 mb-4">🧑‍💼 Buyers Data</h2>

      {/* 🔍 Search Input */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by name, city, flat, building..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full md:w-1/3 border p-2 rounded-md"
        />
      </div>

      <div className="overflow-x-auto">
        {filteredBuyers.length === 0 ? (
          <p className="mt-3 text-gray-500 text-center text-sm">
            No buyers found.
          </p>
        ) : (
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 font-semibold text-gray-700">Name</th>
                <th className="p-2 font-semibold text-gray-700">City</th>
                <th className="p-2 font-semibold text-gray-700">Flat No</th>
                <th className="p-2 font-semibold text-gray-700">Building</th>
                <th className="p-2 font-semibold text-gray-700">Signature</th>
              </tr>
            </thead>
            <tbody>
              {filteredBuyers.map((flat) => (
                <tr
                  key={flat._id}
                  className="border-b border-gray-200 hover:bg-gray-50"
                >
                  <td className="p-2 font-medium">{flat.buyerInfo?.name}</td>
                  <td className="p-2">{flat.buyerInfo?.city}</td>
                  <td className="p-2">{flat.flatNo}</td>
                  <td className="p-2">{flat.buildingName}</td>
                  <td className="p-2">
                    {flat.signatureFile ? (
                      <img
                        src={flat.signatureFile}
                        alt={`${flat.buyerInfo?.name} signature`}
                        className="w-16 h-16 object-cover rounded"
                      />
                    ) : (
                      <span className="text-gray-400 text-sm">No signature</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
