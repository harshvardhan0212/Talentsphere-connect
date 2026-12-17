import { useEffect, useState } from "react";
import FormField from "../components/FormField";
import ProfileImageUpload from "../components/ProfileImageUpload";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import toast from "react-hot-toast";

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

  // AI Profile Analyzer state
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [analyzingProfile, setAnalyzingProfile] = useState(false);

  // AI Description Generator state
  const [showDescriptionGenerator, setShowDescriptionGenerator] = useState(false);
  const [draftInput, setDraftInput] = useState("");
  const [targetSkill, setTargetSkill] = useState("");
  const [generatingDesc, setGeneratingDesc] = useState(false);
  const [generatedOptions, setGeneratedOptions] = useState(null);
  const [selectedDescType, setSelectedDescType] = useState("professional");
  const [editableDesc, setEditableDesc] = useState("");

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
              "Unable to load your profile."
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
      toast.success("Profile updated successfully!");

      // Refresh analysis if active
      if (aiAnalysis) {
        handleAnalyzeProfile();
      }
    } catch (requestError) {
      const response = requestError.response?.data;
      setError(
        response?.errors?.join(", ") ||
          response?.message ||
          "Unable to update your profile."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // 4. AI Profile Analyzer Trigger
  const handleAnalyzeProfile = async () => {
    setAnalyzingProfile(true);
    try {
      const { data } = await api.post("/ai/analyze-profile", {
        fullName: form.fullName,
        college: form.college,
        branch: form.branch,
        year: form.year,
        skillsOffered: parseSkills(form.skillsOffered),
        skillsWanted: parseSkills(form.skillsWanted),
        bio: form.bio,
      });
      setAiAnalysis(data.analysis);
      toast.success("Profile analysis ready!");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Analysis failed");
    } finally {
      setAnalyzingProfile(false);
    }
  };

  // 5. AI Skill Description Generator Trigger
  const handleGenerateDescription = async () => {
    if (!draftInput.trim()) {
      toast.error("Please enter a short rough note first");
      return;
    }

    setGeneratingDesc(true);
    try {
      const { data } = await api.post("/ai/generate-description", {
        draft: draftInput.trim(),
        skillName: targetSkill.trim(),
      });
      setGeneratedOptions(data.descriptions);
      setEditableDesc(data.descriptions.professional);
      setSelectedDescType("professional");
      toast.success("AI descriptions generated!");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to generate description");
    } finally {
      setGeneratingDesc(false);
    }
  };

  const handleApplyDescription = () => {
    if (!editableDesc.trim()) return;
    setForm((prev) => ({
      ...prev,
      bio: editableDesc.trim(),
    }));
    setShowDescriptionGenerator(false);
    toast.success("Description inserted into Bio! Remember to click 'Save changes' below.");
  };

  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          await updateProfile({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });

          toast.success("Location saved successfully");
        } catch (error) {
          console.error(error);
          toast.error("Failed to save location");
        }
      },
      () => {
        toast.error("Location permission denied");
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
    <div className="space-y-8">
      <div className="grid gap-7 lg:grid-cols-[0.34fr_0.66fr]">
        {/* Left Sidebar Profile Overview */}
        <aside className="self-start rounded-3xl bg-ink p-7 text-white space-y-6">
          <div>
            <ProfileImageUpload
              currentImage={user.profilePic}
              initials={initials}
              name={user.fullName}
              onUpload={uploadProfileImage}
            />
            <h1 className="mt-6 text-2xl font-black">{user.fullName}</h1>
            <p className="mt-1 text-sm text-white/50">{user.email}</p>
          </div>

          <div className="border-t border-white/10 pt-5 text-sm leading-6 text-white/60">
            <p>{user.college || "College not added"}</p>
            <p>
              {[user.branch, user.year ? `Year ${user.year}` : ""]
                .filter(Boolean)
                .join(" | ") || "Academic details not added"}
            </p>

            {user.location?.coordinates && (
              <p className="mt-2 text-xs text-mint">
                📍 Location registered ({user.location.coordinates[1].toFixed(2)},{" "}
                {user.location.coordinates[0].toFixed(2)})
              </p>
            )}
          </div>

          {user.bio && (
            <div className="border-t border-white/10 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-white/40 mb-1">
                Bio
              </p>
              <p className="text-sm leading-6 text-white/70">{user.bio}</p>
            </div>
          )}

          {/* Trigger AI Profile Analyzer */}
          <div className="border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={handleAnalyzeProfile}
              disabled={analyzingProfile}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-coral/90 px-4 py-3 text-sm font-bold text-white transition hover:bg-coral disabled:opacity-50"
            >
              <span>✨</span>
              {analyzingProfile ? "Analyzing..." : "Analyze Profile with AI"}
            </button>
          </div>
        </aside>

        {/* Right Section: Form and AI Tools */}
        <div className="space-y-6">
          {/* 4. AI Profile Analyzer Results Display */}
          {aiAnalysis && (
            <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-soft sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-coral">
                    <span>✨</span> AI Profile Audit
                  </div>
                  <h3 className="text-xl font-black mt-1">Profile Strength & Advice</h3>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-2xl font-black text-ink">
                      {aiAnalysis.score}
                    </span>
                    <span className="text-xs font-bold text-ink/50">/100</span>
                  </div>
                  <div className="h-10 w-10 rounded-full border-4 border-mint flex items-center justify-center text-xs font-black text-ink">
                    {aiAnalysis.score}%
                  </div>
                </div>
              </div>

              <p className="text-sm text-ink/75 leading-relaxed bg-cream/40 p-3.5 rounded-xl">
                {aiAnalysis.summary}
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Strengths */}
                <div className="rounded-2xl bg-emerald-50/50 border border-emerald-200 p-4 space-y-2">
                  <p className="text-xs font-black uppercase tracking-wider text-emerald-800">
                    ✓ Verified Strengths
                  </p>
                  <ul className="text-xs text-emerald-900 space-y-1.5">
                    {aiAnalysis.strengths?.map((str, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="font-bold">•</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Suggestions */}
                <div className="rounded-2xl bg-amber-50/50 border border-amber-200 p-4 space-y-2">
                  <p className="text-xs font-black uppercase tracking-wider text-amber-800">
                    ⚡ High-Impact Suggestions
                  </p>
                  <ul className="text-xs text-amber-900 space-y-1.5">
                    {aiAnalysis.suggestions?.map((sug, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="font-bold">→</span>
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="text-xs text-ink/40 text-center italic">
                * Note: AI suggestions are recommendations only. Your profile is never automatically changed without your confirmation.
              </p>
            </div>
          )}

          {/* Edit Profile Form */}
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

            <form onSubmit={handleSubmit} className="mt-8 grid gap-5 sm:grid-cols-2">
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
                placeholder="React, JavaScript, Guitar, Public speaking"
              />

              <FormField
                label="Skills wanted"
                name="skillsWanted"
                className="sm:col-span-2"
                value={form.skillsWanted}
                onChange={handleChange}
                placeholder="Python, Figma, Machine Learning, Photography"
              />

              {/* 5. AI Skill Description Generator Modal/Box */}
              <div className="sm:col-span-2 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-ink">Bio</label>
                  <button
                    type="button"
                    onClick={() => setShowDescriptionGenerator(!showDescriptionGenerator)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-coral hover:underline"
                  >
                    <span>✨</span>
                    {showDescriptionGenerator ? "Hide AI Helper" : "Generate / Polish Bio with AI"}
                  </button>
                </div>

                {showDescriptionGenerator && (
                  <div className="rounded-2xl border border-coral/30 bg-coral/5 p-4 space-y-3 mb-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-coral">
                      ✨ AI Bio & Skill Description Generator
                    </p>
                    <p className="text-xs text-ink/70">
                      Enter rough notes (e.g. "I know React and have made two projects") and AI will craft a polished, professional description for you. You can review and edit it before saving!
                    </p>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={draftInput}
                        onChange={(e) => setDraftInput(e.target.value)}
                        placeholder="Rough notes: e.g. I know React and built 2 full-stack apps"
                        className="flex-1 rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-xs outline-none focus:border-coral"
                      />
                      <input
                        type="text"
                        value={targetSkill}
                        onChange={(e) => setTargetSkill(e.target.value)}
                        placeholder="Target skill (e.g. React)"
                        className="sm:w-36 rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-xs outline-none focus:border-coral"
                      />
                      <button
                        type="button"
                        onClick={handleGenerateDescription}
                        disabled={generatingDesc}
                        className="rounded-xl bg-coral px-4 py-2 text-xs font-bold text-white transition hover:bg-coral/90 disabled:opacity-50 shrink-0"
                      >
                        {generatingDesc ? "Generating..." : "Generate Options"}
                      </button>
                    </div>

                    {generatedOptions && (
                      <div className="space-y-3 pt-2 border-t border-coral/20">
                        <div className="flex gap-2">
                          {["professional", "concise", "detailed"].map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => {
                                setSelectedDescType(type);
                                setEditableDesc(generatedOptions[type]);
                              }}
                              className={`rounded-lg px-3 py-1 text-xs font-bold capitalize transition ${
                                selectedDescType === type
                                  ? "bg-coral text-white"
                                  : "bg-white border border-ink/15 text-ink/70 hover:text-ink"
                              }`}
                            >
                              {type}
                            </button>
                          ))}
                        </div>

                        <textarea
                          rows="3"
                          value={editableDesc}
                          onChange={(e) => setEditableDesc(e.target.value)}
                          className="w-full rounded-xl border border-ink/15 bg-white p-3 text-xs leading-relaxed outline-none focus:border-coral"
                        />

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={handleApplyDescription}
                            className="rounded-xl bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-ink/90 transition"
                          >
                            ✓ Use This in Bio
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <textarea
                  name="bio"
                  rows="4"
                  maxLength="500"
                  value={form.bio}
                  onChange={handleChange}
                  placeholder="Tell other students about yourself, your learning goals, and experience."
                  className="w-full rounded-xl border border-ink/15 bg-cream/20 p-3.5 text-sm outline-none transition focus:border-coral focus:bg-white"
                />
              </div>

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
      </div>
    </div>
  );
}
