import bcrypt from "bcryptjs";
import speakeasy from "speakeasy";
import QRCode from "qrcode";
import pool from "../config/db.js";
import { generateToken, sendTokenCookie, clearTokenCookie } from "../utils/jwt.js";

const SALT_ROUNDS = 12;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_TIME_MINUTES = 15;

const recordLoginHistory = async (userId, ip, userAgent, status) => {
  try {
    await pool.execute(
      "INSERT INTO login_history (user_id, ip_address, user_agent, status) VALUES (?, ?, ?, ?)",
      [userId, ip, userAgent, status]
    );
  } catch (e) {
    // Audit logging failures should never break the auth flow.
    console.error("Failed to record login history:", e.message);
  }
};

// =====================================================
// POST /api/auth/register
// =====================================================
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check uniqueness via parameterized query (SQL-injection safe).
    const [existing] = await pool.execute("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: "An account with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const [result] = await pool.execute(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashedPassword]
    );

    return res.status(201).json({
      success: true,
      message: "Account created successfully. You can now log in.",
      data: { id: result.insertId, name, email },
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// POST /api/auth/login
// =====================================================
export const login = async (req, res, next) => {
  try {
    const { email, password, otp } = req.body;
    const ip = req.ip;
    const userAgent = req.headers["user-agent"] || "unknown";

    const [rows] = await pool.execute(
      "SELECT id, name, email, password, role, is2FA, twoFASecret, failed_login_attempts, account_locked_until, created_at FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    // Always respond with a generic message to avoid user enumeration.
    const genericFail = () => res.status(401).json({ success: false, message: "Invalid email or password" });

    if (rows.length === 0) return genericFail();

    const user = rows[0];

    // Account lock check
    if (user.account_locked_until && new Date(user.account_locked_until) > new Date()) {
      const minsLeft = Math.ceil((new Date(user.account_locked_until) - new Date()) / 60000);
      return res.status(423).json({
        success: false,
        message: `Account locked due to repeated failed attempts. Try again in ${minsLeft} minute(s).`,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      const attempts = user.failed_login_attempts + 1;
      let lockUntil = null;
      if (attempts >= MAX_FAILED_ATTEMPTS) {
        lockUntil = new Date(Date.now() + LOCK_TIME_MINUTES * 60 * 1000);
      }
      await pool.execute(
        "UPDATE users SET failed_login_attempts = ?, account_locked_until = ? WHERE id = ?",
        [attempts, lockUntil, user.id]
      );
      await recordLoginHistory(user.id, ip, userAgent, "FAILED");
      return genericFail();
    }

    // 2FA check
    if (user.is2FA) {
      if (!otp) {
        return res.status(200).json({ success: true, requires2FA: true, message: "Enter your 2FA code to continue" });
      }
      const verified = speakeasy.totp.verify({
        secret: user.twoFASecret,
        encoding: "base32",
        token: otp,
        window: 1,
      });
      if (!verified) {
        await recordLoginHistory(user.id, ip, userAgent, "FAILED");
        return res.status(401).json({ success: false, message: "Invalid 2FA code" });
      }
    }

    // Successful login: reset failed attempts, update last login info
    await pool.execute(
      "UPDATE users SET failed_login_attempts = 0, account_locked_until = NULL, last_login_at = NOW(), last_login_ip = ? WHERE id = ?",
      [ip, user.id]
    );
    await recordLoginHistory(user.id, ip, userAgent, "SUCCESS");

    const token = generateToken(user);
    sendTokenCookie(res, token);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
      },
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// POST /api/auth/logout
// =====================================================
export const logout = async (req, res) => {
  clearTokenCookie(res);
  return res.status(200).json({ success: true, message: "Logged out successfully" });
};

// =====================================================
// POST /api/auth/2fa/setup  (protected)
// =====================================================
export const setup2FA = async (req, res, next) => {
  try {
    const secret = speakeasy.generateSecret({
      name: `${process.env.TWO_FA_APP_NAME || "SecureLoginSystem"} (${req.user.email})`,
    });

    await pool.execute("UPDATE users SET twoFASecret = ? WHERE id = ?", [secret.base32, req.user.id]);

    const qrCodeDataUrl = await QRCode.toDataURL(secret.otpauth_url);

    return res.status(200).json({
      success: true,
      message: "Scan this QR code with Google Authenticator, then verify to enable 2FA",
      data: { qrCode: qrCodeDataUrl },
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// POST /api/auth/2fa/verify  (protected)
// =====================================================
export const verify2FA = async (req, res, next) => {
  try {
    const { otp } = req.body;
    const [rows] = await pool.execute("SELECT twoFASecret FROM users WHERE id = ? LIMIT 1", [req.user.id]);
    if (!rows.length || !rows[0].twoFASecret) {
      return res.status(400).json({ success: false, message: "2FA setup not initiated" });
    }

    const verified = speakeasy.totp.verify({
      secret: rows[0].twoFASecret,
      encoding: "base32",
      token: otp,
      window: 1,
    });

    if (!verified) {
      return res.status(400).json({ success: false, message: "Invalid OTP code" });
    }

    await pool.execute("UPDATE users SET is2FA = TRUE WHERE id = ?", [req.user.id]);
    return res.status(200).json({ success: true, message: "Two-factor authentication enabled" });
  } catch (err) {
    next(err);
  }
};
