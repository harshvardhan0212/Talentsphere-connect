import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getAllUsers,
  searchUsersBySkill,
  getNearbyUsers,
} from "../controllers/userController.js";

const router = Router();

router.use(protect);

router.get("/", getAllUsers);

router.get("/search", searchUsersBySkill);

router.get("/nearby", getNearbyUsers);

export default router;