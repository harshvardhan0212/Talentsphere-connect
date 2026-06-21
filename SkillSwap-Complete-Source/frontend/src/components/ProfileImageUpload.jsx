import { useEffect, useState } from "react";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export default function ProfileImageUpload({
  currentImage,
  initials,
  name,
  onUpload,
}) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(
    () => () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    },
    [preview],
  );

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];
    setMessage("");
    setError("");

    if (!selectedFile) {
      return;
    }

    if (!ALLOWED_TYPES.has(selectedFile.type)) {
      setError("Choose a JPEG, PNG, WebP, or GIF image.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("Profile image cannot exceed 5 MB.");
      event.target.value = "";
      return;
    }

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Select an image before uploading.");
      return;
    }

    setUploading(true);
    setMessage("");
    setError("");

    try {
      const data = await onUpload(file);
      setMessage(data.message);
      setFile(null);
      setPreview("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to upload the profile image.",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      {preview || currentImage ? (
        <img
          src={preview || currentImage}
          alt={`${name}'s profile`}
          className="h-28 w-28 rounded-2xl object-cover"
        />
      ) : (
        <div className="grid h-28 w-28 place-items-center rounded-2xl bg-coral text-2xl font-black">
          {initials}
        </div>
      )}

      <div className="mt-5">
        <label
          htmlFor="profile-image"
          className="inline-flex cursor-pointer rounded-lg border border-white/20 px-3 py-2 text-sm font-semibold text-white transition hover:border-mint hover:text-mint"
        >
          Choose image
        </label>
        <input
          id="profile-image"
          name="profileImage"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileChange}
          className="sr-only"
        />

        {file && (
          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading}
            className="ml-2 rounded-lg bg-coral px-3 py-2 text-sm font-semibold text-white transition hover:bg-coral/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>
        )}
      </div>

      <p className="mt-3 text-xs leading-5 text-white/45">
        JPEG, PNG, WebP, or GIF. Maximum 5 MB.
      </p>
      {message && (
        <p role="status" className="mt-3 text-xs font-semibold text-mint">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-xs font-semibold text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
