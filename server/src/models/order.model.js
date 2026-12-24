import mongoose, { Schema, Document, Types } from "mongoose";
const orderSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    orderNumber: {
        type: String,
        required: true,
        unique: true,
    },
    customer: {
        name: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
    },
    shippingAddress: {
        address: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        pincode: { type: String, required: true },
    },
    items: [
        {
            product: {
                type: Schema.Types.ObjectId,
                ref: "Product",
                required: true,
            },
            seller: {
                type: Schema.Types.ObjectId,
                ref: "User",
                default: null,
                index: true,
            },
            name: { type: String, required: true },
            image: { type: String, default: "" },
            price: { type: Number, required: true },
            quantity: { type: Number, required: true },
            fulfillmentStatus: {
                type: String,
                enum: ["placed", "processing", "shipped", "delivered", "cancelled"],
                default: "placed",
            },
        },
    ],
    subtotal: { type: Number, required: true },
    deliveryCharge: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    orderStatus: {
        type: String,
        enum: ["placed", "processing", "shipped", "delivered", "cancelled"],
        default: "placed",
    },
    paymentMethod: {
        type: String,
        enum: ["cod", "online_demo"],
        default: "cod",
    },
    paymentStatus: {
        type: String,
        enum: ["pending", "paid", "failed"],
        default: "pending",
    },
    codFee: {
        type: Number,
        default: 0,
    },
    paymentReference: {
        type: String,
        default: "",
    },
}, { timestamps: true });
const Order = mongoose.model("Order", orderSchema);
export default Order;
//# sourceMappingURL=order.model.js.map