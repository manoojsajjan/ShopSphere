import mongoose, { Schema } from "mongoose";
const productSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    originalPrice: {
        type: Number,
        required: true,
        min: 0,
    },
    seller: {
        type: Schema.Types.ObjectId,
        ref: "User",
        default: null,
        index: true,
    },
    approvalStatus: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "approved",
        index: true,
    },
    rejectionReason: {
        type: String,
        default: "",
    },
    category: {
        type: String,
        required: true,
    },
    brand: {
        type: String,
        required: true,
    },
    images: {
        type: [String],
        required: true,
    },
    stock: {
        type: Number,
        required: true,
        default: 0,
    },
    rating: {
        type: Number,
        default: 0,
    },
    isFeatured: {
        type: Boolean,
        default: false,
    },
    status: {
        type: String,
        enum: ["active", "draft"],
        default: "active",
    },
}, {
    timestamps: true,
});
const Product = mongoose.model("Product", productSchema);
export default Product;
//# sourceMappingURL=product.model.js.map