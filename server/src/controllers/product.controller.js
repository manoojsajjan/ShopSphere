import Product from "../models/product.model.js";
import mongoose from 'mongoose';
export const getProducts = async (req, res) => {
    try {
        const { search, category, minPrice, maxPrice, sort, } = req.query;
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 8));
        // Base filter
        const filter = {
            status: "active",
            $or: [
                { approvalStatus: "approved" },
                { approvalStatus: { $exists: false } },
            ],
        };
        // Category filter
        if (typeof category === "string" && category.trim()) {
            filter.category = {
                $regex: `^${category.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                $options: "i",
            };
        }
        // Search filter
        if (typeof search === "string" && search.trim()) {
            const searchRegex = {
                $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i",
            };
            filter.$or = [
                { name: searchRegex },
                { category: searchRegex },
                { brand: searchRegex },
            ];
        }
        // Price filter
        const priceFilter = {};
        if (typeof minPrice === "string" &&
            minPrice.trim() !== "" &&
            Number.isFinite(Number(minPrice))) {
            priceFilter.$gte = Number(minPrice);
        }
        if (typeof maxPrice === "string" &&
            maxPrice.trim() !== "" &&
            Number.isFinite(Number(maxPrice))) {
            priceFilter.$lte = Number(maxPrice);
        }
        if (Object.keys(priceFilter).length > 0) {
            filter.price = priceFilter;
        }
        // Sorting
        let sortOption = { createdAt: -1 };
        switch (sort) {
            case "price_asc":
                sortOption = { price: 1 };
                break;
            case "price_desc":
                sortOption = { price: -1 };
                break;
            case "rating":
                sortOption = { rating: -1 };
                break;
            case "newest":
            default:
                sortOption = { createdAt: -1 };
                break;
        }
        // Count matching products
        const totalProducts = await Product.countDocuments(filter);
        // Fetch filtered products
        const products = await Product.find(filter)
            .sort(sortOption)
            .skip((page - 1) * limit)
            .limit(limit);
        return res.status(200).json({
            success: true,
            products,
            pagination: {
                totalProducts,
                currentPage: page,
                totalPages: Math.ceil(totalProducts / limit),
                limit,
            },
        });
    }
    catch (error) {
        console.error("Get products error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch products",
        });
    }
};
export const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            res.status(404).json({
                success: false,
                message: "Product not found",
            });
            return;
        }
        res.status(200).json({
            success: true,
            product,
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch product",
        });
    }
};
// Get products belonging to the logged-in seller
export const getMySellerProducts = async (req, res) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Seller authentication required.",
            });
        }
        const products = await Product.find({
            seller: userId,
        }).sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            products,
        });
    }
    catch (error) {
        console.error("Seller products error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch seller products.",
        });
    }
};
// Create a new seller product
export const createSellerProduct = async (req, res) => {
    try {
        const { name, description, price, originalPrice, category, brand, images, stock, } = req.body;
        const numericPrice = Number(price);
        const numericOriginalPrice = Number(originalPrice);
        const numericStock = Number(stock);
        if (typeof name !== "string" ||
            !name.trim() ||
            typeof description !== "string" ||
            !description.trim() ||
            typeof category !== "string" ||
            !category.trim() ||
            typeof brand !== "string" ||
            !brand.trim() ||
            !Array.isArray(images) ||
            images.length === 0 ||
            !images.every((image) => typeof image === "string" && image.trim().length > 0) ||
            !Number.isFinite(numericPrice) ||
            numericPrice < 0 ||
            !Number.isFinite(numericOriginalPrice) ||
            numericOriginalPrice < 0 ||
            !Number.isInteger(numericStock) ||
            numericStock < 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid product details.",
            });
        }
        const sellerId = req.userId;
        if (!sellerId) {
            return res.status(401).json({
                success: false,
                message: "Seller authentication required.",
            });
        }
        const product = await Product.create({
            name: name.trim(),
            description: description.trim(),
            price: numericPrice,
            originalPrice: numericOriginalPrice,
            category: category.trim(),
            brand: brand.trim(),
            images: images.map((image) => image.trim()),
            stock: numericStock,
            seller: new mongoose.Types.ObjectId(sellerId),
            approvalStatus: "pending",
            rejectionReason: "",
            status: "active",
            rating: 0,
            isFeatured: false,
        });
        return res.status(201).json({
            success: true,
            message: "Product submitted for admin approval.",
            product,
        });
    }
    catch (error) {
        console.error("Create seller product error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to create product.",
        });
    }
};
// Update a seller's own product
export const updateSellerProduct = async (req, res) => {
    try {
        const _id = req.params.id;
        const seller = req.userId;
        if (!seller) {
            return res.status(401).json({
                success: false,
                message: "Seller authentication required.",
            });
        }
        const product = await Product.findOne({
            _id: _id,
            seller: seller,
        });
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found or access denied.",
            });
        }
        const { name, description, price, originalPrice, category, brand, images, stock, } = req.body;
        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product name.",
                });
            }
            product.name = name.trim();
        }
        if (description !== undefined) {
            if (typeof description !== "string" || !description.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid description.",
                });
            }
            product.description = description.trim();
        }
        if (category !== undefined) {
            if (typeof category !== "string" || !category.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category.",
                });
            }
            product.category = category.trim();
        }
        if (brand !== undefined) {
            if (typeof brand !== "string" || !brand.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid brand.",
                });
            }
            product.brand = brand.trim();
        }
        if (price !== undefined) {
            const value = Number(price);
            if (!Number.isFinite(value) || value < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid price.",
                });
            }
            product.price = value;
        }
        if (originalPrice !== undefined) {
            const value = Number(originalPrice);
            if (!Number.isFinite(value) || value < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid original price.",
                });
            }
            product.originalPrice = value;
        }
        if (stock !== undefined) {
            const value = Number(stock);
            if (!Number.isInteger(value) || value < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid stock quantity.",
                });
            }
            product.stock = value;
        }
        if (images !== undefined) {
            if (!Array.isArray(images) ||
                images.length === 0 ||
                !images.every((image) => typeof image === "string" && image.trim().length > 0)) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide valid product images.",
                });
            }
            product.images = images.map((image) => image.trim());
        }
        // Product edits require admin approval again
        product.approvalStatus = "pending";
        product.rejectionReason = "";
        await product.save();
        return res.status(200).json({
            success: true,
            message: "Product updated and submitted for approval.",
            product,
        });
    }
    catch (error) {
        console.error("Update seller product error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update product.",
        });
    }
};
// Delete a seller's own product
export const deleteSellerProduct = async (req, res) => {
    try {
        const _id = req.params.id;
        const seller = req.userId;
        if (!seller) {
            return res.status(401).json({
                success: false,
                message: "Seller authentication required.",
            });
        }
        const product = await Product.findOneAndDelete({
            _id: _id,
            seller: seller,
        });
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found or access denied.",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Product deleted successfully.",
        });
    }
    catch (error) {
        console.error("Delete seller product error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete product.",
        });
    }
};
export const getProductsForAdmin = async (req, res) => {
    try {
        const products = await Product.find()
            .populate("seller", "name email")
            .sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            products,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch products",
        });
    }
};
export const reviewProduct = async (req, res) => {
    try {
        const { status, rejectionReason } = req.body;
        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid approval status",
            });
        }
        if (status === "rejected" && !rejectionReason?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a rejection reason",
            });
        }
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found",
            });
        }
        product.approvalStatus = status;
        product.rejectionReason =
            status === "rejected" ? rejectionReason.trim() : "";
        await product.save();
        res.status(200).json({
            success: true,
            message: `Product ${status} successfully`,
            product,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to review product",
        });
    }
};
//# sourceMappingURL=product.controller.js.map