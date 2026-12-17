import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

function SkillList({ title, skills = [], emptyText, accent }) {
  return (
    <article className="rounded-2xl border border-ink/10 bg-white p-6 shadow-soft">
      <div className={`mb-5 h-1.5 w-12 rounded-full ${accent}`} />
      <h2 className="text-lg font-black">{title}</h2>

      {skills.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-cream px-3 py-1.5 text-sm font-semibold text-ink/75"
            >
              {skill}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm leading-6 text-ink/50">{emptyText}</p>
      )}
    </article>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingAi, setLoadingAi] = useState(true);
  const [sendingId, setSendingId] = useState(null);

  useEffect(() => {
    if (user) {
      loadAiInsights();
    }
  }, [user]);

  const loadAiInsights = async () => {
    setLoadingAi(true);
    try {
      const [matchesRes, recsRes] = await Promise.allSettled([
        api.post("/ai/match"),
        api.post("/ai/recommend-skills"),
      ]);

      if (matchesRes.status === "fulfilled") {
        setMatches(matchesRes.value.data?.matches || []);
      }

      if (recsRes.status === "fulfilled") {
        setRecommendations(recsRes.value.data?.recommendations || []);
      }
    } catch (err) {
      console.error("Failed to load AI dashboard data", err);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleSendRequest = async (partner) => {
    try {
      setSendingId(partner._id);
      const skillToRequest = partner.skillsOffered?.[0] || "Skill Exchange";
      await api.post("/requests", {
        receiverId: partner._id,
        skill: skillToRequest,
        message: `Hi ${partner.fullName}! Our AI suggested we would be a great skill exchange match. I would love to learn ${skillToRequest} from you!`,
      });
      toast.success(`Skill request sent to ${partner.fullName}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send request");
    } finally {
      setSendingId(null);
    }
  };

  if (!user) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <div className="text-lg font-semibold">Loading Dashboard...</div>
      </div>
    );
  }

  const firstName = user?.fullName ? user.fullName.split(" ")[0] : "User";

  const profileFields = [
    user.bio,
    user.college,
    user.branch,
    user.year,
    user.location?.coordinates?.[0],
    user.skillsOffered?.length,
    user.skillsWanted?.length,
  ];

  const completion = Math.round(
    (profileFields.filter(Boolean).length / profileFields.length) * 100
  );

  return (
    <div className="space-y-10">
      {/* Welcome Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-ink px-7 py-10 text-white sm:px-10">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-coral/20" />
        <div className="absolute -bottom-32 right-28 h-64 w-64 rounded-full bg-mint/10" />

        <div className="relative max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-mint">
            ✨ Intelligent Learning Hub
          </p>

          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            Good to see you, {firstName}.
          </h1>

          <p className="mt-4 max-w-xl leading-7 text-white/65">
            SkillSwap's AI has analyzed your skills and is actively finding high-compatibility partners and tailored learning roadmaps for you.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 rounded-xl bg-coral px-5 py-3 font-bold text-white transition hover:bg-coral/90"
            >
              Update Profile
            </Link>
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 font-bold text-white transition hover:bg-white/20"
            >
              🗺️ Generate Learning Roadmap
            </Link>
          </div>
        </div>
      </section>

      {/* Profile Strength & Current Skills Stats */}
      <section className="grid gap-5 md:grid-cols-[0.8fr_1.1fr_1.1fr]">
        <article className="rounded-2xl border border-ink/10 bg-mint p-6">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-ink/65">
              Profile strength
            </p>
            <Link
              to="/profile"
              className="text-xs font-bold text-ink underline hover:text-coral"
            >
              Boost with AI →
            </Link>
          </div>

          <p className="mt-4 text-5xl font-black">{completion}%</p>

          <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/55">
            <div
              className="h-full rounded-full bg-ink transition-all duration-500"
              style={{ width: `${completion}%` }}
            />
          </div>

          <p className="mt-4 text-sm leading-6 text-ink/70">
            {completion >= 85
              ? "Your profile is primed for optimal AI matching!"
              : "Complete your bio and skills to unlock higher-accuracy partner matches."}
          </p>
        </article>

        <SkillList
          title="Skills you can offer"
          skills={user.skillsOffered || []}
          emptyText="You have not added any teaching skills yet."
          accent="bg-coral"
        />

        <SkillList
          title="Skills you want"
          skills={user.skillsWanted || []}
          emptyText="Add a few things you would like to learn."
          accent="bg-mint"
        />
      </section>

      {/* 1. AI Recommended Skill Partners */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-coral">
              <span>✨</span> AI Skill Matching System
            </div>
            <h2 className="text-2xl font-black">Recommended Skill Partners</h2>
          </div>
          <Link
            to="/discover"
            className="text-sm font-bold text-ink hover:text-coral transition"
          >
            Explore All Learners →
          </Link>
        </div>

        {loadingAi ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 animate-pulse rounded-2xl bg-white/60 border border-ink/10 p-6"
              />
            ))}
          </div>
        ) : matches.length === 0 ? (
          <div className="rounded-2xl border border-ink/10 bg-white p-8 text-center">
            <p className="text-base font-bold text-ink">No skill partners matched yet</p>
            <p className="mt-2 text-sm text-ink/60 max-w-md mx-auto">
              Add skills you can offer and skills you want to learn in your profile to let our AI matchmaker discover mutual peers.
            </p>
            <Link
              to="/profile"
              className="mt-4 inline-block rounded-xl bg-coral px-4 py-2 text-sm font-bold text-white"
            >
              Add Skills Now
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map(({ partner, score, reasons }) => (
              <div
                key={partner._id}
                className="flex flex-col justify-between rounded-2xl border border-ink/10 bg-white p-6 shadow-soft transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div>
                  {/* Top Partner Info & Match Score */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {partner.profilePic ? (
                        <img
                          src={partner.profilePic}
                          alt={partner.fullName}
                          className="h-12 w-12 rounded-full object-cover border border-ink/10"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-coral font-black text-white text-base">
                          {partner.fullName?.charAt(0) || "U"}
                        </div>
                      )}
                      <div>
                        <h3 className="font-bold text-base text-ink line-clamp-1">
                          {partner.fullName}
                        </h3>
                        <p className="text-xs text-ink/50 line-clamp-1">
                          {partner.college || partner.branch || "Learner"}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-mint/50 px-2.5 py-1 text-xs font-black text-ink">
                      {score}% Match
                    </span>
                  </div>

                  {/* Skills Offered Pills */}
                  <div className="mt-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-ink/40">
                      Teaches:
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {partner.skillsOffered?.slice(0, 3).map((sk) => (
                        <span
                          key={sk}
                          className="rounded-md bg-cream px-2 py-0.5 text-xs font-semibold text-ink/75"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* AI Match Reasons */}
                  <div className="mt-4 rounded-xl bg-cream/40 p-3 text-xs text-ink/70 space-y-1">
                    <div className="font-bold text-ink/90 text-xs">Why You Match:</div>
                    {reasons?.slice(0, 2).map((reason, rIdx) => (
                      <div key={rIdx} className="flex items-start gap-1.5">
                        <span className="text-coral font-bold">✓</span>
                        <span>{reason}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-5 flex items-center gap-2 pt-2 border-t border-ink/10">
                  <button
                    type="button"
                    onClick={() => handleSendRequest(partner)}
                    disabled={sendingId === partner._id}
                    className="flex-1 rounded-xl bg-coral py-2 text-xs font-bold text-white transition hover:bg-coral/90 disabled:opacity-50"
                  >
                    {sendingId === partner._id ? "Sending..." : "Connect"}
                  </button>
                  <Link
                    to={`/chat/${partner._id}`}
                    className="rounded-xl border border-ink/15 px-3 py-2 text-xs font-bold text-ink transition hover:border-coral hover:text-coral"
                  >
                    Message
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. AI Skill Recommendations */}
      <section className="space-y-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-coral">
            <span>✨</span> AI Skill Advisor
          </div>
          <h2 className="text-2xl font-black">Recommended Skills For You</h2>
          <p className="text-sm text-ink/60">
            Based on your current skills and learning interests, our AI recommends expanding into:
          </p>
        </div>

        {loadingAi ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-40 animate-pulse rounded-2xl bg-white/60 border border-ink/10 p-5"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recommendations.map((rec, i) => (
              <div
                key={i}
                className="flex flex-col justify-between rounded-2xl border border-ink/10 bg-white p-5 shadow-soft transition hover:border-coral/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-mint/40 px-2 py-0.5 text-xs font-bold text-ink">
                      {rec.category || "Skill"}
                    </span>
                    {rec.difficulty && (
                      <span className="text-[11px] font-semibold text-ink/40">
                        {rec.difficulty}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-lg font-black text-ink">{rec.skill}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink/70">
                    <strong className="text-ink font-bold">Why: </strong>
                    {rec.reason}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-ink/10">
                  <Link
                    to={`/discover?search=${encodeURIComponent(rec.skill)}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-coral hover:underline"
                  >
                    Explore Mentors →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. AI Learning Roadmap Highlight Card */}
      <section className="rounded-3xl border border-ink/10 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-coral">
              <span>🗺️</span> AI Personalized Roadmaps
            </div>
            <h2 className="mt-2 text-2xl font-black">
              Turn Your Ambitions Into a Step-by-Step Pathway
            </h2>
            <p className="mt-2 text-sm text-ink/70 leading-relaxed">
              Tell our AI what role or goal you're targeting (e.g. Full-Stack Developer, Machine Learning, UI/UX). It maps out each step from your current skills to production deployment.
            </p>
          </div>

          <Link
            to="/roadmap"
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-ink px-6 py-4 font-bold text-white transition hover:bg-ink/90 shadow-md"
          >
            <span>✨</span> Create Roadmap Now
          </Link>
        </div>
      </section>
    </div>
  );
}