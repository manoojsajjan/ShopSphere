
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

// Review types
export interface ReviewUser {
  _id: string;
  name: string;
}

export interface Review {
  _id: string;
  product: string;
  user: ReviewUser;
  order: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductReviewsResponse {
  success: boolean;
  totalReviews: number;
  averageRating: number;
  reviews: Review[];
}

// Get all reviews for a product
export const getProductReviews = async (
  productId: string
): Promise<ProductReviewsResponse> => {
  const response = await axios.get<ProductReviewsResponse>(
    `${API_URL}/reviews/${productId}`
  );

  return response.data;
};

// Create a product review
export const createReview = async (
  productId: string,
  orderId: string,
  rating: number,
  comment: string,
  token: string
) => {
  const response = await axios.post(
    `${API_URL}/reviews`,
    {
      productId,
      orderId,
      rating,
      comment,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Update an existing review
export const updateReview = async (
  reviewId: string,
  rating: number,
  comment: string,
  token: string
) => {
  const response = await axios.patch(
    `${API_URL}/reviews/${reviewId}`,
    {
      rating,
      comment,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};
