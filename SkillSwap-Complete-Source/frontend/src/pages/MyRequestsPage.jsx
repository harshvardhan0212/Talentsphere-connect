import { useEffect, useState } from "react";
import api from "../api/axios";

export default function MyRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const { data } = await api.get("/requests/sent");
      setRequests(data.requests);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center">
        Loading requests...
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-black">
        My Requests
      </h1>

      {requests.length === 0 ? (
        <div className="rounded-xl border bg-white p-5">
          No requests sent yet.
        </div>
      ) : (
        <div className="grid gap-4">
          {requests.map((request) => (
            <div
              key={request._id}
              className="rounded-xl border bg-white p-5"
            >
              <div className="mb-4 flex items-center gap-3">
                {request.receiver?.profilePic ? (
                  <img
                    src={request.receiver.profilePic}
                    alt={request.receiver.fullName}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-coral font-bold text-white">
                    {request.receiver?.fullName?.charAt(0) || "U"}
                  </div>
                )}

                <div>
                  <h2 className="text-lg font-bold">
                    {request.receiver?.fullName ||
                      "Unknown User"}
                  </h2>

                  <p className="text-sm text-gray-500">
                    {request.receiver?.college ||
                      "College not added"}
                  </p>
                </div>
              </div>

              <p className="mt-2">
                Skill:
                <strong> {request.skill}</strong>
              </p>

              <p className="mt-2 text-sm text-gray-500">
                {request.message}
              </p>

              <p className="mt-3">
                Status:
                <strong
                  className={
                    request.status === "accepted"
                      ? " text-green-600"
                      : request.status === "rejected"
                      ? " text-red-600"
                      : " text-yellow-600"
                  }
                >
                  {" "}
                  {request.status}
                </strong>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}