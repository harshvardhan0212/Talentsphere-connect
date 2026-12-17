import { useState, useEffect } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const PRESET_GOALS = [
  "Full-Stack Web Developer",
  "Machine Learning Engineer",
  "Data Scientist",
  "UI/UX Product Designer",
  "DevOps & Cloud Engineer",
  "Mobile App Developer (React Native)",
];

export default function AiRoadmapPage() {
  const { user } = useAuth();
  const [goalInput, setGoalInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeRoadmap, setActiveRoadmap] = useState(null);
  const [savedRoadmaps, setSavedRoadmaps] = useState([]);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("generator"); // "generator" | "saved"

  useEffect(() => {
    fetchSavedRoadmaps();
  }, []);

  const fetchSavedRoadmaps = async () => {
    try {
      const { data } = await api.get("/ai/roadmaps");
      setSavedRoadmaps(data.roadmaps || []);
    } catch (err) {
      console.error("Failed to load saved roadmaps", err);
    }
  };

  const handleGenerate = async (selectedGoal) => {
    const goalToRun = (selectedGoal || goalInput).trim();
    if (!goalToRun) {
      toast.error("Please enter or select a learning goal");
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post("/ai/generate-roadmap", {
        goal: goalToRun,
      });
      setActiveRoadmap(data.roadmap);
      setActiveTab("generator");
      toast.success("Personalized learning roadmap generated!");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to generate roadmap");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!activeRoadmap) return;
    setSaving(true);
    try {
      await api.post("/ai/save-roadmap", activeRoadmap);
      toast.success("Roadmap saved to your learning profile!");
      fetchSavedRoadmaps();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Unable to save roadmap");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <section className="relative overflow-hidden rounded-3xl bg-ink px-7 py-10 text-white sm:px-10">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-coral/20" />
        <div className="absolute -bottom-32 right-28 h-64 w-64 rounded-full bg-mint/10" />

        <div className="relative max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-mint">
            ✨ AI Learning Architecture
          </p>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
            Personalized Learning Roadmaps
          </h1>
          <p className="mt-4 max-w-xl text-white/70 leading-relaxed">
            Enter your target career or skill goal. Our AI analyzes what you already know ({user?.skillsOffered?.join(", ") || "your skills"}) and constructs a step-by-step milestone pathway.
          </p>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => setActiveTab("generator")}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                activeTab === "generator"
                  ? "bg-coral text-white"
                  : "bg-white/10 text-white/80 hover:bg-white/20"
              }`}
            >
              Roadmap Generator
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("saved")}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                activeTab === "saved"
                  ? "bg-coral text-white"
                  : "bg-white/10 text-white/80 hover:bg-white/20"
              }`}
            >
              Saved Roadmaps ({savedRoadmaps.length})
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      {activeTab === "generator" && (
        <>
          {/* Input Box & Presets */}
          <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-soft sm:p-8">
            <h2 className="text-xl font-black">What do you want to learn or achieve?</h2>
            <p className="mt-1 text-sm text-ink/60">
              Type your custom ambition or pick a popular pathway below.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleGenerate();
              }}
              className="mt-6 flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="text"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                placeholder="e.g. I want to become a full-stack developer"
                className="flex-1 rounded-xl border border-ink/15 px-4 py-3.5 text-base outline-none transition focus:border-coral focus:ring-1 focus:ring-coral"
              />
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-coral px-6 py-3.5 font-bold text-white transition hover:bg-coral/90 disabled:opacity-50"
              >
                {loading ? "Generating Roadmap..." : "✨ Generate Roadmap"}
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-ink/45">
                Quick Picks:
              </span>
              {PRESET_GOALS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setGoalInput(preset);
                    handleGenerate(preset);
                  }}
                  className="rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-ink/75 transition hover:bg-coral hover:text-white"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Render Active Roadmap */}
          {activeRoadmap && (
            <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-soft sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ink/10 pb-6">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-mint/50 px-3 py-1 text-xs font-black text-ink uppercase tracking-wide">
                    🗺️ Roadmap Target
                  </div>
                  <h2 className="mt-2 text-2xl sm:text-3xl font-black">{activeRoadmap.goal}</h2>
                  <p className="mt-2 text-sm text-ink/70 max-w-3xl leading-relaxed">
                    {activeRoadmap.summary}
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-2 shrink-0">
                  <span className="rounded-xl bg-ink px-4 py-2 text-xs font-bold text-mint">
                    ⏱️ Est. Duration: {activeRoadmap.estimatedDuration || "3-6 months"}
                  </span>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="rounded-xl border border-ink/20 px-4 py-2 text-xs font-bold text-ink transition hover:border-coral hover:text-coral disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "💾 Save to Profile"}
                  </button>
                </div>
              </div>

              {/* Steps Vertical Timeline */}
              <div className="space-y-6 relative before:absolute before:inset-0 before:left-5 before:w-0.5 before:bg-ink/10">
                {activeRoadmap.steps?.map((step, idx) => {
                  const isCompleted = step.status === "completed";
                  const isInProgress = step.status === "in-progress";

                  return (
                    <div key={idx} className="relative flex items-start gap-5 group">
                      {/* Timeline Node Icon */}
                      <div
                        className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-black shadow-sm transition ${
                          isCompleted
                            ? "bg-emerald-500 text-white"
                            : isInProgress
                            ? "bg-coral text-white animate-pulse"
                            : "bg-white border-2 border-ink/20 text-ink/60"
                        }`}
                      >
                        {isCompleted ? "✓" : step.stepNumber || idx + 1}
                      </div>

                      {/* Card Content */}
                      <div
                        className={`flex-1 rounded-2xl border p-5 transition ${
                          isInProgress
                            ? "border-coral/40 bg-coral/5 shadow-sm"
                            : isCompleted
                            ? "border-emerald-200 bg-emerald-50/40"
                            : "border-ink/10 bg-white"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-lg font-bold text-ink">{step.title}</h3>
                          <div className="flex items-center gap-2">
                            {step.estimatedTime && (
                              <span className="text-xs font-semibold text-ink/50">
                                📅 {step.estimatedTime}
                              </span>
                            )}
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                isCompleted
                                  ? "bg-emerald-100 text-emerald-800"
                                  : isInProgress
                                  ? "bg-coral text-white"
                                  : "bg-cream text-ink/60"
                              }`}
                            >
                              {isCompleted
                                ? "✓ Known / Completed"
                                : isInProgress
                                ? "⚡ Current Focus"
                                : "Upcoming"}
                            </span>
                          </div>
                        </div>

                        <p className="mt-2 text-sm text-ink/75 leading-relaxed">
                          {step.description}
                        </p>

                        {step.skillsCovered?.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {step.skillsCovered.map((sc, scIdx) => (
                              <span
                                key={scIdx}
                                className="rounded-md bg-white border border-ink/10 px-2 py-0.5 text-xs font-semibold text-ink/70"
                              >
                                {sc}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* Saved Roadmaps Tab */}
      {activeTab === "saved" && (
        <div className="space-y-4">
          <h2 className="text-2xl font-black">Your Saved Roadmaps</h2>
          {savedRoadmaps.length === 0 ? (
            <div className="rounded-3xl border border-ink/10 bg-white p-8 text-center text-ink/60">
              You haven't saved any learning roadmaps yet. Generate one above and click "Save to Profile"!
            </div>
          ) : (
            <div className="grid gap-6">
              {savedRoadmaps.map((rm) => (
                <div
                  key={rm._id}
                  className="rounded-3xl border border-ink/10 bg-white p-6 shadow-soft"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-ink/10 pb-4">
                    <div>
                      <h3 className="text-xl font-bold">{rm.goal}</h3>
                      <p className="text-sm text-ink/60 mt-1">{rm.summary}</p>
                    </div>
                    <span className="rounded-full bg-mint/50 px-3 py-1 text-xs font-bold text-ink self-start sm:self-auto">
                      ⏱️ {rm.estimatedDuration}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                    {rm.steps?.map((st, i) => (
                      <div
                        key={i}
                        className={`rounded-xl border p-3 text-xs ${
                          st.status === "completed"
                            ? "border-emerald-200 bg-emerald-50/40"
                            : st.status === "in-progress"
                            ? "border-coral/40 bg-coral/5"
                            : "border-ink/10 bg-cream/30"
                        }`}
                      >
                        <div className="font-bold text-sm text-ink">{st.stepNumber}. {st.title}</div>
                        <div className="mt-1 text-ink/60 line-clamp-2">{st.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
