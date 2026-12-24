import mongoose, { Schema } from "mongoose";
declare const _default: mongoose.Model<{
    user: mongoose.Types.ObjectId;
    storeName: string;
    businessDescription: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    status: "approved" | "pending" | "rejected";
    rejectionReason: string;
    reviewedBy?: mongoose.Types.ObjectId | null;
    reviewedAt?: NativeDate | null;
} & mongoose.DefaultTimestampProps, {}, {}, {
    id: string;
}, mongoose.Document<unknown, {}, {
    user: mongoose.Types.ObjectId;
    storeName: string;
    businessDescription: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    status: "approved" | "pending" | "rejected";
    rejectionReason: string;
    reviewedBy?: mongoose.Types.ObjectId | null;
    reviewedAt?: NativeDate | null;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, {
    timestamps: true;
}> & Omit<{
    user: mongoose.Types.ObjectId;
    storeName: string;
    businessDescription: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    status: "approved" | "pending" | "rejected";
    rejectionReason: string;
    reviewedBy?: mongoose.Types.ObjectId | null;
    reviewedAt?: NativeDate | null;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    user: mongoose.Types.ObjectId;
    storeName: string;
    businessDescription: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    status: "approved" | "pending" | "rejected";
    rejectionReason: string;
    reviewedBy?: mongoose.Types.ObjectId | null;
    reviewedAt?: NativeDate | null;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, {
    user: mongoose.Types.ObjectId;
    storeName: string;
    businessDescription: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    status: "approved" | "pending" | "rejected";
    rejectionReason: string;
    reviewedBy?: mongoose.Types.ObjectId | null;
    reviewedAt?: NativeDate | null;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, Omit<mongoose.DefaultSchemaOptions, "timestamps"> & {
    timestamps: true;
}> & Omit<{
    user: mongoose.Types.ObjectId;
    storeName: string;
    businessDescription: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    status: "approved" | "pending" | "rejected";
    rejectionReason: string;
    reviewedBy?: mongoose.Types.ObjectId | null;
    reviewedAt?: NativeDate | null;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & mongoose.HydratedDocumentOverrides<{
    id: string;
}>, unknown, {
    createdAt: NativeDate;
    updatedAt: NativeDate;
    user: mongoose.Types.ObjectId;
    storeName: string;
    businessDescription: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    status: "approved" | "pending" | "rejected";
    rejectionReason: string;
    reviewedBy?: mongoose.Types.ObjectId | null;
    reviewedAt?: NativeDate | null;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>, {
    createdAt: NativeDate;
    updatedAt: NativeDate;
    user: mongoose.Types.ObjectId;
    storeName: string;
    businessDescription: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    status: "approved" | "pending" | "rejected";
    rejectionReason: string;
    reviewedBy?: mongoose.Types.ObjectId | null;
    reviewedAt?: NativeDate | null;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
} & Required<{
    _id: mongoose.Types.ObjectId;
}>>;
export default _default;
//# sourceMappingURL=sellerApplication.model.d.ts.map