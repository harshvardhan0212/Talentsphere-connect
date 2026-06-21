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
    try {
      const { lat, lng } = req.query;

      console.log("========== NEARBY DEBUG ==========");
      console.log("Current User:", req.user._id);
      console.log("Lat:", lat);
      console.log("Lng:", lng);

      const users = await User.find({
        _id: { $ne: req.user._id },
        location: {
          $near: {
            $geometry: {
              type: "Point",
              coordinates: [
                Number(lng),
                Number(lat),
              ],
            },
            $maxDistance: 50000,
          },
        },
      }).select("-password");

      console.log(
        "Nearby Users Found:",
        users.length
      );

      console.log(users);

      res.status(200).json({
        success: true,
        count: users.length,
        users,
      });
    } catch (error) {
      console.log(
        "========== NEARBY ERROR =========="
      );

      console.log(error);

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);