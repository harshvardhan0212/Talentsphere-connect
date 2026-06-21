import SkillRequest from "../models/SkillRequest.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { io } from "../../server.js";

export const sendRequest = asyncHandler(async (req, res) => {
  const { receiverId, skill, message } = req.body;

  if (!receiverId || !skill) {
    throw new ApiError(
      400,
      "receiverId and skill are required"
    );
  }

  if (receiverId === String(req.user._id)) {
    throw new ApiError(
      400,
      "You cannot send a request to yourself"
    );
  }

  const receiver = await User.findById(
    receiverId
  );

  if (!receiver) {
    throw new ApiError(
      404,
      "Receiver not found"
    );
  }

  const request =
    await SkillRequest.create({
      sender: req.user._id,
      receiver: receiverId,
      skill,
      message,
    });

  res.status(201).json({
    success: true,
    request,
  });
});

export const getMyRequests =
  asyncHandler(async (req, res) => {
    const requests =
      await SkillRequest.find({
        receiver: req.user._id,
      })
        .populate(
          "sender",
          "fullName college profilePic skillsOffered"
        )
        .sort({
          createdAt: -1,
        });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  });

export const getSentRequests =
  asyncHandler(async (req, res) => {
    const requests =
      await SkillRequest.find({
        sender: req.user._id,
      })
        .populate(
          "receiver",
          "fullName college profilePic skillsOffered"
        )
        .sort({
          createdAt: -1,
        });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  });

export const acceptRequest =
  asyncHandler(async (req, res) => {
    const request =
      await SkillRequest.findById(
        req.params.id
      );

    if (!request) {
      throw new ApiError(
        404,
        "Request not found"
      );
    }

    if (
      String(request.receiver) !==
      String(req.user._id)
    ) {
      throw new ApiError(
        403,
        "Not authorized"
      );
    }

    request.status = "accepted";

    await request.save();

    // Save notification
    await Notification.create({
      user: request.sender,
      title: "Request Accepted",
      message: `${req.user.fullName} accepted your ${request.skill} request.`,
    });

    // Real-time notification
    const senderSocketId =
      global.onlineUsers?.get(
        String(request.sender)
      );

    if (senderSocketId) {
      io.to(senderSocketId).emit(
        "new-notification",
        {
          title:
            "Request Accepted",
          message: `${req.user.fullName} accepted your ${request.skill} request.`,
        }
      );

      console.log(
        "Real-time notification sent"
      );
    }

    res.status(200).json({
      success: true,
      request,
    });
  });

export const rejectRequest =
  asyncHandler(async (req, res) => {
    const request =
      await SkillRequest.findById(
        req.params.id
      );

    if (!request) {
      throw new ApiError(
        404,
        "Request not found"
      );
    }

    if (
      String(request.receiver) !==
      String(req.user._id)
    ) {
      throw new ApiError(
        403,
        "Not authorized"
      );
    }

    request.status = "rejected";

    await request.save();

    // Save notification
    await Notification.create({
      user: request.sender,
      title: "Request Rejected",
      message: `${req.user.fullName} rejected your ${request.skill} request.`,
    });

    // Real-time notification
    const senderSocketId =
      global.onlineUsers?.get(
        String(request.sender)
      );

    if (senderSocketId) {
      io.to(senderSocketId).emit(
        "new-notification",
        {
          title:
            "Request Rejected",
          message: `${req.user.fullName} rejected your ${request.skill} request.`,
        }
      );

      console.log(
        "Real-time notification sent"
      );
    }

    res.status(200).json({
      success: true,
      request,
    });
  });