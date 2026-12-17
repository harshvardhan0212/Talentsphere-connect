import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";

export default function RequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const { data } = await api.get("/requests");
      setRequests(data.requests);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const acceptRequest = async (id) => {
    try {
      await api.put(`/requests/${id}/accept`);
      toast.success("Request accepted!");
      loadRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to accept request");
      console.error(error);
    }
  };

  const rejectRequest = async (id) => {
    try {
      await api.put(`/requests/${id}/reject`);
      toast.success("Request rejected");
      loadRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to reject request");
      console.error(error);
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
        Skill Requests
      </h1>

      {requests.length === 0 ? (
        <div className="rounded-xl border bg-white p-5">
          No requests found.
        </div>
      ) : (
        <div className="grid gap-4">
          {requests.map((request) => (
            <div
              key={request._id}
              className="rounded-xl border bg-white p-5"
            >
              <div className="mb-4 flex items-center gap-3">
                {request.sender?.profilePic ? (
                  <img
                    src={request.sender.profilePic}
                    alt={request.sender.fullName}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-coral font-bold text-white">
                    {request.sender?.fullName?.charAt(0) || "U"}
                  </div>
                )}

                <div>
                  <h2 className="text-lg font-bold">
                    {request.sender?.fullName || "Unknown User"}
                  </h2>
                </div>
              </div>

              <p className="mt-2">
                Wants to learn:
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

              {request.status === "pending" && (
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() =>
                      acceptRequest(request._id)
                    }
                    className="rounded-lg bg-green-600 px-4 py-2 text-white"
                  >
                    Accept
                  </button>

                  <button
                    onClick={() =>
                      rejectRequest(request._id)
                    }
                    className="rounded-lg bg-red-600 px-4 py-2 text-white"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}