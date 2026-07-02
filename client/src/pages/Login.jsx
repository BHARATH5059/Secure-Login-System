import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../contexts/AuthContext.jsx";
import AuthService from "../services/AuthService.js";

const Login = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPwd, setShowPwd] = useState(false);
  const [needs2FA, setNeeds2FA] = useState(false);
  const [pendingCreds, setPendingCreds] = useState(null);
  const [otp, setOtp] = useState("");

  const onSubmit = async (data) => {
    try {
      const res = await login(data);
      if (res.requires2FA) {
        setNeeds2FA(true);
        setPendingCreds(data);
        return;
      }
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    }
  };

  const submitOtp = async () => {
    try {
      const res = await AuthService.login({ ...pendingCreds, otp });
      if (res.data) {
        toast.success("Welcome back!");
        navigate("/dashboard");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid code");
    }
  };

  if (needs2FA) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center px-4">
        <div className="glass-card w-full max-w-sm p-8 text-center animate-fade-in-up">
          <h2 className="text-xl font-bold mb-2">Two-Factor Authentication</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Enter the 6-digit code from your authenticator app</p>
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength={6}
            className="input-field text-center tracking-widest text-lg mb-4"
            placeholder="000000"
          />
          <button onClick={submitOtp} className="btn-primary">Verify</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4">
      <div className="glass-card w-full max-w-md p-8 animate-fade-in-up">
        <h2 className="text-2xl font-bold mb-1">Welcome back</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Log in to your account</p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              className="input-field mt-1"
              placeholder="you@example.com"
              {...register("email", { required: "Email is required" })}
            />
            {errors.email && <p className="form-error">{errors.email.message}</p>}
          </div>

          <div>
            <label className="text-sm font-medium">Password</label>
            <div className="relative">
              <input
                type={showPwd ? "text" : "password"}
                className="input-field mt-1 pr-10"
                placeholder="••••••••"
                {...register("password", { required: "Password is required" })}
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                className="absolute right-3 top-3.5 text-xs text-slate-500"
              >
                {showPwd ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password && <p className="form-error">{errors.password.message}</p>}
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" {...register("rememberMe")} />
              Remember me
            </label>
            <Link to="/forgot-password" className="text-brand-500">Forgot password?</Link>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting ? "Logging in..." : "Log In"}
          </button>
        </form>

        <p className="text-sm text-center mt-6 text-slate-500 dark:text-slate-400">
          Don't have an account? <Link to="/register" className="text-brand-500 font-medium">Sign up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
