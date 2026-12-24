import mongoose from "mongoose";
export interface IProduct {
    name: string;
    description: string;
    price: number;
    originalPrice: number;
    category: string;
    brand: string;
    images: string[];
    stock: number;
    rating: number;
    isFeatured: boolean;
    status: "active" | "draft";
    seller?: mongoose.Types.ObjectId | null;
    approvalStatus: "pending" | "approved" | "rejected";
    rejectionReason?: string;
}
declare const Product: mongoose.Model<IProduct, {}, {}, {}, mongoose.Document<unknown, {}, IProduct, {}, mongoose.DefaultSchemaOptions> & IProduct & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}, any, IProduct & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
export default Product;
//# sourceMappingURL=product.model.d.ts.map