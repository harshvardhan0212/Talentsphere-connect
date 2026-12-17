import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

const AI_SEARCH_EXAMPLES = [
  "I want someone who can teach me frontend development",
  "I want to learn backend development using JavaScript",
  "Python mentor for machine learning and data science",
  "UI/UX product design with Figma",
  "Data structures and algorithms in C++",
];

export default function DiscoverPage() {
  const [searchParams] = useSearchParams();
  const initialKeyword = searchParams.get("search") || "";

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sendingId, setSendingId] = useState(null);

  // AI Search states
  const [searchMode, setSearchMode] = useState("ai"); // "ai" | "keyword"
  const [naturalQuery, setNaturalQuery] = useState(initialKeyword || "");
  const [keywordQuery, setKeywordQuery] = useState(initialKeyword || "");
  const [aiSearchResult, setAiSearchResult] = useState(null);
  const [searchingAi, setSearchingAi] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      const { data } = await api.get("/users");
      const filteredUsers = (data.users || []).filter(
        (user) =>
          user.fullName &&
          user.fullName.trim() !== "" &&
          user.skillsOffered?.length > 0
      );
      setUsers(filteredUsers);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleAiSearch = useCallback(
    async (queryText) => {
      const q = (queryText !== undefined ? queryText : naturalQuery).trim();
      if (!q) {
        setAiSearchResult(null);
        return;
      }

      setSearchingAi(true);
      try {
        const { data } = await api.post("/ai/search", { query: q });
        setAiSearchResult(data);
      } catch (error) {
        console.error("AI Search Error:", error);
        toast.error(error.response?.data?.message || "Search error");
      } finally {
        setSearchingAi(false);
      }
    },
    [naturalQuery]
  );

  useEffect(() => {
    loadUsers();
    if (initialKeyword) {
      handleAiSearch(initialKeyword);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialKeyword, loadUsers]);

  const sendRequest = async (user, requestedSkill) => {
    try {
      setSendingId(user._id);
      const skillToAsk = requestedSkill || user.skillsOffered?.[0] || "General Skill";
      await api.post("/requests", {
        receiverId: user._id,
        skill: skillToAsk,
        message: "Hi, I saw your skills on SkillSwap and would love to learn from you.",
      });

      toast.success("Skill request sent successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to send request");
    } finally {
      setSendingId(null);
    }
  };

  // Filter users in keyword mode
  const displayedKeywordUsers = users.filter((user) => {
    if (!keywordQuery.trim()) return true;
    const term = keywordQuery.toLowerCase();
    const nameMatch = user.fullName?.toLowerCase().includes(term);
    const skillMatch = user.skillsOffered?.some((s) => s.toLowerCase().includes(term));
    return nameMatch || skillMatch;
  });

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-ink">Discover Skills & Mentors</h1>
          <p className="mt-1 text-sm text-ink/65">
            Connect with students willing to exchange their skills with yours.
          </p>
        </div>

        {/* Search Mode Toggle */}
        <div className="flex rounded-xl bg-white border border-ink/15 p-1 self-start md:self-auto shadow-sm">
          <button
            type="button"
            onClick={() => setSearchMode("ai")}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              searchMode === "ai"
                ? "bg-coral text-white shadow-sm"
                : "text-ink/70 hover:text-ink"
            }`}
          >
            <span>✨</span> AI Natural Search
          </button>
          <button
            type="button"
            onClick={() => {
              setSearchMode("keyword");
              setAiSearchResult(null);
            }}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              searchMode === "keyword"
                ? "bg-ink text-white shadow-sm"
                : "text-ink/70 hover:text-ink"
            }`}
          >
            Exact Keyword
          </button>
        </div>
      </div>

      {/* 6. AI Skill Search Input Box */}
      {searchMode === "ai" ? (
        <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-soft sm:p-8 space-y-4">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-coral">
            <span>✨</span> Natural Language Skill Search
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAiSearch();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              value={naturalQuery}
              onChange={(e) => setNaturalQuery(e.target.value)}
              placeholder="e.g. 'I want someone who can teach me frontend development'"
              className="flex-1 rounded-xl border border-ink/15 px-4 py-3 text-base outline-none transition focus:border-coral focus:ring-1 focus:ring-coral"
            />
            <button
              type="submit"
              disabled={searchingAi}
              className="rounded-xl bg-coral px-6 py-3 font-bold text-white transition hover:bg-coral/90 disabled:opacity-50"
            >
              {searchingAi ? "Searching..." : "✨ AI Search"}
            </button>
          </form>

          {/* Preset Prompts */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs font-bold uppercase tracking-wider text-ink/45">
              Try asking:
            </span>
            {AI_SEARCH_EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setNaturalQuery(ex);
                  handleAiSearch(ex);
                }}
                className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-ink/75 transition hover:bg-coral hover:text-white text-left"
              >
                "{ex}"
              </button>
            ))}
          </div>

          {/* AI Search Interpreted Intent & Keywords */}
          {aiSearchResult && (
            <div className="mt-4 rounded-2xl bg-mint/30 border border-mint p-4 text-sm space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-black text-ink">
                  🎯 Interpreted Goal: {aiSearchResult.interpretedIntent}
                </span>
                <span className="text-xs font-bold text-ink/70">
                  {aiSearchResult.totalMatches} match(es) found
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-ink/80">
                <span className="font-semibold">AI Expanded Skills:</span>
                {aiSearchResult.keywords?.map((kw, idx) => (
                  <span
                    key={idx}
                    className="rounded-md bg-white px-2 py-0.5 font-bold border border-ink/10 text-ink"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Keyword Mode Input */
        <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-sm">
          <input
            type="text"
            value={keywordQuery}
            onChange={(e) => setKeywordQuery(e.target.value)}
            placeholder="Search by skill name (e.g. React, Python, Figma) or student name..."
            className="w-full rounded-xl border border-ink/15 px-4 py-2.5 text-sm outline-none transition focus:border-coral"
          />
        </div>
      )}

      {/* Users Results Grid */}
      {loading ? (
        <div className="py-12 text-center text-ink/60 font-semibold">
          Loading SkillSwap learners...
        </div>
      ) : searchMode === "ai" && aiSearchResult ? (
        /* AI Search Results View */
        <div className="space-y-4">
          <h2 className="text-xl font-black">
            AI Matched Mentors ({aiSearchResult.users?.length || 0})
          </h2>

          {aiSearchResult.users?.length === 0 ? (
            <div className="rounded-2xl border border-ink/10 bg-white p-8 text-center text-ink/60">
              No mentors found teaching skills related to "{aiSearchResult.query}". Try broadening your search or creating a skill request!
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {aiSearchResult.users?.map((user) => (
                <div
                  key={user._id}
                  className="flex flex-col justify-between rounded-2xl border border-ink/10 bg-white p-6 shadow-soft hover:shadow-lg transition"
                >
                  <div>
                    {/* User Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {user.profilePic ? (
                          <img
                            src={user.profilePic}
                            alt={user.fullName}
                            className="h-14 w-14 rounded-full object-cover border border-ink/10"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-coral font-bold text-white text-lg">
                            {user.fullName?.charAt(0) || "U"}
                          </div>
                        )}
                        <div>
                          <h3 className="text-lg font-bold line-clamp-1">{user.fullName}</h3>
                          <p className="text-xs text-gray-500 line-clamp-1">
                            {user.college || "Student"}
                          </p>
                          <p className="text-xs font-semibold text-amber-500 mt-0.5">
                            ⭐ {user.rating || 0} ({user.reviewsCount || 0})
                          </p>
                        </div>
                      </div>

                      <span className="rounded-full bg-mint/50 px-2.5 py-1 text-xs font-black text-ink shrink-0">
                        {user.relevanceScore}% Fit
                      </span>
                    </div>

                    {/* AI Match Explanation */}
                    <div className="mt-3.5 rounded-xl bg-cream/50 p-2.5 text-xs text-ink/80">
                      <span className="font-bold text-coral">Why Matched: </span>
                      {user.matchReason}
                    </div>

                    {/* Skills Offered */}
                    <div className="mt-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-ink/50">
                        Skills Offered:
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {user.skillsOffered?.map((skill) => {
                          const isMatched = user.matchedSkills?.includes(skill);
                          return (
                            <span
                              key={skill}
                              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                isMatched
                                  ? "bg-coral text-white"
                                  : "bg-mint text-ink"
                              }`}
                            >
                              {skill} {isMatched && "★"}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 flex gap-2 pt-2 border-t border-ink/10">
                    <button
                      type="button"
                      onClick={() => sendRequest(user, user.matchedSkills?.[0])}
                      disabled={sendingId === user._id}
                      className="flex-1 rounded-xl bg-coral py-2 text-xs font-semibold text-white transition hover:bg-coral/90 disabled:opacity-50"
                    >
                      {sendingId === user._id ? "Sending..." : "Request Skill"}
                    </button>
                    <Link
                      to={`/reviews/${user._id}`}
                      className="rounded-xl border border-ink/15 px-3 py-2 text-xs font-semibold text-ink hover:border-coral hover:text-coral transition"
                    >
                      ⭐ Reviews
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Standard All Users View */
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayedKeywordUsers.map((user) => (
            <div
              key={user._id}
              className="flex flex-col justify-between rounded-2xl border border-ink/10 bg-white p-5 shadow-soft hover:shadow-md transition"
            >
              <div>
                <div className="flex items-center gap-3">
                  {user.profilePic ? (
                    <img
                      src={user.profilePic}
                      alt={user.fullName}
                      className="h-14 w-14 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-coral text-white font-bold text-lg">
                      {user.fullName?.charAt(0)}
                    </div>
                  )}

                  <div>
                    <h2 className="text-lg font-bold">{user.fullName}</h2>
                    <p className="text-xs text-gray-500 line-clamp-1">
                      {user.college || "No college added"}
                    </p>
                    <p className="text-xs font-semibold text-yellow-500">
                      ⭐ {user.rating || 0} ({user.reviewsCount || 0} Reviews)
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink/50">
                    Skills Offered
                  </h3>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {user.skillsOffered?.length ? (
                      user.skillsOffered.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-400">No skills added</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex gap-2 pt-2 border-t border-ink/10">
                <button
                  type="button"
                  onClick={() => sendRequest(user)}
                  disabled={sendingId === user._id}
                  className="flex-1 rounded-xl bg-coral py-2 text-xs font-semibold text-white transition hover:bg-coral/90 disabled:opacity-50"
                >
                  {sendingId === user._id ? "Sending..." : "Request Skill"}
                </button>
                <Link
                  to={`/reviews/${user._id}`}
                  className="rounded-xl border border-ink/15 px-3 py-2 text-xs font-semibold text-ink hover:border-coral hover:text-coral transition"
                >
                  ⭐ Reviews
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}