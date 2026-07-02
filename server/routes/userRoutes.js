import express from "express";
import {
  getProfile,
  updateProfile,
  changePassword,
  getLoginHistory,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { profileUpdateValidationRules, handleValidationErrors } from "../middleware/validationMiddleware.js";

const router = express.Router();

router.use(protect); // every route below requires a valid JWT

router.get("/profile", getProfile);
router.put("/profile", profileUpdateValidationRules, handleValidationErrors, updateProfile);
router.put("/change-password", changePassword);
router.get("/login-history", getLoginHistory);

export default router;
