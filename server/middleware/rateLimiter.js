import rateLimit from "express-rate-limit";

// Protects /api/auth/login against brute force attacks:
// Max 5 attempts per IP every 15 minutes.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
  handler: (req, res, _next, options) => {
    res.status(429).json(options.message);
  },
});

// Slightly looser limiter for registration to deter automated sign-up abuse.
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many accounts created from this IP. Please try again later.",
  },
});

// General API limiter as a defense-in-depth layer.
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
