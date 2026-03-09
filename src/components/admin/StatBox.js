"use client";

import { motion } from "framer-motion";

export default function StatBox({ icon, title, value, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`${color} rounded-xl shadow-lg p-6 flex items-center gap-4 cursor-pointer hover:shadow-xl transition-shadow duration-300`}
    >
      <div className="flex-shrink-0 bg-white/20 p-4 rounded-lg flex items-center justify-center">
        {icon}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-white/90">{title}</h3>
        <p className="text-2xl font-bold text-white mt-1">{value}</p>
      </div>
    </motion.div>
  );
}
