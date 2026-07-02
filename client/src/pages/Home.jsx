import React from "react";
import { Link } from "react-router-dom";

const Home = () => (
  <div className="min-h-[80vh] flex items-center justify-center px-6">
    <div className="text-center max-w-xl animate-fade-in-up">
      <h1 className="text-4xl md:text-5xl font-bold mb-4">
        Secure Login <span className="text-brand-500">System</span>
      </h1>
      <p className="text-slate-600 dark:text-slate-300 mb-8">
        A production-grade authentication system featuring JWT sessions, bcrypt hashing,
        rate limiting, optional 2FA, and hardened security headers.
      </p>
      <div className="flex gap-4 justify-center">
        <Link to="/register" className="px-6 py-3 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-medium transition">
          Get Started
        </Link>
        <Link to="/login" className="px-6 py-3 rounded-lg glass-card font-medium transition">
          Login
        </Link>
      </div>
    </div>
  </div>
);

export default Home;
