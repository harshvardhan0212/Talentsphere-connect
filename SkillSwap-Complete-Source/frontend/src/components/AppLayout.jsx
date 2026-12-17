import { useEffect } from "react";
import {
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import socket from "../socket";
import toast from "react-hot-toast";
import AiAssistantWidget from "./AiAssistantWidget";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user?._id) return;

    const joinRoom = () => {
      socket.emit("join", user._id);
    };

    if (socket.connected) {
      joinRoom();
    }

    const handleNotification = (data) => {
      toast.success(data.message);
    };

    socket.on("connect", joinRoom);
    socket.on("new-notification", handleNotification);

    return () => {
      socket.off("connect", joinRoom);
      socket.off("new-notification", handleNotification);
    };
  }, [user?._id]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive
        ? "bg-ink text-white"
        : "text-ink/65 hover:bg-ink/5 hover:text-ink"
    }`;

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="border-b border-ink/10 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">

          <NavLink
            to="/dashboard"
            className="text-xl font-black tracking-tight"
          >
            Skill
            <span className="text-coral">
              Swap
            </span>
          </NavLink>

          <nav className="flex flex-wrap items-center gap-1">

            <NavLink
              to="/dashboard"
              className={navClass}
            >
              Dashboard
            </NavLink>

            <NavLink
              to="/discover"
              className={navClass}
            >
              Discover
            </NavLink>

            <NavLink
              to="/roadmap"
              className={navClass}
            >
              🗺️ Roadmap
            </NavLink>

            <NavLink
              to="/requests"
              className={navClass}
            >
              Requests
            </NavLink>

            <NavLink
              to="/my-requests"
              className={navClass}
            >
              My Requests
            </NavLink>

            <NavLink
              to="/messages"
              className={navClass}
            >
              Messages
            </NavLink>

            <NavLink
  to="/nearby"
  className={navClass}
>
  📍 Nearby
</NavLink>

            <NavLink
              to="/notifications"
              className={navClass}
            >
              🔔 Notifications
            </NavLink>


            <NavLink
              to="/profile"
              className={navClass}
            >
              Profile
            </NavLink>

            <button
              type="button"
              onClick={handleLogout}
              className="ml-2 rounded-lg border border-ink/15 px-3 py-2 text-sm font-semibold text-ink transition hover:border-coral hover:text-coral"
            >
              Log out
            </button>

          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        <div className="mb-8 text-sm text-ink/55">
          Signed in as{" "}
          <span className="font-semibold text-ink">
            {user?.email}
          </span>
        </div>

        <Outlet />
      </main>

      <AiAssistantWidget />
    </div>
  );
}