"use client";

import { motion } from "framer-motion";
import { Menu, LogOut } from "lucide-react";

const pageTitles = {
  dashboard: "Dashboard",
  flats: "Flats",
  buildings: "Buildings",
  buyers: "Buyers",
};

export default function Topbar({ setSidebarOpen, handleLogout, activePage }) {
  return (
    <motion.header
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex items-center justify-between px-4 py-3 bg-white shadow sticky top-0 z-30"
    >
      {/* Left: Mobile Menu */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="lg:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Title */}
      <h2 className="text-lg font-semibold text-gray-800">
        {pageTitles[activePage] || "Admin Panel"}
      </h2>
      
    </motion.header>
  );
}
