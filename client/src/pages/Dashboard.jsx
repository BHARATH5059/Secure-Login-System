import React from "react";
import { useAuth } from "../contexts/AuthContext.jsx";

const Dashboard = () => {
  const { user, logout } = useAuth();

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="glass-card p-8 animate-fade-in-up">
        <h1 className="text-2xl font-bold mb-1">Welcome, {user?.name} 👋</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-6">Here's your account overview</p>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-white/30 dark:border-slate-700/40">
            <p className="text-xs uppercase text-slate-400">Email</p>
            <p className="font-medium">{user?.email}</p>
          </div>
          <div className="p-4 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-white/30 dark:border-slate-700/40">
            <p className="text-xs uppercase text-slate-400">Account Created</p>
            <p className="font-medium">{user?.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}</p>
          </div>
          <div className="p-4 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-white/30 dark:border-slate-700/40">
            <p className="text-xs uppercase text-slate-400">Role</p>
            <p className="font-medium capitalize">{user?.role}</p>
          </div>
          <div className="p-4 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-white/30 dark:border-slate-700/40">
            <p className="text-xs uppercase text-slate-400">Two-Factor Auth</p>
            <p className="font-medium">{user?.is2FA ? "Enabled ✅" : "Disabled"}</p>
          </div>
        </div>

        <button onClick={logout} className="mt-8 px-5 py-2.5 rounded-lg bg-red-500 hover:bg-red-600 text-white font-medium transition">
          Logout
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
