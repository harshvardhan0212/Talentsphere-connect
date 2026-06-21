import { Router } from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
  getNotifications,
  markAsRead,
} from "../controllers/notificationController.js";

const router = Router();

router.use(protect);

router.get("/", getNotifications);

router.put("/:id/read", markAsRead);

export default router;