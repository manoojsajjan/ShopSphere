import mongoose from "mongoose";
import Review from "../models/review.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
// Recalculate product's average rating
const updateProductRating = async (productId) => {
    const result = await Review.aggregate([
        {
            $match: {
                product: new mongoose.Types.ObjectId(productId),
            },
        },
        {
            $group: {
                _id: "$product",
                averageRating: { $avg: "$rating" },
            },
        },
    ]);
    const averageRating = result.length > 0
        ? Number(result[0].averageRating.toFixed(1))
        : 0;
    await Product.findByIdAndUpdate(productId, {
        rating: averageRating,
    });
};
// Get all reviews for a product
export const getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;
        if (typeof productId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid product or order ID.",
            });
        }
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID.",
            });
        }
        const reviews = await Review.find({ product: productId })
            .populate("user", "name")
            .sort({ createdAt: -1 });
        const totalReviews = reviews.length;
        const averageRating = totalReviews > 0
            ? Number((reviews.reduce((total, review) => total + review.rating, 0) /
                totalReviews).toFixed(1))
            : 0;
        return res.status(200).json({
            success: true,
            totalReviews,
            averageRating,
            reviews,
        });
    }
    catch (error) {
        console.error("Get product reviews error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch product reviews.",
        });
    }
};
// Create a product review
export const createReview = async (req, res) => {
    try {
        const { productId, orderId, rating, comment } = req.body;
        const userId = req.userId;
        // Authentication validation
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });
        }
        // ID validation
        if (typeof productId !== "string" ||
            typeof orderId !== "string" ||
            !mongoose.Types.ObjectId.isValid(productId) ||
            !mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product or order ID.",
            });
        }
        // Rating validation
        const numericRating = Number(rating);
        if (!Number.isInteger(numericRating) ||
            numericRating < 1 ||
            numericRating > 5) {
            return res.status(400).json({
                success: false,
                message: "Rating must be between 1 and 5.",
            });
        }
        // Comment validation
        const trimmedComment = typeof comment === "string" ? comment.trim() : "";
        if (trimmedComment.length < 3 ||
            trimmedComment.length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Review must contain 3 to 1000 characters.",
            });
        }
        // Check product
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }
        // Verify customer purchased and received the product
        const order = await Order.findOne({
            _id: orderId,
            user: userId,
            $or: [
                {
                    orderStatus: "delivered",
                    "items.product": productId,
                },
                {
                    items: {
                        $elemMatch: {
                            product: productId,
                            fulfillmentStatus: "delivered",
                        },
                    },
                },
            ],
        });
        if (!order) {
            return res.status(403).json({
                success: false,
                message: "You can review this product only after receiving it.",
            });
        }
        // Prevent duplicate reviews
        const existingReview = await Review.findOne({
            product: productId,
            user: userId,
        });
        if (existingReview) {
            return res.status(409).json({
                success: false,
                message: "You have already reviewed this product. You can update your review.",
            });
        }
        // Create review
        const review = await Review.create({
            product: new mongoose.Types.ObjectId(productId),
            user: new mongoose.Types.ObjectId(userId),
            order: new mongoose.Types.ObjectId(orderId),
            rating: numericRating,
            comment: trimmedComment,
        });
        // Update product average rating
        await updateProductRating(productId);
        await review.populate("user", "name");
        return res.status(201).json({
            success: true,
            message: "Review submitted successfully.",
            review,
        });
    }
    catch (error) {
        console.error("Create review error:", error);
        if (typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already reviewed this product.",
            });
        }
        return res.status(500).json({
            success: false,
            message: "Unable to submit review.",
        });
    }
};
// Update an existing review
export const updateReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const { rating, comment } = req.body;
        if (typeof reviewId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid product or order ID.",
            });
        }
        const userId = req.userId;
        if (!userId)
            return res.status(404).json({
                msg: "User is not found"
            });
        if (!mongoose.Types.ObjectId.isValid(reviewId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid review ID.",
            });
        }
        const numericRating = Number(rating);
        const trimmedComment = typeof comment === "string" ? comment.trim() : "";
        if (!Number.isInteger(numericRating) ||
            numericRating < 1 ||
            numericRating > 5) {
            return res.status(400).json({
                success: false,
                message: "Rating must be between 1 and 5.",
            });
        }
        if (trimmedComment.length < 3 || trimmedComment.length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Review must contain 3 to 1000 characters.",
            });
        }
        const review = await Review.findOne({
            _id: reviewId,
            user: userId,
        });
        if (!review) {
            return res.status(404).json({
                success: false,
                message: "Review not found or you are not authorized to update it.",
            });
        }
        review.rating = numericRating;
        review.comment = trimmedComment;
        await review.save();
        await updateProductRating(review.product.toString());
        await review.populate("user", "name");
        return res.status(200).json({
            success: true,
            message: "Review updated successfully.",
            review,
        });
    }
    catch (error) {
        console.error("Update review error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update review.",
        });
    }
};
//# sourceMappingURL=review.controller.js.map