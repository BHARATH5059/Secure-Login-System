import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { toast } from "react-toastify";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dark, setDark] = useState(false);

  const toggleDark = () => {
    document.documentElement.classList.toggle("dark");
    setDark((d) => !d);
  };

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-50 glass-card !rounded-none border-x-0 border-t-0 px-6 py-3 flex items-center justify-between">
      <Link to="/" className="font-bold text-lg text-brand-600 dark:text-brand-400">
        🔐 SecureLogin
      </Link>
      <div className="flex items-center gap-4 text-sm">
        <button onClick={toggleDark} className="px-2 py-1 rounded-md hover:bg-slate-200/50 dark:hover:bg-slate-700/50">
          {dark ? "☀️" : "🌙"}
        </button>
        {user ? (
          <>
            <Link to="/dashboard" className="hover:text-brand-500">Dashboard</Link>
            <Link to="/profile" className="hover:text-brand-500">Profile</Link>
            <button onClick={handleLogout} className="px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:text-brand-500">Login</Link>
            <Link to="/register" className="px-3 py-1.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-white">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
