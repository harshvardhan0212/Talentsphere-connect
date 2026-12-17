import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";

export default function ReviewsPage() {
  const { userId } = useParams();

  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const loadReviews = useCallback(async () => {
    try {
      const { data } = await api.get(`/reviews/${userId}`);
      setReviews(data.reviews || []);
    } catch (error) {
      console.error(error);
    }
  }, [userId]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const submitReview = async () => {
    try {
      await api.post(`/reviews/${userId}`, {
        rating,
        comment,
      });

      setComment("");
      loadReviews();
      toast.success("Review added successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to submit review");
      console.error(error);
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-3xl font-black">
        Reviews
      </h1>

      <div className="rounded-xl border bg-white p-5 mb-5">

        <select
          value={rating}
          onChange={(e) =>
            setRating(
              Number(e.target.value)
            )
          }
          className="w-full border rounded-lg p-2 mb-3"
        >
          <option value="5">
            ⭐⭐⭐⭐⭐
          </option>
          <option value="4">
            ⭐⭐⭐⭐
          </option>
          <option value="3">
            ⭐⭐⭐
          </option>
          <option value="2">
            ⭐⭐
          </option>
          <option value="1">
            ⭐
          </option>
        </select>

        <textarea
          value={comment}
          onChange={(e) =>
            setComment(
              e.target.value
            )
          }
          placeholder="Write review..."
          className="w-full border rounded-lg p-3 mb-3"
        />

        <button
          onClick={submitReview}
          className="bg-coral text-white px-4 py-2 rounded-lg"
        >
          Submit Review
        </button>
      </div>

      <div className="grid gap-4">
        {reviews.map((review) => (
          <div
            key={review._id}
            className="rounded-xl border bg-white p-4"
          >
            <h3 className="font-bold">
              {
                review.reviewer
                  ?.fullName
              }
            </h3>

            <p>
              ⭐ {review.rating}
            </p>

            <p>
              {review.comment}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}