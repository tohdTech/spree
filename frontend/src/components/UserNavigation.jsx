import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";
import { FaUser, FaBars } from "react-icons/fa";

const UserNavigation = () => {
  const { user, setUser } = useUser();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setUser(null);
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-md p-4 relative z-50">
      <div className="container mx-auto flex justify-between items-center relative">
        {/* Left: Hamburger (only mobile) */}
        <div className="flex-1 flex justify-start md:hidden">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-2xl text-gray-700 hover:text-black focus:outline-none"
          >
            <FaBars />
          </button>
        </div>

        {/* Centered Brand (only mobile) */}
        <Link
          to="/"
          className="absolute left-1/2 transform -translate-x-1/2 text-2xl font-extrabold text-black md:hidden"
        >
          Spree
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center space-x-8 flex-1 justify-between text-lg">
          {/* Left Brand on Desktop */}
          <Link
            to="/"
            className="text-2xl font-extrabold text-black"
          >
            Spree
          </Link>

          {/* Right Nav Links */}
          <div className="flex items-center space-x-8">
            <Link
              to="/products"
              className="text-gray-700 hover:text-black font-medium"
            >
              Products
            </Link>

            <Link
              to="/cart"
              className="text-gray-700 hover:text-black font-medium"
            >
              Cart
            </Link>

            <Link
              to="/orders"
              className="text-gray-700 hover:text-black font-medium"
            >
              Orders
            </Link>

            {/* Profile dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  if (user) {
                    setIsDropdownOpen(!isDropdownOpen);
                  } else {
                    navigate("/login");
                  }
                }}
                className="flex items-center space-x-2 text-gray-700 hover:text-black focus:outline-none"
              >
                <FaUser className="text-xl" />
                <span className="text-lg">{user ? "Profile" : "Login"}</span>
              </button>

              {isDropdownOpen && user && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg py-2 text-lg z-50">
                  <Link
                    to="/profile"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                  >
                    Profile Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {isMobileMenuOpen && (
        <div className="absolute top-full left-0 w-full bg-white shadow-lg rounded-b-lg p-5 text-lg space-y-3 z-40 md:hidden">
          <Link
            to="/products"
            className="block text-gray-700 hover:text-black font-medium"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Products
          </Link>
          <Link
            to="/cart"
            className="block text-gray-700 hover:text-black font-medium"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Cart
          </Link>
          <Link
            to="/orders"
            className="block text-gray-700 hover:text-black font-medium"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Orders
          </Link>
          {user ? (
            <>
              <Link
                to="/profile"
                className="block text-gray-700 hover:text-black font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Profile Settings
              </Link>
              <button
                onClick={() => {
                  handleLogout();
                  setIsMobileMenuOpen(false);
                }}
                className="block w-full text-left text-gray-700 hover:text-black font-medium"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="block text-gray-700 hover:text-black font-medium"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Login
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default UserNavigation;
