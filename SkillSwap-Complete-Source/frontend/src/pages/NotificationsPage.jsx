import { useEffect, useState } from "react";
import api from "../api/axios";

export default function NotificationsPage() {
  const [notifications, setNotifications] =
    useState([]);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const { data } = await api.get(
        "/notifications"
      );

      setNotifications(
        data.notifications
      );
    } catch (error) {
      console.error(error);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(
        `/notifications/${id}/read`
      );

      loadNotifications();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-3xl font-black">
        Notifications
      </h1>

      {notifications.length === 0 ? (
        <div className="rounded-xl border bg-white p-5">
          No notifications found.
        </div>
      ) : (
        <div className="grid gap-4">
          {notifications.map(
            (notification) => (
              <div
                key={notification._id}
                className="rounded-xl border bg-white p-5"
              >
                <h2 className="font-bold">
                  {notification.title}
                </h2>

                <p className="mt-2 text-gray-600">
                  {
                    notification.message
                  }
                </p>

                <p className="mt-2 text-sm text-gray-400">
                  {new Date(
                    notification.createdAt
                  ).toLocaleString()}
                </p>

                {!notification.read && (
                  <button
                    onClick={() =>
                      markAsRead(
                        notification._id
                      )
                    }
                    className="mt-3 rounded-lg bg-coral px-4 py-2 text-white"
                  >
                    Mark as Read
                  </button>
                )}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}