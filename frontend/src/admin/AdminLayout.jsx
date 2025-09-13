import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import { FaBars } from "react-icons/fa";

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex">
        <AdminSidebar />
      </div>

      {/* Mobile Sidebar (overlay) */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <AdminSidebar setIsOpen={setIsSidebarOpen} />

          {/* Overlay background */}
          <div
            className="flex-grow bg-black bg-opacity-50"
            onClick={() => setIsSidebarOpen(false)}
          ></div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar (mobile only) */}
        <div className="md:hidden bg-white shadow p-4 flex justify-between items-center">
          <h1 className="text-lg font-bold text-gray-800">Admin Panel</h1>
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="text-gray-700 text-2xl"
          >
            <FaBars />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-4">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
