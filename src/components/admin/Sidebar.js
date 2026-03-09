"use client";

import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Building2,
  Home,
  Users,
  X,
} from "lucide-react";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "buildings", label: "Buildings", icon: Building2 },
  { id: "flats", label: "Flats", icon: Home },
  { id: "buyers", label: "Buyers", icon: Users },
];

export default function Sidebar({
  sidebarOpen,
  setSidebarOpen,
  activePage,
  setActivePage,
}) {
  const handleNavClick = (id) => {
    setActivePage(id);
    // only close if mobile
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={{ x: -250 }}
        animate={{ x: sidebarOpen ? 0 : -250 }}
        transition={{ type: "tween" }}
        className="fixed lg:static z-50 inset-y-0 left-0 w-64 bg-white shadow-lg flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b">
          <h1 className="text-xl font-bold text-purple-600">Admin</h1>
          <button
            className="lg:hidden text-gray-500 hover:text-gray-800"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-2 py-4 space-y-2">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => handleNavClick(id)}
              className={`flex items-center gap-3 w-full px-4 py-2 rounded-lg text-left font-medium transition-colors ${
                activePage === id
                  ? "bg-purple-600 text-white shadow"
                  : "text-gray-700 hover:bg-purple-100 hover:text-purple-700"
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t text-sm text-gray-500">
          © {new Date().getFullYear()} My Admin
        </div>
      </motion.aside>
    </>
  );
}
