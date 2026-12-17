import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function MessagesPage() {
  const [users, setUsers] = useState([]);
  const { user: currentUser } = useAuth();

  const loadUsers = useCallback(async () => {
    try {
      const { data } = await api.get("/users");

      const filteredUsers = data.users.filter(
        (user) =>
          user._id !== currentUser?._id &&
          user.fullName &&
          user.fullName.trim() !== ""
      );

      setUsers(filteredUsers);
    } catch (error) {
      console.error(error);
    }
  }, [currentUser?._id]);

  useEffect(() => {
    loadUsers();

    const interval = setInterval(() => {
      loadUsers();
    }, 5000);

    return () => clearInterval(interval);
  }, [loadUsers]);

  return (
    <div>
      <h1 className="mb-6 text-3xl font-black">
        Messages
      </h1>

      {users.length === 0 ? (
        <div className="rounded-xl border bg-white p-5">
          No users found.
        </div>
      ) : (
        <div className="grid gap-4">
          {users.map((user) => (
            <div
              key={user._id}
              className="rounded-xl border bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">
                  {user.fullName}
                </h2>

                <span
                  className={`text-sm font-semibold ${
                    user.isOnline
                      ? "text-green-600"
                      : "text-gray-500"
                  }`}
                >
                  {user.isOnline
                    ? "🟢 Online"
                    : "🔴 Offline"}
                </span>
              </div>

              <p className="mt-1 text-sm text-gray-500">
                {user.college || "No college added"}
              </p>

              <Link
                to={`/chat/${user._id}`}
                className="mt-4 inline-block rounded-lg bg-coral px-4 py-2 text-white"
              >
                Open Chat
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}