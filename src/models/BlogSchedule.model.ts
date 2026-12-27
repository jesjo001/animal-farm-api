import mongoose, { Document, Schema } from 'mongoose';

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

const blogScheduleSchema = new Schema<IBlogSchedule>({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  topics: [{
    type: String,
    trim: true,
  }],
  count: {
    type: Number,
    required: true,
    min: 1,
  },
  generated: {
    type: Number,
    default: 0,
  },
  interval: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    default: 'weekly',
  },
  nextRunAt: {
    type: Date,
    required: true,
  },
  lastRunAt: {
    type: Date,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

blogScheduleSchema.index({ isActive: 1, nextRunAt: 1 });

const BlogSchedule = mongoose.model<IBlogSchedule>('BlogSchedule', blogScheduleSchema);

export default BlogSchedule;
