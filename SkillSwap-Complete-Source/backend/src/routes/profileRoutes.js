import { Router } from "express";
import {
  getProfile,
  uploadProfileImage,
  updateProfile,
} from "../controllers/profileController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadProfileImage as profileImageMiddleware } from "../middleware/uploadMiddleware.js";

const router = Router();

router.use(protect);
router.get("/", getProfile);
router.put("/", updateProfile);
router.post("/image", profileImageMiddleware, uploadProfileImage);

export default router;
