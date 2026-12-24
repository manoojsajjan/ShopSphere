
import mongoose, { Schema, Document, Types } from "mongoose";

interface IOrder extends Document {
    user: Types.ObjectId;
    orderNumber: string;

    customer: {
        name: string;
        email: string;
        phone: string;
    };

    shippingAddress: {
        address: string;
        city: string;
        state: string;
        pincode: string;
    };

    items: {
        product: Types.ObjectId;
        seller: Types.ObjectId | null;
        name: string;
        image: string;
        price: number;
        quantity: number;
        fulfillmentStatus:
        | "placed"
        | "processing"
        | "shipped"
        | "delivered"
        | "cancelled";
    }[];

    subtotal: number;
    deliveryCharge: number;
    totalAmount: number;

    orderStatus:
    | "placed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";

    paymentMethod: "cod" | "online_demo";
    paymentStatus: "pending" | "paid" | "failed";
    codFee: number;
    paymentReference: string;
    createdAt: Date;
    updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
    {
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
    },
    { timestamps: true }
);

const Order = mongoose.model<IOrder>("Order", orderSchema);

export default Order;
