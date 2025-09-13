import React from "react";
import { NavLink } from "react-router-dom";
import {
  FaHome,
  FaBox,
  FaShoppingCart,
  FaCreditCard,
  FaList,
  FaTruck,
  FaChartLine,
  FaUser,
  FaSignOutAlt
} from "react-icons/fa";
import { useUser } from "../contexts/UserContext";
import { logout } from "../endpoints/auth";

export default function AdminSidebar() {
  const { user } = useUser();
  
  const navLinks = [
    { to: "/admin/dashboard", icon: FaHome, text: "Dashboard" },
    { to: "/admin/analytics", icon: FaChartLine, text: "Analytics" },
    { to: "/admin/products", icon: FaBox, text: "Products" },
    { to: "/admin/categories", icon: FaList, text: "Categories" },
    { to: "/admin/orders", icon: FaShoppingCart, text: "Orders" },
    { to: "/admin/payments", icon: FaCreditCard, text: "Payments" },
    { to: "/admin/addresses", icon: FaTruck, text: "Shipping" },
  ];


  return (
    <div className="w-64 bg-white h-full shadow-md flex flex-col">
      {/* Logo/Brand */}
      <div className="px-6 py-4 border-b">
        <h1 className="text-xl font-bold text-gray-800">Admin Panel</h1>
      </div>

      {/* Navigation Links */}
      <nav className="px-4 py-6 flex-grow">
        <ul className="space-y-2">
          {navLinks.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center px-4 py-2 text-gray-700 rounded-lg transition-colors ${
                    isActive
                      ? "bg-blue-100 text-blue-700"
                      : "hover:bg-gray-100"
                  }`
                }
              >
                <link.icon className="w-5 h-5 mr-3" />
                {link.text}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* User Profile and Logout Section */}
      <div className="border-t px-4 py-4">
        <div className="mb-4 px-4 py-2">
          <div className="flex items-center">
            <FaUser className="w-5 h-5 text-gray-500 mr-3" />
            <div className="text-sm">
              <p className="font-medium text-gray-700">{user?.username || 'Admin'}</p>
              <p className="text-gray-500 text-xs">Administrator</p>
            </div>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center px-4 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <FaSignOutAlt className="w-5 h-5 mr-3" />
          Logout
        </button>
      </div>
    </div>
  );
}
