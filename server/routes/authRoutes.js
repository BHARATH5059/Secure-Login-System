import express from "express";
import {
  register,
  login,
  logout,
  setup2FA,
  verify2FA,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { loginLimiter, registerLimiter } from "../middleware/rateLimiter.js";
import {
  registerValidationRules,
  loginValidationRules,
  handleValidationErrors,
} from "../middleware/validationMiddleware.js";

const router = express.Router();

router.post("/register", registerLimiter, registerValidationRules, handleValidationErrors, register);
router.post("/login", loginLimiter, loginValidationRules, handleValidationErrors, login);
router.post("/logout", logout);

// 2FA (requires authentication)
router.post("/2fa/setup", protect, setup2FA);
router.post("/2fa/verify", protect, verify2FA);

export default router;
