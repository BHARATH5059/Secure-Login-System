import { verifyToken } from "../utils/jwt.js";
import pool from "../config/db.js";

/**
 * Protects routes by requiring a valid JWT, read from the HttpOnly cookie
 * (falls back to Authorization: Bearer header for API clients/tests).
 */
export const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.token;

    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: "Not authenticated. Please log in." });
    }

    const decoded = verifyToken(token);

    const [rows] = await pool.execute(
      "SELECT id, name, email, role, is2FA, created_at FROM users WHERE id = ? LIMIT 1",
      [decoded.id]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "User no longer exists" });
    }

    req.user = rows[0];
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, message: "Session expired. Please log in again." });
    }
    return res.status(401).json({ success: false, message: "Invalid authentication token" });
  }
};

/**
 * Role-based access control. Usage: restrictTo("admin")
 */
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "You do not have permission to perform this action" });
    }
    next();
  };
};
