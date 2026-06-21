import Message from "../models/Message.js";
import SkillRequest from "../models/SkillRequest.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

export const sendMessage = asyncHandler(async (req, res) => {
  const { receiverId, text } = req.body;

  if (!receiverId || !text?.trim()) {
    throw new ApiError(
      400,
      "receiverId and text are required",
    );
  }

  if (receiverId === String(req.user._id)) {
    throw new ApiError(
      400,
      "You cannot message yourself",
    );
  }

  const acceptedRequest =
    await SkillRequest.findOne({
      status: "accepted",
      $or: [
        {
          sender: req.user._id,
          receiver: receiverId,
        },
        {
          sender: receiverId,
          receiver: req.user._id,
        },
      ],
    });

  if (!acceptedRequest) {
    throw new ApiError(
      403,
      "Chat is allowed only after request acceptance",
    );
  }

  const message = await Message.create({
    sender: req.user._id,
    receiver: receiverId,
    text: text.trim(),
  });

  res.status(201).json({
    success: true,
    message,
  });
});

export const getConversation = asyncHandler(async (req, res) => {
  const otherUserId = req.params.userId;

  if (!otherUserId) {
    throw new ApiError(
      400,
      "User ID is required",
    );
  }

  const acceptedRequest =
    await SkillRequest.findOne({
      status: "accepted",
      $or: [
        {
          sender: req.user._id,
          receiver: otherUserId,
        },
        {
          sender: otherUserId,
          receiver: req.user._id,
        },
      ],
    });

  if (!acceptedRequest) {
    throw new ApiError(
      403,
      "Chat is allowed only after request acceptance",
    );
  }

  const messages = await Message.find({
    $or: [
      {
        sender: req.user._id,
        receiver: otherUserId,
      },
      {
        sender: otherUserId,
        receiver: req.user._id,
      },
    ],
  })
    .populate(
      "sender receiver",
      "fullName profilePic",
    )
    .sort({ createdAt: 1 });

  res.status(200).json({
    success: true,
    count: messages.length,
    messages,
  });
});