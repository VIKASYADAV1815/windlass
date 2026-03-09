"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { LiaHomeSolid } from "react-icons/lia";

export default function BuildingPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const buildingId = params?.id;
  const blockFromQuery = searchParams?.get("block");

  const [building, setBuilding] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeBlock, setActiveBlock] = useState(null);

  // ✅ Fetch building data
  useEffect(() => {
    async function fetchBuilding() {
      try {
        const res = await fetch("/api/building");
        const json = await res.json();

        if (json.success) {
          const found = json.data.find(
            (b) => String(b.id).toLowerCase() === String(buildingId).toLowerCase()
          );
          setBuilding(found || null);
        }
      } catch (error) {
        console.error("❌ Error fetching building:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchBuilding();
  }, [buildingId]);

  // ✅ Set active block based on query or default
  useEffect(() => {
    if (building && building.blocks?.length > 0) {
      const sortedBlocks = sortBlocks(building.blocks);
      if (blockFromQuery) {
        const foundBlock = sortedBlocks.find((b) => b.id === blockFromQuery);
        setActiveBlock(foundBlock?.id || sortedBlocks[0].id);
      } else {
        setActiveBlock(sortedBlocks[0].id);
      }
    }
  }, [building, blockFromQuery]);

  // ✅ Block sorting (A1 → A2 → … → A10)
  const sortBlocks = (blocks) => {
    return [...blocks].sort((a, b) => {
      const prefixA = a.id.match(/[A-Za-z]+/)[0];
      const prefixB = b.id.match(/[A-Za-z]+/)[0];
      const numA = parseInt(a.id.replace(/\D/g, ""), 10);
      const numB = parseInt(b.id.replace(/\D/g, ""), 10);

      if (prefixA === prefixB) return numA - numB;
      return prefixA.localeCompare(prefixB);
    });
  };
if (loading) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-green-50">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full"
      />
    </div>
  );
}

  if (!building) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 p-6 sm:p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white shadow-2xl rounded-2xl p-6 sm:p-10 text-center max-w-md border border-gray-200"
        >
          <motion.div
            initial={{ rotate: -10 }}
            animate={{ rotate: 10 }}
            transition={{
              repeat: Infinity,
              repeatType: "reverse",
              duration: 1.5,
            }}
            className="flex justify-center mb-4"
          >
            <LiaHomeSolid className="text-5xl text-red-500" />
          </motion.div>
          <h1 className="text-2xl font-bold text-gray-800">
            Building Not Found 🚫
          </h1>
          <p className="text-gray-600 mt-2">
            The building you’re looking for doesn’t exist or may have been removed.
          </p>
          <button
            onClick={() => router.push("/")}
            className="mt-6 px-6 py-2 rounded-full bg-gradient-to-r from-red-400 to-red-600 text-white font-semibold shadow-md hover:scale-105 transition-transform"
          >
            🔙 Go Back
          </button>
        </motion.div>
      </div>
    );
  }

  if (!building.blocks || building.blocks.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        No blocks found for this building 🚧
      </div>
    );
  }

  const sortedBlocks = sortBlocks(building.blocks);
  const selectedBlock = sortedBlocks.find((b) => b.id === activeBlock);

  // ✅ Display name: always building name + block number
  const blockNumber = selectedBlock?.name?.match(/\d+/)?.[0] || "";
  const displayName = `${building.name}${blockNumber}`;

  const formatFlatNo = (flatNo) => flatNo.toString().padStart(3, "0");

  return (
    <div className="relative min-h-screen p-4 sm:p-6 md:p-8 bg-gradient-to-br from-gray-50 via-blue-50 to-green-50">
      {/* 🏢 Building Name */}
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-2xl sm:text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-blue-600 via-green-500 to-purple-600 bg-clip-text text-transparent drop-shadow-md"
      >
        {displayName}
      </motion.h1>

      {/* 🔹 Block Tabs */}
      <div className="flex flex-wrap gap-2 sm:gap-3 md:gap-4 mt-4 sm:mt-6">
        {sortedBlocks.map((block) => (
          <motion.button
            key={block.id}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveBlock(block.id)}
            className={`px-3 sm:px-5 py-1.5 sm:py-2 rounded-full text-sm sm:text-base font-semibold shadow-md transition-all duration-300 
              ${
                activeBlock === block.id
                  ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg"
                  : "bg-white text-gray-700 border hover:bg-gray-100"
              }`}
          >
            {block.name}
          </motion.button>
        ))}
      </div>

      {/* 🏠 Flats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 sm:gap-4 mt-6 sm:mt-8">
        {selectedBlock?.flats
          ?.slice()
          .sort((a, b) => {
            const floorA = Math.floor(parseInt(a.flatNo, 10) / 100);
            const floorB = Math.floor(parseInt(b.flatNo, 10) / 100);
            if (floorA !== floorB) {
              return floorB - floorA; // higher floors first
            }
            return a.flatNo - b.flatNo; // within the same floor, sort by flat number
          })
          .map((flat) => {
            const isAvailable = flat.status === "available";
            return (
              <motion.div
                key={flat.flatNo}
                whileHover={isAvailable ? { scale: 1.07 } : {}}
                transition={{ type: "spring", stiffness: 200 }}
                onClick={() =>
                  isAvailable &&
                  router.push(
                    `/building/${buildingId}/${selectedBlock.id}/${flat.flatNo}`
                  )
                }
                className={`flex flex-col items-center justify-center rounded-2xl shadow-lg p-2 sm:p-3 transition text-center
                  ${
                    isAvailable
                      ? "cursor-pointer bg-green-100 hover:bg-green-200"
                      : "cursor-not-allowed bg-red-100 opacity-90"
                  }`}
              >
                <div
                  className={`flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full shadow-md 
                    ${
                      isAvailable
                        ? "bg-gradient-to-br from-green-400 to-green-600"
                        : "bg-gradient-to-br from-red-400 to-red-600"
                    }`}
                >
                  <LiaHomeSolid className="text-white text-lg sm:text-2xl" />
                </div>
                <span
                  className={`text-xs sm:text-sm font-bold mt-2 ${
                    isAvailable ? "text-green-800" : "text-red-800"
                  }`}
                >
                  {formatFlatNo(flat.flatNo)}
                </span>
                <span className="text-[10px] sm:text-xs text-gray-700">
                  {flat.bhk}
                </span>
              </motion.div>
            );
          })}
      </div>

      {/* ✅ Legend Box (Available / Sold) */}
      <div className="fixed top-20 right-4 sm:top-24 sm:right-6 flex flex-row items-center gap-6 bg-white/80 backdrop-blur-sm px-5 py-2 rounded-full shadow-lg z-50">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-2"
        >
          <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-gradient-to-br from-green-400 to-green-600 shadow-md" />
          <span className="text-sm sm:text-base font-bold text-gray-800">
            Available
          </span>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center gap-2"
        >
          <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-gradient-to-br from-red-400 to-red-600 shadow-md" />
          <span className="text-sm sm:text-base font-bold text-gray-800">
            Sold
          </span>
        </motion.div>
      </div>

      {/* ✅ Independent Back Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => router.push("/")}
        className="fixed top-4 right-4 sm:top-6 sm:right-6 px-4 py-2 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold shadow-md z-50"
      >
        🔙 Back
      </motion.button>
    </div>
  );
}
