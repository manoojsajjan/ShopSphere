import { Router } from "express";
import { getProductReviews, createReview, updateReview, } from "../controllers/review.controller.js";
import { protect, authorizeRoles } from "../middleware/auth.middleware.js";
const router = Router();
// Get all reviews for a product (public)
router.get("/:productId", getProductReviews);
// Submit a review (logged-in customers only)
router.post("/", protect, authorizeRoles("customer"), createReview);
// Update your own review
router.patch("/:reviewId", protect, updateReview);
export default router;
//# sourceMappingURL=review.routes.js.map