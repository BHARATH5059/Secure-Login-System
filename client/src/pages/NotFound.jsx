import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4">
    <h1 className="text-6xl font-bold text-brand-500 mb-2">404</h1>
    <p className="text-slate-500 dark:text-slate-400 mb-6">Page not found</p>
    <Link to="/" className="btn-primary w-auto px-6 inline-block">Go Home</Link>
  </div>
);

export default NotFound;
