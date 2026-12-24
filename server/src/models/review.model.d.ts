import mongoose, { Document } from "mongoose";
export interface IReview extends Document {
    product: mongoose.Types.ObjectId;
    user: mongoose.Types.ObjectId;
    order: mongoose.Types.ObjectId;
    rating: number;
    comment: string;
}
declare const Review: mongoose.Model<IReview, {}, {}, {}, Document<unknown, {}, IReview, {}, mongoose.DefaultSchemaOptions> & IReview & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IReview & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export default Review;
//# sourceMappingURL=review.model.d.ts.map