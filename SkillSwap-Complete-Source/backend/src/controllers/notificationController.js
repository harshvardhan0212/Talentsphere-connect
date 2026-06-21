import Notification from "../models/Notification.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getNotifications =
  asyncHandler(async (req, res) => {

    console.log(
      "Logged In User:",
      req.user._id
    );

    const notifications =
      await Notification.find({
        user: req.user._id,
      }).sort({
        createdAt: -1,
      });

    console.log(
      "Notifications Found:",
      notifications.length
    );

    console.log(
      notifications
    );

    res.status(200).json({
      success: true,
      notifications,
    });
  });

export const markAsRead =
  asyncHandler(async (req, res) => {

    await Notification.findByIdAndUpdate(
      req.params.id,
      {
        read: true,
      }
    );

    res.status(200).json({
      success: true,
    });
  });