import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function NearbyPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationError, setLocationError] = useState("");

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { data } = await api.get(
            `/users/nearby?lat=${position.coords.latitude}&lng=${position.coords.longitude}`
          );

          setUsers(data.users || []);
        } catch (error) {
          setLocationError(
            error.response?.data?.message || "Unable to fetch nearby learners."
          );
          console.error(error);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setLocationError(
          err.message || "Location access is required to find nearby learners."
        );
        setLoading(false);
      }
    );
  }, []);

  if (loading) {
    return <div>Loading nearby users...</div>;
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-black">
        📍 Nearby Learners
      </h1>

      {locationError ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          <p>{locationError}</p>
          <Link
            to="/profile"
            className="mt-3 inline-block font-bold text-coral underline"
          >
            Update location in Profile →
          </Link>
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-xl border bg-white p-5">
          No nearby users found
        </div>
      ) : (
        <div className="grid gap-4">
          {users.map((user) => (
            <div
              key={user._id}
              className="rounded-xl border bg-white p-5"
            >
              <h2 className="text-xl font-bold">
                {user.fullName}
              </h2>

              <p className="text-gray-500">
                {user.college}
              </p>

              <p>
                ⭐ {user.rating || 0}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {user.skillsOffered?.map(
                  (skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-mint px-3 py-1 text-sm"
                    >
                      {skill}
                    </span>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}