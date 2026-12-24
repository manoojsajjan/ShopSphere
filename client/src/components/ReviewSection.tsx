
import { useEffect, useState } from "react";
import { Star, Loader2, MessageSquare } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  getProductReviews,
  createReview,
  updateReview,
  type Review,
} from "../services/reviewService";

interface DeliveredOrder {
  _id: string;
  orderStatus?: string;
  items: {
    product: string | { _id: string };
    fulfillmentStatus?: string;
  }[];
}

interface ReviewSectionProps {
  productId: string;
  deliveredOrders: DeliveredOrder[];
}

const ReviewSection = ({
  productId,
  deliveredOrders,
}: ReviewSectionProps) => {
  const { user, token } = useAuth();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [selectedOrder, setSelectedOrder] = useState("");
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const userId = user?.id || user?.id;

  const fetchReviews = async () => {
    try {
      const data = await getProductReviews(productId);
      setReviews(data.reviews);
      setAverageRating(data.averageRating);
      setTotalReviews(data.totalReviews);
    } catch {
      setError("Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const myReview = reviews.find(
    (review) => review.user?._id === userId
  );

  const eligibleOrders = deliveredOrders.filter((order) =>
    order.items.some((item) => {
      const itemProduct =
        typeof item.product === "string"
          ? item.product
          : item.product?._id;

      return (
        itemProduct === productId &&
        (item.fulfillmentStatus === "delivered" ||
          order.orderStatus === "delivered")
      );
    })
  );

  const handleEdit = (review: Review) => {
    setEditingReview(review);
    setRating(review.rating);
    setComment(review.comment);
    setSuccess("");
    setError("");
  };

  const handleCancelEdit = () => {
    setEditingReview(null);
    setRating(5);
    setComment("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!token) {
      setError("Please log in to submit a review.");
      return;
    }

    if (comment.trim().length < 3) {
      setError("Please write at least 3 characters.");
      return;
    }

    if (!editingReview && !selectedOrder) {
      setError("Please select your delivered order.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      if (editingReview) {
        await updateReview(
          editingReview._id,
          rating,
          comment.trim(),
          token
        );
        setSuccess("Your review was updated successfully.");
      } else {
        await createReview(
          productId,
          selectedOrder,
          rating,
          comment.trim(),
          token
        );
        setSuccess("Your review was submitted successfully.");
      }

      setComment("");
      setRating(5);
      setSelectedOrder("");
      setEditingReview(null);

      await fetchReviews();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to submit your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-10 text-center text-gray-500">
        <Loader2 className="mx-auto animate-spin" />
        <p className="mt-2">Loading reviews...</p>
      </div>
    );
  }

  return (
    <section className="mt-12 border-t border-gray-200 pt-10">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">
          Customer Reviews
        </h2>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Star className="fill-yellow-400 text-yellow-400" />
            <span className="text-xl font-bold">{averageRating.toFixed(1)}</span>
          </div>
          <span className="text-gray-500">
            ({totalReviews} reviews)
          </span>
        </div>
      </div>

      {user && !myReview && !editingReview && eligibleOrders.length > 0 && (
        <form
          onSubmit={handleSubmit}
          className="mb-10 rounded-2xl border border-gray-200 p-6"
        >
          <h3 className="mb-4 text-lg font-semibold">
            Write a Review
          </h3>


          <div className="mb-6">
            <p className="mb-3 text-sm font-semibold text-gray-700">
              Select your rating
            </p>

            <div className="flex items-center gap-3">
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`Select ${value} stars`}
                    aria-pressed={rating === value}
                    className="rounded-lg p-1 transition-transform hover:scale-125 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  >
                    <Star
                      size={36}
                      strokeWidth={1.8}
                      className={
                        value <= rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "fill-transparent text-gray-300 hover:text-yellow-400"
                      }
                    />
                  </button>
                ))}
              </div>

              <span className="font-bold text-orange-600">
                {rating} / 5
              </span>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              {["", "Poor", "Fair", "Good", "Very Good", "Excellent"][rating]}
            </p>
          </div>


          <label className="mb-2 block text-sm font-medium text-gray-700">
            Select delivered order
          </label>

          <select
            required
            value={selectedOrder}
            onChange={(e) => setSelectedOrder(e.target.value)}
            className="mb-4 w-full rounded-xl border border-gray-200 px-4 py-3"
          >
            <option value="">Choose an order</option>
            {eligibleOrders.map((order) => (
              <option key={order._id} value={order._id}>
                Order #{order._id.slice(-8)}
              </option>
            ))}
          </select>

          <textarea
            required
            minLength={3}
            maxLength={1000}
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience with this product..."
            className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-orange-500"
          />

          <button
            type="submit"
            disabled={submitting}
            className="mt-4 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      )}

      {editingReview && (
        <form
          onSubmit={handleSubmit}
          className="mb-10 rounded-2xl border border-orange-200 p-6"
        >

          <div className="mb-5">
            <p className="mb-3 text-sm font-semibold text-gray-700">
              Update your rating
            </p>

            <div className="flex items-center gap-3">
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`Select ${value} stars`}
                    aria-pressed={rating === value}
                    className="rounded-lg p-1 transition-transform hover:scale-125 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  >
                    <Star
                      size={36}
                      className={
                        value <= rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "fill-transparent text-gray-300"
                      }
                    />
                  </button>
                ))}
              </div>

              <span className="font-bold text-orange-600">
                {rating} / 5
              </span>
            </div>
          </div>


          <textarea
            required
            minLength={3}
            maxLength={1000}
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full rounded-xl border p-4"
          />

          <div className="mt-4 flex gap-3">
            <button
              disabled={submitting}
              className="rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white"
            >
              {submitting ? "Updating..." : "Update Review"}
            </button>

            <button
              type="button"
              onClick={handleCancelEdit}
              className="rounded-xl border px-5 py-3"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {success && (
        <p className="mb-4 text-sm text-green-600">{success}</p>
      )}

      {error && (
        <p className="mb-4 text-sm text-red-600">{error}</p>
      )}

      {myReview && !editingReview && (
        <div className="mb-6 rounded-xl bg-orange-50 p-4">
          <p className="font-semibold">You have reviewed this product.</p>
          <button
            onClick={() => handleEdit(myReview)}
            className="mt-2 text-sm font-semibold text-orange-600"
          >
            Edit your review
          </button>
        </div>
      )}

      {reviews.length === 0 ? (
        <div className="rounded-xl bg-gray-50 py-10 text-center">
          <MessageSquare className="mx-auto text-gray-400" size={32} />
          <p className="mt-3 font-medium text-gray-700">
            No reviews yet
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Be the first to share your experience.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {reviews.map((review) => (
            <div
              key={review._id}
              className="border-b border-gray-100 pb-5"
            >
              <div className="flex items-center justify-between">
                <p className="font-semibold text-gray-900">
                  {review.user?.name || "Customer"}
                </p>
                <span className="text-sm text-gray-500">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="my-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star
                    key={value}
                    size={16}
                    className={
                      value <= review.rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }
                  />
                ))}
              </div>

              <p className="text-sm leading-6 text-gray-600">
                {review.comment}
              </p>
            </div>
          ))}
        </div>
      )}

      {user && !myReview && eligibleOrders.length === 0 && (
        <p className="mt-5 text-sm text-gray-500">
          You can review this product after your order has been delivered.
        </p>
      )}
    </section>
  );
};

export default ReviewSection;
