import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";

export default function DiscoverPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sendingId, setSendingId] = useState(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const { data } = await api.get("/users");

      const filteredUsers = data.users.filter(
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
  };

  const sendRequest = async (user) => {
    try {
      setSendingId(user._id);

      await api.post("/requests", {
        receiverId: user._id,
        skill:
          user.skillsOffered?.[0] ||
          "General Skill",
        message:
          "I would like to learn from you.",
      });

      alert("Request sent successfully");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to send request"
      );
    } finally {
      setSendingId(null);
    }
  };

  if (loading) {
    return (
      <div className="text-center">
        Loading users...
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-black">
        Discover Skills
      </h1>

      <div className="grid gap-4">
        {users.map((user) => (
          <div
            key={user._id}
            className="rounded-2xl border border-ink/10 bg-white p-5 shadow-soft"
          >
            <div className="flex items-center gap-4">
              {user.profilePic ? (
                <img
                  src={user.profilePic}
                  alt={user.fullName}
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-coral text-white font-bold">
                  {user.fullName?.charAt(0)}
                </div>
              )}

              <div>
                <h2 className="text-xl font-bold">
                  {user.fullName}
                </h2>

                <p className="text-sm text-gray-500">
                  {user.college ||
                    "No college added"}
                </p>

                <p className="text-sm font-semibold text-yellow-500">
                  ⭐ {user.rating || 0}
                  {" "}
                  (
                  {user.reviewsCount || 0}
                  {" "}
                  Reviews)
                </p>
              </div>
            </div>

            <div className="mt-4">
              <h3 className="font-semibold">
                Skills Offered
              </h3>

              <div className="mt-2 flex flex-wrap gap-2">
                {user.skillsOffered?.length ? (
                  user.skillsOffered.map(
                    (skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-mint px-3 py-1 text-sm"
                      >
                        {skill}
                      </span>
                    )
                  )
                ) : (
                  <span>
                    No skills added
                  </span>
                )}
              </div>
            </div>

            <div className="mt-5 flex gap-3">
              <button
                onClick={() =>
                  sendRequest(user)
                }
                disabled={
                  sendingId === user._id
                }
                className="rounded-xl bg-coral px-4 py-2 font-semibold text-white disabled:opacity-50"
              >
                {sendingId === user._id
                  ? "Sending..."
                  : "Request Skill"}
              </button>

              <Link
                to={`/reviews/${user._id}`}
                className="rounded-xl bg-yellow-500 px-4 py-2 font-semibold text-white"
              >
                ⭐ Reviews
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}