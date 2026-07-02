import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import { validatePasswordStrength } from "../utils/passwordValidator.js";

// =====================================================
// GET /api/user/profile
// =====================================================
export const getProfile = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: req.user, // already excludes password (selected explicitly in middleware)
  });
};

// =====================================================
// PUT /api/user/profile
// =====================================================
export const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (name) {
      await pool.execute("UPDATE users SET name = ? WHERE id = ?", [name, req.user.id]);
    }

    const [rows] = await pool.execute(
      "SELECT id, name, email, role, is2FA, created_at FROM users WHERE id = ? LIMIT 1",
      [req.user.id]
    );

    return res.status(200).json({ success: true, message: "Profile updated", data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// PUT /api/user/change-password
// =====================================================
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const [rows] = await pool.execute("SELECT password FROM users WHERE id = ? LIMIT 1", [req.user.id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const isMatch = await bcrypt.compare(currentPassword, rows[0].password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Current password is incorrect" });
    }

    const strength = validatePasswordStrength(newPassword);
    if (!strength.valid) {
      return res.status(400).json({ success: false, message: strength.message });
    }

    const hashed = await bcrypt.hash(newPassword, 12);
    await pool.execute("UPDATE users SET password = ? WHERE id = ?", [hashed, req.user.id]);

    return res.status(200).json({ success: true, message: "Password changed successfully" });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// GET /api/user/login-history
// =====================================================
export const getLoginHistory = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      "SELECT ip_address, user_agent, status, created_at FROM login_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 20",
      [req.user.id]
    );
    return res.status(200).json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};
