import mongoose from "mongoose";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
import User from "../models/user.model.js";
const COD_FEE = 50;
export const createOrder = async (req, res) => {
    const reservedItems = [];
    try {
        const { customer, shippingAddress, items, paymentMethod } = req.body;
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });
        }
        if (!customer?.name?.trim() ||
            !customer?.email?.trim() ||
            !customer?.phone?.trim() ||
            !shippingAddress?.address?.trim() ||
            !shippingAddress?.city?.trim() ||
            !shippingAddress?.state?.trim() ||
            !/^\d{6}$/.test(shippingAddress?.pincode || "") ||
            !Array.isArray(items) ||
            items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid customer, address and product details.",
            });
        }
        if (!["cod", "online_demo"].includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method.",
            });
        }
        const quantities = new Map();
        for (const item of items) {
            if (!mongoose.isValidObjectId(item.productId) ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product or quantity.",
                });
            }
            const id = String(item.productId);
            quantities.set(id, (quantities.get(id) || 0) + item.quantity);
        }
        const orderItems = [];
        let subtotal = 0;
        for (const [id, quantity] of quantities) {
            const product = await Product.findOneAndUpdate({
                _id: id,
                status: "active",
                stock: { $gte: quantity },
                $or: [
                    { approvalStatus: "approved" },
                    { approvalStatus: { $exists: false } },
                ],
            }, { $inc: { stock: -quantity } }, { new: true });
            if (!product) {
                throw new Error("A product is unavailable or has insufficient stock.");
            }
            reservedItems.push({ id, quantity });
            const price = product.price;
            subtotal += price * quantity;
            orderItems.push({
                product: product._id,
                seller: product.seller || null,
                name: product.name,
                image: product.images?.[0] || "",
                price,
                quantity,
                fulfillmentStatus: "placed"
            });
        }
        const deliveryCharge = subtotal >= 999 ? 0 : 49;
        const codFee = paymentMethod === "cod" ? 50 : 0;
        const totalAmount = subtotal + deliveryCharge + codFee;
        // This is a simulated payment, not a real payment gateway.
        const paymentStatus = paymentMethod === "online_demo" ? "paid" : "pending";
        const paymentReference = paymentMethod === "online_demo"
            ? `DEMO-${Date.now()}-${Math.floor(Math.random() * 10000)}`
            : "";
        const order = await Order.create({
            user: userId,
            orderNumber: `SS-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            customer,
            shippingAddress,
            items: orderItems,
            subtotal,
            deliveryCharge,
            codFee,
            totalAmount,
            paymentMethod,
            paymentStatus,
            paymentReference,
        });
        return res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            order,
        });
    }
    catch (error) {
        await Promise.all(reservedItems.map(({ id, quantity }) => Product.updateOne({ _id: id }, { $inc: { stock: quantity } })));
        console.error("Order creation error:", error);
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Unable to place order.",
        });
    }
};
export const getMyOrders = async (req, res) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });
        }
        const orders = await Order.find({
            user: userId,
        }).sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            totalOrders: orders.length,
            orders,
        });
    }
    catch (error) {
        console.error("Fetch my orders error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch your orders.",
        });
    }
};
export const getAdminDashboardStats = async (req, res) => {
    try {
        const [totalUsers, totalCustomers, totalSellers, totalProducts, pendingProducts, totalOrders, revenueResult, recentOrders,] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: "customer" }),
            User.countDocuments({ role: "seller" }),
            Product.countDocuments(),
            Product.countDocuments({ approvalStatus: "pending" }),
            Order.countDocuments(),
            Order.aggregate([
                {
                    $match: {
                        orderStatus: { $ne: "cancelled" },
                    },
                },
                {
                    $group: {
                        _id: null,
                        totalRevenue: { $sum: "$totalAmount" },
                    },
                },
            ]),
            Order.find()
                .sort({ createdAt: -1 })
                .limit(6)
                .select("orderNumber customer totalAmount orderStatus createdAt"),
        ]);
        const totalRevenue = revenueResult[0]?.totalRevenue || 0;
        res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalCustomers,
                totalSellers,
                totalProducts,
                pendingProducts,
                totalOrders,
                totalRevenue,
            },
            recentOrders,
        });
    }
    catch (error) {
        console.error("Admin dashboard error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch admin dashboard statistics",
        });
    }
};
export const getSellerOrders = async (req, res) => {
    try {
        const sellerId = req.userId;
        if (!sellerId) {
            return res.status(401).json({
                success: false,
                message: "Seller authentication required.",
            });
        }
        // Fetch only orders containing this seller's products.
        const orders = await Order.find({
            items: {
                $elemMatch: {
                    seller: new mongoose.Types.ObjectId(sellerId),
                },
            },
        }).sort({ createdAt: -1 });
        // Return only this seller's items from each order.
        const sellerOrders = orders
            .map((order) => {
            const sellerItems = order.items.filter((item) => item.seller &&
                item.seller.toString() === sellerId);
            return {
                _id: order._id,
                orderNumber: order.orderNumber,
                customer: order.customer,
                shippingAddress: order.shippingAddress,
                items: sellerItems,
                createdAt: order.createdAt,
                updatedAt: order.updatedAt,
            };
        })
            .filter((order) => order.items.length > 0);
        return res.status(200).json({
            success: true,
            totalOrders: sellerOrders.length,
            orders: sellerOrders,
        });
    }
    catch (error) {
        console.error("Seller orders error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch seller orders.",
        });
    }
};
export const updateSellerOrderItemStatus = async (req, res) => {
    try {
        const { orderId, itemId } = req.params;
        const { status } = req.body;
        if (!orderId) {
            return res.status(401).json({
                success: false,
                message: "Invalid Order please check",
            });
        }
        const allowedStatuses = [
            "processing",
            "shipped",
            "delivered",
        ];
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid fulfilment status",
            });
        }
        if (!mongoose.isValidObjectId(orderId) ||
            !mongoose.isValidObjectId(itemId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order or item ID",
            });
        }
        const order = await Order.findOne({
            _id: orderId,
            items: {
                $elemMatch: {
                    _id: itemId,
                    seller: req.userId,
                },
            },
        });
        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order item not found or access denied",
            });
        }
        const orderItem = order.items.find((item) => item._id.toString() === itemId &&
            item.seller?.toString() === req.userId);
        if (!orderItem) {
            return res.status(404).json({
                success: false,
                message: "Seller order item not found",
            });
        }
        const currentStatus = orderItem.fulfillmentStatus;
        const allowedTransitions = {
            placed: ["processing"],
            processing: ["shipped"],
            shipped: ["delivered"],
            delivered: [],
            cancelled: [],
        };
        if (!allowedTransitions[currentStatus]?.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change status from ${currentStatus} to ${status}`,
            });
        }
        orderItem.fulfillmentStatus = status;
        await order.save();
        res.status(200).json({
            success: true,
            message: "Order item status updated successfully",
            item: orderItem,
        });
    }
    catch (error) {
        console.error("Update seller order error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update order item status",
        });
    }
};
//# sourceMappingURL=order.controller.js.map