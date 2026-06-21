import { Router } from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
  addReview,
  getUserReviews,
} from "../controllers/reviewController.js";

const router = Router();

router.use(protect);

router.post("/:userId", addReview);

router.get(
  "/:userId",
  getUserReviews
);

export default router;