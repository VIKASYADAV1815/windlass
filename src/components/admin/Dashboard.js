"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { Home, Building2, CheckCircle, Clock } from "lucide-react";
import StatBox from "./StatBox";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalFlats: 0,
    availableFlats: 0,
    soldFlats: 0,
    totalBuildings: 0,
    totalBlocks: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/building");
        const result = await res.json();

        if (result.success) {
          const buildings = result.data;

          let totalFlats = 0;
          let availableFlats = 0;
          let soldFlats = 0;
          let totalBlocks = 0;

          buildings.forEach((building) => {
            totalBlocks += building.blocks.length;

            building.blocks.forEach((block) => {
              block.flats.forEach((flat) => {
                totalFlats++;
                if (flat.status === "available") availableFlats++;
                if (flat.status === "sold") soldFlats++;
              });
            });
          });

          setStats({
            totalFlats,
            availableFlats,
            soldFlats,
            totalBuildings: buildings.length,
            totalBlocks,
          });
        }
      } catch (error) {
        console.error("❌ Error fetching dashboard stats:", error);
      }
    };

    fetchStats();
  }, []);

  const AnimatedNumber = ({ value }) => {
    const count = useMotionValue(0);
    const rounded = useTransform(count, (latest) => Math.floor(latest));

    useEffect(() => {
      const controls = animate(count, value, { duration: 1.5 });
      return controls.stop;
    }, [value, count]);

    return <motion.span>{rounded}</motion.span>;
  };

  const statItems = [
    {
      title: "Total Flats",
      value: stats.totalFlats,
      icon: <Home className="w-10 h-10 text-white" />,
      color: "bg-gradient-to-r from-blue-400 to-blue-600",
    },
    {
      title: "Available Flats",
      value: stats.availableFlats,
      icon: <Clock className="w-10 h-10 text-white" />,
      color: "bg-gradient-to-r from-green-400 to-green-600",
    },
    {
      title: "Sold Flats",
      value: stats.soldFlats,
      icon: <CheckCircle className="w-10 h-10 text-white" />,
      color: "bg-gradient-to-r from-red-400 to-red-600",
    },
    {
      title: "Total Buildings",
      value: stats.totalBuildings,
      icon: <Building2 className="w-10 h-10 text-white" />,
      color: "bg-gradient-to-r from-indigo-400 to-indigo-600",
    },
  ];

  return (
    <div className="p-6 sm:p-8">
      <h1 className="text-2xl sm:text-xl font-bold text-gray-800 mb-8">
        📊 Dashboard Overview
      </h1>

      {/* ✅ 4 cards per row on large screens */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statItems.map((stat, index) => (
          <motion.div
            key={index}
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <StatBox
              icon={stat.icon}
              title={stat.title}
              value={<AnimatedNumber value={stat.value} />}
              color={stat.color}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
