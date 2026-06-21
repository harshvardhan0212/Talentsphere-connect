import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import generateToken from "../utils/generateToken.js";

const normalizeEmail = (email) => email?.trim().toLowerCase();

const sendAuthResponse = (res, statusCode, message, user) => {
  res.status(statusCode).json({
    success: true,
    message,
    token: generateToken(user._id),
    user,
  });
};

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, college, branch, year } = req.body;

  if (!fullName?.trim() || !email?.trim() || !password) {
    throw new ApiError(400, "Full name, email, and password are required");
  }

  if (password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters");
  }

  const normalizedEmail = normalizeEmail(email);
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const user = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    password,
    college,
    branch,
    year: year === "" || year === undefined ? null : Number(year),
  });

  sendAuthResponse(res, 201, "Account created successfully", user);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const user = await User.findOne({
    email: normalizeEmail(email),
  }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  user.password = undefined;
  sendAuthResponse(res, 200, "Logged in successfully", user);
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});
