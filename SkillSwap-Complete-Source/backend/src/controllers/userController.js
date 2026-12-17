import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

// Get all users
export const getAllUsers = asyncHandler(
  async (req, res) => {
    const users = await User.find({
      _id: { $ne: req.user._id },
      fullName: { $ne: "" },
    })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  }
);

// Search users by skill
export const searchUsersBySkill = asyncHandler(
  async (req, res) => {
    const { skill } = req.query;

    if (!skill) {
      return res.status(400).json({
        success: false,
        message: "Skill is required",
      });
    }

    const users = await User.find({
      _id: { $ne: req.user._id },
      skillsOffered: {
        $regex: skill,
        $options: "i",
      },
    }).select("-password");

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  }
);

// Get nearby users
export const getNearbyUsers = asyncHandler(
  async (req, res) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);

    if (
      req.query.lat === undefined ||
      req.query.lng === undefined ||
      Number.isNaN(lat) ||
      Number.isNaN(lng)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid lat and lng query parameters are required",
      });
    }

    const users = await User.find({
      _id: { $ne: req.user._id },
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [lng, lat],
          },
          $maxDistance: 50000,
        },
      },
    }).select("-password");

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  }
);