import mongoose from "mongoose";
import User from "../models/user.model.js";
// Get all users with optional search and role filters
export const getAllUsers = async (req, res) => {
    try {
        const { search, role } = req.query;
        const filter = {};
        if (role &&
            ["customer", "seller", "admin"].includes(String(role))) {
            filter.role = role;
        }
        if (search && String(search).trim()) {
            const searchRegex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
            filter.$or = [
                { name: searchRegex },
                { email: searchRegex },
            ];
        }
        const users = await User.find(filter)
            .select("-password")
            .sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            totalUsers: users.length,
            users,
        });
    }
    catch (error) {
        console.error("Get users error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch users.",
        });
    }
};
// Block or unblock a customer or seller
export const updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID.",
            });
        }
        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid account status.",
            });
        }
        if (id === req.userId && !isActive) {
            return res.status(400).json({
                success: false,
                message: "You cannot block your own account.",
            });
        }
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }
        if (user.role === "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin accounts cannot be blocked or modified here.",
            });
        }
        user.isActive = isActive;
        await user.save();
        return res.status(200).json({
            success: true,
            message: isActive
                ? "User account unblocked successfully."
                : "User account blocked successfully.",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
            },
        });
    }
    catch (error) {
        console.error("Update user status error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update user status.",
        });
    }
};
//# sourceMappingURL=admin.controller.js.map