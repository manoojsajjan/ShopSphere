import mongoose, { Document, Types } from "mongoose";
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
        fulfillmentStatus: "placed" | "processing" | "shipped" | "delivered" | "cancelled";
    }[];
    subtotal: number;
    deliveryCharge: number;
    totalAmount: number;
    orderStatus: "placed" | "processing" | "shipped" | "delivered" | "cancelled";
    paymentMethod: "cod" | "online_demo";
    paymentStatus: "pending" | "paid" | "failed";
    codFee: number;
    paymentReference: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const Order: mongoose.Model<IOrder, {}, {}, {}, Document<unknown, {}, IOrder, {}, mongoose.DefaultSchemaOptions> & IOrder & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IOrder & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}>;
export default Order;
//# sourceMappingURL=order.model.d.ts.map