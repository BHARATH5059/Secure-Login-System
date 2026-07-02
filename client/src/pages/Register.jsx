import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AuthService from "../services/AuthService.js";
import PasswordStrengthMeter from "../components/PasswordStrengthMeter.jsx";

const Register = () => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();
  const [showPwd, setShowPwd] = useState(false);
  const navigate = useNavigate();
  const password = watch("password");

  const onSubmit = async (data) => {
    try {
      await AuthService.register(data);
      toast.success("Account created! Please log in.");
      navigate("/login");
    } catch (err) {
      const msg = err.response?.data?.message || "Registration failed";
      const fieldErrors = err.response?.data?.errors;
      if (fieldErrors?.length) fieldErrors.forEach((e) => toast.error(e.message));
      else toast.error(msg);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4">
      <div className="glass-card w-full max-w-md p-8 animate-fade-in-up">
        <h2 className="text-2xl font-bold mb-1">Create your account</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">It only takes a minute</p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label className="text-sm font-medium">Full Name</label>
            <input
              className="input-field mt-1"
              placeholder="Jane Doe"
              {...register("name", { required: "Full name is required", minLength: { value: 2, message: "Too short" } })}
            />
            {errors.name && <p className="form-error">{errors.name.message}</p>}
          </div>

          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              className="input-field mt-1"
              placeholder="you@example.com"
              {...register("email", {
                required: "Email is required",
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email address" },
              })}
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
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 8, message: "Minimum 8 characters" },
                  pattern: {
                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-+=[\]/\\;'`~]).+$/,
                    message: "Must include upper, lower, number & special character",
                  },
                })}
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                className="absolute right-3 top-3.5 text-xs text-slate-500"
              >
                {showPwd ? "Hide" : "Show"}
              </button>
            </div>
            <PasswordStrengthMeter password={password} />
            {errors.password && <p className="form-error">{errors.password.message}</p>}
          </div>

          <div>
            <label className="text-sm font-medium">Confirm Password</label>
            <input
              type="password"
              className="input-field mt-1"
              placeholder="••••••••"
              {...register("confirmPassword", {
                required: "Please confirm your password",
                validate: (v) => v === password || "Passwords do not match",
              })}
            />
            {errors.confirmPassword && <p className="form-error">{errors.confirmPassword.message}</p>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="text-sm text-center mt-6 text-slate-500 dark:text-slate-400">
          Already have an account? <Link to="/login" className="text-brand-500 font-medium">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
