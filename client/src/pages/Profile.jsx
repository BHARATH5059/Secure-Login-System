import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useAuth } from "../contexts/AuthContext.jsx";
import AuthService from "../services/AuthService.js";
import PasswordStrengthMeter from "../components/PasswordStrengthMeter.jsx";

const Profile = () => {
  const { user, setUser } = useAuth();
  const { register, handleSubmit, reset } = useForm({ defaultValues: { name: user?.name || "" } });
  const {
    register: registerPwd,
    handleSubmit: handlePwdSubmit,
    watch,
    reset: resetPwd,
  } = useForm();
  const newPassword = watch("newPassword");
  const [qrCode, setQrCode] = useState(null);

  const onUpdateProfile = async (data) => {
    try {
      const res = await AuthService.updateProfile(data);
      setUser(res.data);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const onChangePassword = async (data) => {
    try {
      await AuthService.changePassword(data);
      toast.success("Password changed");
      resetPwd();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    }
  };

  const enable2FA = async () => {
    try {
      const res = await AuthService.setup2FA();
      setQrCode(res.data.qrCode);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to start 2FA setup");
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
      <div className="glass-card p-8 animate-fade-in-up">
        <h2 className="text-xl font-bold mb-4">Profile</h2>
        <form onSubmit={handleSubmit(onUpdateProfile)} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Full Name</label>
            <input className="input-field mt-1" {...register("name")} />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <input className="input-field mt-1 opacity-60" value={user?.email || ""} disabled />
          </div>
          <button type="submit" className="btn-primary w-auto px-6">Save Changes</button>
        </form>
      </div>

      <div className="glass-card p-8 animate-fade-in-up">
        <h2 className="text-xl font-bold mb-4">Change Password</h2>
        <form onSubmit={handlePwdSubmit(onChangePassword)} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Current Password</label>
            <input type="password" className="input-field mt-1" {...registerPwd("currentPassword", { required: true })} />
          </div>
          <div>
            <label className="text-sm font-medium">New Password</label>
            <input type="password" className="input-field mt-1" {...registerPwd("newPassword", { required: true, minLength: 8 })} />
            <PasswordStrengthMeter password={newPassword} />
          </div>
          <button type="submit" className="btn-primary w-auto px-6">Update Password</button>
        </form>
      </div>

      <div className="glass-card p-8 animate-fade-in-up">
        <h2 className="text-xl font-bold mb-4">Two-Factor Authentication</h2>
        {user?.is2FA ? (
          <p className="text-green-600 font-medium">2FA is currently enabled on your account ✅</p>
        ) : qrCode ? (
          <div className="text-center">
            <p className="text-sm mb-3 text-slate-500">Scan with Google Authenticator, then verify from the login screen.</p>
            <img src={qrCode} alt="2FA QR Code" className="mx-auto rounded-lg border border-slate-200" />
          </div>
        ) : (
          <button onClick={enable2FA} className="btn-primary w-auto px-6">Enable 2FA</button>
        )}
      </div>
    </div>
  );
};

export default Profile;
