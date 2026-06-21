import Review from "../models/Review.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

// Add Review
export const addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  const { userId } = req.params;

  if (!userId || !rating) {
    throw new ApiError(
      400,
      "userId and rating are required"
    );
  }

  if (userId === String(req.user._id)) {
    throw new ApiError(
      400,
      "You cannot review yourself"
    );
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(
      404,
      "User not found"
    );
  }

  // Check if already reviewed
  const existingReview = await Review.findOne({
    reviewer: req.user._id,
    user: userId,
  });

  if (existingReview) {
    throw new ApiError(
      400,
      "You have already reviewed this user"
    );
  }

  const review = await Review.create({
    reviewer: req.user._id,
    user: userId,
    rating,
    comment,
  });

  // Recalculate rating
  const reviews = await Review.find({
    user: userId,
  });

  const totalRating = reviews.reduce(
    (sum, review) => sum + review.rating,
    0
  );

  user.rating = totalRating / reviews.length;
  user.reviewsCount = reviews.length;

  await user.save();

  res.status(201).json({
    success: true,
    message: "Review added successfully",
    review,
  });
});

// Get Reviews of User
export const getUserReviews = asyncHandler(
  async (req, res) => {
    const reviews = await Review.find({
      user: req.params.userId,
    })
      .populate(
        "reviewer",
        "fullName profilePic"
      )
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  }
);