import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import AuthService from "../services/AuthService.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount, check if a valid session cookie already exists.
  const refreshUser = useCallback(async () => {
    try {
      const res = await AuthService.getProfile();
      setUser(res.data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const res = await AuthService.login(credentials);
    if (res.requires2FA) return res; // caller should prompt for OTP
    setUser(res.data);
    return res;
  };

  const logout = async () => {
    await AuthService.logout();
    setUser(null);
  };

  const value = { user, setUser, loading, login, logout, refreshUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
};
