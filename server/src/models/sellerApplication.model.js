import mongoose, { Schema } from "mongoose";
const sellerApplicationSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    storeName: {
        type: String,
        required: true,
        trim: true,
    },
    businessDescription: {
        type: String,
        required: true,
        trim: true,
    },
    phone: {
        type: String,
        required: true,
    },
    address: {
        type: String,
        required: true,
    },
    city: {
        type: String,
        required: true,
    },
    state: {
        type: String,
        required: true,
    },
    pincode: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending",
        index: true,
    },
    rejectionReason: {
        type: String,
        default: "",
    },
    reviewedBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    reviewedAt: {
        type: Date,
    },
}, { timestamps: true });
export default mongoose.model("SellerApplication", sellerApplicationSchema);
//# sourceMappingURL=sellerApplication.model.js.map