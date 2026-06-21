import { Router } from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
  sendRequest,
  getMyRequests,
  getSentRequests,
  acceptRequest,
  rejectRequest,
} from "../controllers/requestController.js";

const router = Router();

router.use(protect);

router.post("/", sendRequest);

router.get("/", getMyRequests);

router.get("/sent", getSentRequests);

router.put(
  "/:id/accept",
  acceptRequest,
);

router.put(
  "/:id/reject",
  rejectRequest,
);

export default router;