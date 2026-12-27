import mongoose, { Document } from 'mongoose';
export interface IBlogPost extends Document {
    _id: mongoose.Types.ObjectId;
    title: string;
    slug: string;
    content: string;
    excerpt: string;
    coverImage?: string;
    author: mongoose.Types.ObjectId;
    status: 'draft' | 'published' | 'archived';
    tags: string[];
    category: string;
    isAIGenerated: boolean;
    publishedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}
declare const BlogPost: mongoose.Model<IBlogPost, {}, {}, {}, mongoose.Document<unknown, {}, IBlogPost, {}, {}> & IBlogPost & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default BlogPost;
//# sourceMappingURL=BlogPost.model.d.ts.map