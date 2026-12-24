import mongoose from "mongoose";
import SellerApplication from "../models/sellerApplication.model.js";
import User from "../models/user.model.js";
// Customer submits seller application
export const applyAsSeller = async (req, res) => {
    try {
        const { storeName, businessDescription, phone, address, city, state, pincode, } = req.body;
        if (!storeName?.trim() ||
            !businessDescription?.trim() ||
            !phone?.trim() ||
            !address?.trim() ||
            !city?.trim() ||
            !state?.trim() ||
            !/^\d{6}$/.test(pincode || "") ||
            !/^\d{10}$/.test(phone || "")) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid business and contact details.",
            });
        }
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User authentication required.",
            });
        }
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }
        if (user.role === "admin" || user.role === "seller") {
            return res.status(400).json({
                success: false,
                message: "Your account cannot submit this application.",
            });
        }
        const existing = await SellerApplication.findOne({
            user: userId,
            status: "pending",
        });
        if (existing) {
            return res.status(409).json({
                success: false,
                message: "You already have a pending application.",
            });
        }
        const application = await SellerApplication.create({
            user: userId,
            storeName,
            businessDescription,
            phone,
            address,
            city,
            state,
            pincode,
        });
        return res.status(201).json({
            success: true,
            message: "Seller application submitted successfully.",
            application,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Unable to submit seller application.",
        });
    }
};
// Customer checks own application
export const getMySellerApplication = async (req, res) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User authentication required.",
            });
        }
        const application = await SellerApplication.findOne({
            user: userId,
        }).sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            application,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch application.",
        });
    }
};
// Admin views all applications
export const getSellerApplications = async (req, res) => {
    try {
        const applications = await SellerApplication.find()
            .populate("user", "name email")
            .sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            count: applications.length,
            applications,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch seller applications.",
        });
    }
};
// Admin approves or rejects an application
export const reviewSellerApplication = async (req, res) => {
    try {
        const { status, rejectionReason } = req.body;
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID.",
            });
        }
        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid review status.",
            });
        }
        if (status === "rejected" && !rejectionReason?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a rejection reason.",
            });
        }
        const application = await SellerApplication.findOneAndUpdate({ _id: id, status: "pending" }, {
            status,
            rejectionReason: status === "rejected" ? rejectionReason.trim() : "",
            reviewedBy: req.userId,
            reviewedAt: new Date(),
        }, { new: true });
        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Pending application not found.",
            });
        }
        if (status === "approved") {
            const updatedUser = await User.findByIdAndUpdate(application.user, { role: "seller" }, { new: true });
            if (!updatedUser) {
                await SellerApplication.findByIdAndUpdate(id, {
                    status: "pending",
                    reviewedBy: null,
                    reviewedAt: null,
                });
                return res.status(404).json({
                    success: false,
                    message: "Applicant account not found.",
                });
            }
        }
        return res.status(200).json({
            success: true,
            message: `Seller application ${status}.`,
            application,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Unable to review application.",
        });
    }
};
//# sourceMappingURL=seller.controller.js.map