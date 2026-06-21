import { Router } from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
  sendMessage,
  getConversation,
} from "../controllers/messageController.js";

const router = Router();

router.use(protect);

router.post("/", sendMessage);

router.get("/:userId", getConversation);

export default router;