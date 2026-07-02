import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";
const COOKIE_DAYS = Number(process.env.JWT_COOKIE_EXPIRES_DAYS || 1);

/**
 * Generate a signed JWT containing only non-sensitive claims.
 */
export const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

export const verifyToken = (token) => {
  return jwt.verify(token, JWT_SECRET);
};

/**
 * Attach the JWT to the response as an HttpOnly, Secure, SameSite cookie.
 * HttpOnly -> not accessible via JS (mitigates XSS token theft)
 * Secure   -> only sent over HTTPS in production
 * SameSite -> mitigates CSRF
 */
export const sendTokenCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: COOKIE_DAYS * 24 * 60 * 60 * 1000,
    path: "/",
  });
};

export const clearTokenCookie = (res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  });
};
