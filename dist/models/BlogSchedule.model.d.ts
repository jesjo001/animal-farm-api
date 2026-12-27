import mongoose, { Document } from 'mongoose';
export interface IBlogSchedule extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    topics: string[];
    count: number;
    generated: number;
    interval: 'daily' | 'weekly' | 'monthly';
    nextRunAt: Date;
    lastRunAt?: Date;
    isActive: boolean;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}
declare const BlogSchedule: mongoose.Model<IBlogSchedule, {}, {}, {}, mongoose.Document<unknown, {}, IBlogSchedule, {}, {}> & IBlogSchedule & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default BlogSchedule;
//# sourceMappingURL=BlogSchedule.model.d.ts.map