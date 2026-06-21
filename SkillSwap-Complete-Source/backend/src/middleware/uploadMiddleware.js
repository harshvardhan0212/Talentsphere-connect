import multer from "multer";
import ApiError from "../utils/ApiError.js";

const allowedImageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
  if (!allowedImageTypes.has(file.mimetype)) {
    return callback(
      new ApiError(400, "Only JPEG, PNG, WebP, and GIF images are allowed"),
    );
  }

  callback(null, true);
};

export const uploadProfileImage = multer({
  storage,
  fileFilter,
  limits: {
    files: 1,
    fileSize: 5 * 1024 * 1024,
  },
}).single("profileImage");
