"use client";

import { useState } from "react";
import Sidebar from "@/components/admin/Sidebar";
import Topbar from "@/components/admin/Topbar";
import { motion } from "framer-motion";

// Import real components
import Dashboard from "@/components/admin/Dashboard";
import FlatsTable from "@/components/admin/FlatsTable";
import BuyersData from "@/components/admin/BuyersData";
import FlatDetails from "@/components/admin/FlatDetails";

export default function AdminPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePage, setActivePage] = useState("dashboard");

  const renderContent = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard />;
      case "flats":
        return <FlatDetails />;
      case "buildings":
        return <FlatsTable />;
      case "buyers":
        return <BuyersData />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activePage={activePage}
        setActivePage={setActivePage}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <Topbar setSidebarOpen={setSidebarOpen} />
        <motion.main
          key={activePage}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="flex-1 overflow-y-auto p-6 sm:p-8"
        >
          {renderContent()}
        </motion.main>
      </div>
    </div>
  );
}
