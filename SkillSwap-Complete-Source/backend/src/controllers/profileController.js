import cloudinary, {
  validateCloudinaryConfig,
} from "../config/cloudinary.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const PROFILE_FIELDS = [
  "fullName",
  "college",
  "branch",
  "year",
  "bio",
  "skillsOffered",
  "skillsWanted",
];

export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    profile: req.user,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  if (
    Object.prototype.hasOwnProperty.call(req.body, "fullName") &&
    !req.body.fullName?.trim()
  ) {
    throw new ApiError(400, "Name cannot be empty");
  }

  if (
    Object.prototype.hasOwnProperty.call(req.body, "year") &&
    req.body.year !== "" &&
    req.body.year !== null
  ) {
    const year = Number(req.body.year);

    if (!Number.isInteger(year) || year < 1 || year > 8) {
      throw new ApiError(400, "Year must be a whole number between 1 and 8");
    }
  }

  for (const field of PROFILE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      req.user[field] = req.body[field];
    }
  }

  if (req.body.year === "" || req.body.year === null) {
    req.user.year = null;
  }


  if (req.body.latitude && req.body.longitude) {
  req.user.location = {
    type: "Point",
    coordinates: [
      Number(req.body.longitude),
      Number(req.body.latitude),
    ],
  };
}

  const profile = await req.user.save();

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    profile,
  });
});

const uploadImageBuffer = (buffer, userId) =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        public_id: `skillswap/profile-images/${userId}`,
        overwrite: true,
        invalidate: true,
        resource_type: "image",
        transformation: [
          {
            width: 500,
            height: 500,
            crop: "fill",
            gravity: "auto",
          },
          {
            quality: "auto",
            fetch_format: "auto",
          },
        ],
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(result);
      },
    );

    uploadStream.end(buffer);
  });

export const uploadProfileImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Select a profile image to upload");
  }

  validateCloudinaryConfig();

  let uploadResult;
  try {
    uploadResult = await uploadImageBuffer(req.file.buffer, req.user._id);
  } catch (error) {
    throw new ApiError(
      502,
      error.message || "Cloudinary could not upload the profile image",
    );
  }

  req.user.profilePic = uploadResult.secure_url;
  const profile = await req.user.save();

  res.status(200).json({
    success: true,
    message: "Profile image uploaded successfully",
    profile,
  });
});
