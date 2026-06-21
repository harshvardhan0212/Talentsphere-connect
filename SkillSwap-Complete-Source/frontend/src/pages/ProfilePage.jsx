import { useEffect, useState } from "react";
import FormField from "../components/FormField";
import ProfileImageUpload from "../components/ProfileImageUpload";
import { useAuth } from "../context/AuthContext";

const createFormState = (profile) => ({
  fullName: profile.fullName || "",
  college: profile.college || "",
  branch: profile.branch || "",
  year: profile.year || "",
  bio: profile.bio || "",
  skillsOffered: (profile.skillsOffered || []).join(", "),
  skillsWanted: (profile.skillsWanted || []).join(", "),
});

const parseSkills = (value) =>
  value
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

export default function ProfilePage() {
  const { user, getProfile, updateProfile, uploadProfileImage } = useAuth();
  const [form, setForm] = useState(() => createFormState(user));
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const profile = await getProfile();

        if (active) {
          setForm(createFormState(profile));
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your profile.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [getProfile]);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {

    
    event.preventDefault();
    setMessage("");
    setError("");
    setSubmitting(true);

    try {
      const data = await updateProfile({
        fullName: form.fullName.trim(),
        college: form.college.trim(),
        branch: form.branch.trim(),
        year: form.year ? Number(form.year) : null,
        bio: form.bio.trim(),
        skillsOffered: parseSkills(form.skillsOffered),
        skillsWanted: parseSkills(form.skillsWanted),
      });

      setForm(createFormState(data.profile));
      setMessage(data.message);
    } catch (requestError) {
      const response = requestError.response?.data;
      setError(
        response?.errors?.join(", ") ||
          response?.message ||
          "Unable to update your profile.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getLocation = () => {
  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        await updateProfile({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });

        alert("Location saved successfully");
      } catch (error) {
        console.error(error);
        alert("Failed to save location");
      }
    },
    () => {
      alert("Location permission denied");
    }
  );
};

  const initials = user.fullName
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (loading) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <div
          className="h-10 w-10 animate-spin rounded-full border-4 border-mint border-t-ink"
          aria-label="Loading profile"
        />
      </div>
    );
  }

  return (
    <div className="grid gap-7 lg:grid-cols-[0.34fr_0.66fr]">
      <aside className="self-start rounded-3xl bg-ink p-7 text-white">
        <ProfileImageUpload
          currentImage={user.profilePic}
          initials={initials}
          name={user.fullName}
          onUpload={uploadProfileImage}
        />
        <h1 className="mt-6 text-2xl font-black">{user.fullName}</h1>
        <p className="mt-1 text-sm text-white/50">{user.email}</p>

        <div className="mt-7 border-t border-white/10 pt-6 text-sm leading-6 text-white/60">
          <p>{user.college || "College not added"}</p>
          <p>
            {[user.branch, user.year ? `Year ${user.year}` : ""]
              .filter(Boolean)
              .join(" | ") || "Academic details not added"}
          </p>

        {user.location?.coordinates && (
  <p className="mt-2 text-sm">
    📍 Latitude: {user.location.coordinates[1]}
    <br />
    📍 Longitude: {user.location.coordinates[0]}
  </p>
)}

        </div>

        {user.bio && (
          <p className="mt-6 border-t border-white/10 pt-6 text-sm leading-6 text-white/70">
            {user.bio}
          </p>
        )}
      </aside>

      <section className="rounded-3xl border border-ink/10 bg-white p-6 shadow-soft sm:p-9">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-coral">
          Edit profile
        </p>
        <h2 className="mt-3 text-3xl font-black tracking-tight">
          Share what you know and want to learn
        </h2>
        <p className="mt-3 text-sm leading-6 text-ink/55">
          Separate multiple skills with commas.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 grid gap-5 sm:grid-cols-2"
        >
          {message && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 sm:col-span-2"
            >
              {message}
            </div>
          )}
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2"
            >
              {error}
            </div>
          )}

          <FormField
            label="Name"
            name="fullName"
            required
            minLength="2"
            maxLength="80"
            value={form.fullName}
            onChange={handleChange}
          />
          <FormField
            label="College"
            name="college"
            maxLength="120"
            value={form.college}
            onChange={handleChange}
            placeholder="Your college"
          />
          <FormField
            label="Branch"
            name="branch"
            maxLength="80"
            value={form.branch}
            onChange={handleChange}
            placeholder="Computer Science"
          />
          <FormField
            label="Year"
            name="year"
            as="select"
            value={form.year}
            onChange={handleChange}
          >
            <option value="">Select year</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((year) => (
              <option key={year} value={year}>
                Year {year}
              </option>
            ))}
          </FormField>
          <FormField
            label="Skills offered"
            name="skillsOffered"
            className="sm:col-span-2"
            value={form.skillsOffered}
            onChange={handleChange}
            placeholder="React, Guitar, Public speaking"
          />
          <FormField
            label="Skills wanted"
            name="skillsWanted"
            className="sm:col-span-2"
            value={form.skillsWanted}
            onChange={handleChange}
            placeholder="Figma, Python, Photography"
          />
          <FormField
            label="Bio"
            name="bio"
            as="textarea"
            rows="5"
            maxLength="500"
            className="sm:col-span-2"
            value={form.bio}
            onChange={handleChange}
            placeholder="Tell other students about yourself and your learning goals."
          />


          <button
  type="button"
  onClick={getLocation}
  className="rounded-xl bg-blue-500 px-5 py-3.5 font-bold text-white transition hover:bg-blue-600 sm:col-span-2"
>
  📍 Enable Location
</button>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-coral px-5 py-3.5 font-bold text-white transition hover:bg-coral/90 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
          >
            {submitting ? "Saving profile..." : "Save changes"}
          </button>
        </form>
      </section>
    </div>
  );
}
