"use client";
import React, { useState, useEffect } from "react";
import {
  FaMapMarkerAlt,
  FaSearchPlus,
  FaSearchMinus,
  FaExpand,
  FaTimes,
  FaUserShield,
} from "react-icons/fa";
import Link from "next/link";

export default function HomePage() {
  const [scale, setScale] = useState(1);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const zoomIn = () => setScale((prev) => Math.min(prev + 0.2, 3));
  const zoomOut = () => setScale((prev) => Math.max(prev - 0.2, 1));
  const resetZoom = () => setScale(1);

  const clickableGroups = ["alaknanda", "kaveri", "ganga", "bhagirathi"];

  // Desktop coordinates
  const desktopLocations = {
    alaknanda: [
      { block: "A1", name: "Alaknanda 1", x: "40%", y: "25%", type: "res" },
      { block: "A2", name: "Alaknanda 2", x: "40%", y: "21%", type: "res" },
      { block: "A3", name: "Alaknanda 3", x: "43%", y: "18%", type: "res" },
      { block: "A4", name: "Alaknanda 4", x: "46%", y: "22%", type: "res" },
      { block: "A5", name: "Alaknanda 5", x: "50%", y: "21%", type: "res" },
      { block: "A6", name: "Alaknanda 6", x: "54%", y: "23%", type: "res" },
      { block: "A7", name: "Alaknanda 7", x: "50%", y: "28%", type: "res" },
      { block: "A8", name: "Alaknanda 8", x: "50%", y: "32%", type: "res" },
      { block: "A9", name: "Alaknanda 9", x: "45%", y: "32%", type: "res" },
      { block: "A10", name: "Alaknanda 10", x: "44%", y: "27%", type: "res" },
    
    ],
    kaveri: [
      { block: "K1", name: "Kaveri 1", x: "42%", y: "34%", type: "res" },
      { block: "K2", name: "Kaveri 2", x: "48%", y: "38%", type: "res" },
      { block: "K3", name: "Kaveri 3", x: "45%", y: "47%", type: "res" },
      { block: "K4", name: "Kaveri 4", x: "38%", y: "42%", type: "res" },
      { block: "K5", name: "Kaveri 5", x: "32%", y: "38%", type: "res" },
      { block: "K6", name: "Kaveri 6", x: "29%", y: "30%", type: "res" },
    ],
    ganga: [
      { block: "G1", name: "Ganga 1", x: "52%", y: "50%", type: "res" },
      { block: "G2", name: "Ganga 2", x: "56%", y: "46%", type: "res" },
      { block: "G3", name: "Ganga 3", x: "52%", y: "42%", type: "res" },
      { block: "G4", name: "Ganga 4", x: "56%", y: "40%", type: "res" },
    ],
    bhagirathi: [
      { block: "B1", name: "Bhagirathi 1", x: "58%", y: "36%", type: "res" },
      { block: "B2", name: "Bhagirathi 2", x: "55%", y: "32%", type: "res" },
      { block: "B3", name: "Bhagirathi 3", x: "60%", y: "31%", type: "res" },
      { block: "B4", name: "Bhagirathi 4", x: "58%", y: "26%", type: "res" },
    ],
    standalone: [
      {
        id: "skyvilla",
        name: "Skyvilla",
        x: "35%",
        y: "34%",
        type: "res",
        images: ["/skyvilla-1.jpg"],
      },
      {
        id: "lakeforest",
        name: "Lake Forest",
        x: "42%",
        y: "39%",
        type: "res",
        images: ["/lakeforest-1.jpg"],
      },
      {
        id: "narmadatower",
        name: "Narmada Tower Upcoming",
        x: "72%",
        y: "43%",
        type: "res",
        
      },
        {
        block: "Extension",
        name: "Alaknanda Extension",
        x: "33%",
        y: "20%",
        type: "res",
      },
    ],
    facilities: [
      {
        id: "school",
        name: "School",
        x: "50%",
        y: "58%",
        type: "fac",
        images: ["/school-1.jpg"],
      },
      {
        id: "hospital",
        name: "Hospital",
        x: "40%",
        y: "55%",
        type: "fac",
        images: ["/hospital-1.jpg"],
      },
      {
        id: "club",
        name: "Club",
        x: "60%",
        y: "64%",
        type: "fac",
        images: ["/club-1.jpg"],
      },
      {
        id: "mall",
        name: "Mall",
        x: "40%",
        y: "90%",
        type: "fac",
        images: ["/mall-1.jpg"],
      },
      {
        id: "hotel",
        name: "Hotel",
        x: "44%",
        y: "76%",
        type: "fac",
        images: ["/hotel-1.jpg"],
      },
      {
        id: "entrygate",
        name: "Entry Gate",
        x: "33%",
        y: "88%",
        type: "fac",
        images: ["/entrygate-1.jpg"],
      },
      {
        id: "highway",
        name: "NH Highway",
        x: "26%",
        y: "92%",
        type: "fac",
        images: ["/highway-1.jpg"],
      },
    ],
    sports: [
      {
        id: "football",
        name: "Football",
        x: "64%",
        y: "40%",
        type: "sport",
        images: ["/football-1.jpg"],
      },
      {
        id: "volleyball",
        name: "Volleyball",
        x: "62%",
        y: "46%",
        type: "sport",
        images: ["/volleyball-1.jpg"],
      },
      {
        id: "basketball",
        name: "Basketball",
        x: "60%",
        y: "59%",
        type: "sport",
        images: ["/basketball-1.jpg"],
      },
      {
        id: "lawntennis",
        name: "Lawn Tennis",
        x: "68%",
        y: "36%",
        type: "sport",
        images: ["/tennis-1.jpg"],
      },
      {
        id: "badminton",
        name: "Badminton",
        x: "71%",
        y: "38%",
        type: "sport",
        images: ["/badminton-1.jpg"],
      },
    ],
  };

  // Mobile coordinates (adjusted for portrait map)
  const mobileLocations = {
    alaknanda: [
      { block: "A1", name: "Alaknanda 1", x: "34%", y: "37%", type: "res" },
      { block: "A2", name: "Alaknanda 2", x: "31%", y: "34%", type: "res" },
      { block: "A3", name: "Alaknanda 3", x: "35%", y: "33%", type: "res" },
      { block: "A4", name: "Alaknanda 4", x: "42%", y: "34%", type: "res" },
      { block: "A5", name: "Alaknanda 5", x: "48%", y: "35%", type: "res" },
      { block: "A6", name: "Alaknanda 6", x: "53%", y: "36%", type: "res" },
      { block: "A7", name: "Alaknanda 7", x: "48%", y: "38%", type: "res" },
      { block: "A8", name: "Alaknanda 8", x: "46%", y: "41%", type: "res" },
      { block: "A9", name: "Alaknanda 9", x: "40%", y: "40%", type: "res" },
      { block: "A10", name: "Alaknanda 10", x: "39%", y: "38%", type: "res" },
     
    ],
    kaveri: [
      { block: "K1", name: "Kaveri 1", x: "35%", y: "41%", type: "res" },
      { block: "K2", name: "Kaveri 2", x: "43%", y: "43%", type: "res" },
      { block: "K3", name: "Kaveri 3", x: "40%", y: "48%", type: "res" },
      { block: "K4", name: "Kaveri 4", x: "28%", y: "45%", type: "res" },
      { block: "K5", name: "Kaveri 5", x: "20%", y: "45%", type: "res" },
      { block: "K6", name: "Kaveri 6", x: "15%", y: "40%", type: "res" },
    ],
    ganga: [
      { block: "G1", name: "Ganga 1", x: "52%", y: "52%", type: "res" },
      { block: "G2", name: "Ganga 2", x: "56%", y: "49%", type: "res" },
      { block: "G3", name: "Ganga 3", x: "51%", y: "46%", type: "res" },
      { block: "G4", name: "Ganga 4", x: "50%", y: "44%", type: "res" },
    ],
    bhagirathi: [
      { block: "B1", name: "Bhagirathi 1", x: "57%", y: "43%", type: "res" },
      { block: "B2", name: "Bhagirathi 2", x: "55%", y: "40%", type: "res" },
      { block: "B3", name: "Bhagirathi 3", x: "61%", y: "39%", type: "res" },
      { block: "B4", name: "Bhagirathi 4", x: "58%", y: "37%", type: "res" },
    ],
    standalone: [
      {
        id: "skyvilla",
        name: "Skyvilla",
        x: "24%",
        y: "42%",
        type: "res",
        images: ["/skyvilla-1.jpg"],
      },
       {
        block: "Extension",
        name: "Alaknanda Extension",
        x: "20%",
        y: "33%",
        type: "res",
      },
      {
        id: "lakeforest",
        name: "Lake Forest",
        x: "35%",
        y: "44%",
        type: "res",
        images: ["/lakeforest-1.jpg"],
      },
      {
        id: "narmadatower",
        name: "Narmada Tower Upcoming",
        x: "82%",
        y: "48%",
        type: "res",
      },
    ],
    facilities: [
      {
        id: "school",
        name: "School",
        x: "45%",
        y: "55%",
        type: "fac",
        images: ["/school-1.jpg"],
      },
      {
        id: "hospital",
        name: "Hospital",
        x: "30%",
        y: "52%",
        type: "fac",
        images: ["/hospital-1.jpg"],
      },
      {
        id: "club",
        name: "Club",
        x: "60%",
        y: "59%",
        type: "fac",
        images: ["/club-1.jpg"],
      },
      {
        id: "mall",
        name: "Mall",
        x: "30%",
        y: "73%",
        type: "fac",
        images: ["/mall-1.jpg"],
      },
      {
        id: "hotel",
        name: "Hotel",
        x: "36%",
        y: "66%",
        type: "fac",
        images: ["/hotel-1.jpg"],
      },
      {
        id: "entrygate",
        name: "Entry Gate",
        x: "18%",
        y: "70%",
        type: "fac",
        images: ["/entrygate-1.jpg"],
      },
      {
        id: "highway",
        name: "NH Highway",
        x: "12%",
        y: "75%",
        type: "fac",
        images: ["/highway-1.jpg"],
      },
    ],
    sports: [
      {
        id: "football",
        name: "Football",
        x: "66%",
        y: "44%",
        type: "sport",
        images: ["/football-1.jpg", "/football-2.jpg"],
      },
      {
        id: "volleyball",
        name: "Volleyball",
        x: "65%",
        y: "49%",
        type: "sport",
        images: ["/volleyball-1.jpg", "/volleyball-2.jpg"],
      },
      {
        id: "basketball",
        name: "Basketball",
        x: "60%",
        y: "55%",
        type: "sport",
        images: ["/basketball-1.jpg", "/basketball-2.jpg"],
      },
      {
        id: "lawntennis",
        name: "Lawn Tennis",
        x: "74%",
        y: "42%",
        type: "sport",
        images: ["/tennis-1.jpg", "/tennis-2.jpg"],
      },
      {
        id: "badminton",
        name: "Badminton",
        x: "79%",
        y: "44%",
        type: "sport",
        images: ["/badminton-1.jpg", "/badminton-2.jpg"],
      },
    ],
  };

  const locations = isMobile ? mobileLocations : desktopLocations;

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden">
      {/* Main Heading */}
  
   

      {/* Zoom Controls */}
      <div className="absolute top-4 right-6 z-50 flex flex-col gap-2">
        <button
          onClick={zoomIn}
          className="bg-white p-4 rounded-full shadow hover:bg-gray-200 cursor-pointer"
        >
          <FaSearchPlus className="text-2xl text-blue-600" />
        </button>
        <button
          onClick={zoomOut}
          className="bg-white p-4 rounded-full shadow hover:bg-gray-200 cursor-pointer"
        >
          <FaSearchMinus className="text-2xl text-blue-600" />
        </button>
        <button
          onClick={resetZoom}
          className="bg-white p-4 rounded-full shadow hover:bg-gray-200 cursor-pointer"
        >
          <FaExpand className="text-2xl text-blue-600" />
        </button>
      </div>


      {/* Map */}
      <div className="relative map-wrapper w-full h-full overflow-y-auto overflow-x-hidden">
        <div className="absolute z-30 top-0 left-4 w-full text-center pt-5 md:pt-12 md:text-left md:pl-4">
      <h1 className="text-white font-[900] text-md md:text-[32px]">
        Exclusive Inventory Map <br />
        Track Your Future Home
      </h1>
    </div>
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "top center",
          }}
          className="relative inline-block w-full"
        >
          <img
            src={isMobile ? "/master-layout-mobile.jpg" : "/master-layout.jpg"}
            alt="Master Layout"
            className="w-full h-auto object-contain"
          />

      {Object.entries(locations).map(([groupName, group]) =>
  group.map((loc, i) => {
    const isRedirect = clickableGroups.includes(groupName);
    const isDisabled =
      loc.name === "Alaknanda Extension" || loc.name === "Narmada Tower Upcoming";

    const href = loc.block
      ? `/building/${groupName}?block=${loc.block}`
      : `/building/${loc.id || groupName}`;

    return (
      <div
        key={`${groupName}-${i}`}
        className="absolute flex flex-col items-center"
        style={{
          top: loc.y,
          left: loc.x,
          transform: "translate(-50%, -100%)",
        }}
      >
        {isRedirect && !isDisabled ? (
          // Category 1: redirect
          <Link href={href}>
            <div className="flex flex-col items-center cursor-pointer group">
              <FaMapMarkerAlt
                className={`text-red-600 ${
                  isMobile ? "text-[10px] p-0.5" : "text-2xl p-1"
                } animate-pin bg-white/70 rounded-full transition`}
              />
              <span
                className={`text-black mt-0.5 px-2 py-0.5 rounded whitespace-nowrap ${
                  isMobile
                    ? "text-[5px] bg-white/70 px-[2px] py-[1px]"
                    : "text-[11px] bg-white/90 px-2 py-0.5"
                } transition group-hover:bg-blue-600 group-hover:text-white`}
              >
                {loc.name}
              </span>
            </div>
          </Link>
        ) : isDisabled ? (
          // Category 3: disabled (no click at all)
          <div className="flex flex-col items-center opacity-90">
            <FaMapMarkerAlt
              className={`text-red-500 ${
                isMobile ? "text-[10px] p-0.5" : "text-2xl p-1"
              } bg-white/90 rounded-full`}
            />
            <span
              className={`text-black mt-0.5 px-2 py-0.5 rounded whitespace-nowrap ${
                isMobile
                  ? "text-[5px] bg-white/70 px-[2px] py-[1px]"
                  : "text-[11px] bg-white/90 px-2 py-0.5"
              }`}
            >
              {loc.name}
            </span>
          </div>
        ) : (
          // Category 2: overlay
          <div
            className="flex flex-col items-center cursor-pointer"
            onClick={() => setSelectedBuilding(loc)}
          >
            <FaMapMarkerAlt
              className={`text-red-600 ${
                isMobile ? "text-[10px] p-0.5" : "text-2xl p-1"
              } animate-pin bg-white/90 rounded-full transition`}
            />
            <span
              className={`text-black mt-0.5 px-2 py-0.5 rounded whitespace-nowrap ${
                isMobile
                  ? "text-[5px] bg-white/70 px-[2px] py-[1px]"
                  : "text-[11px] bg-white/90 px-2 py-0.5"
              } transition hover:bg-blue-600 hover:text-white`}
            >
              {loc.name}
            </span>
          </div>
        )}
      </div>
    );
  })
)}

        </div>
      </div>

      {/* Selected Building Overlay */}
      {selectedBuilding && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-6">
          <button
            className="absolute top-6 right-6 text-white text-3xl"
            onClick={() => setSelectedBuilding(null)}
          >
            <FaTimes />
          </button>
          <h2 className="text-white text-2xl font-bold mb-6">
            {selectedBuilding.name}
          </h2>
          <div className="flex gap-6 flex-wrap justify-center">
            {selectedBuilding.images?.map((img, i) => (
              <img
                key={i}
                src={img}
                alt={`${selectedBuilding.name} ${i + 1}`}
                className="w-[90vw] max-w-[800px] h-auto object-cover rounded-2xl shadow-2xl"
              />
            ))}
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes pinPulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.2);
            opacity: 0.9;
          }
        }
        .animate-pin {
          animation: pinPulse 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
