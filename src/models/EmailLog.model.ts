import mongoose, { Document, Schema } from 'mongoose';

export interface IEmailLog extends Document {
  _id: mongoose.Types.ObjectId;
  subject: string;
  body: string;
  templateName?: string;
  recipientType: 'all' | 'plan' | 'specific';
  recipientCount: number;
  recipients: Array<{ email: string; name: string }>;
  sentBy: mongoose.Types.ObjectId;
  status: 'queued' | 'sent' | 'failed';
  errorMessage?: string;
  createdAt: Date;
}

const emailLogSchema = new Schema<IEmailLog>({
  subject: {
    type: String,
    required: true,
  },
  body: {
    type: String,
    required: true,
  },
  templateName: {
    type: String,
  },
  recipientType: {
    type: String,
    enum: ['all', 'plan', 'specific'],
    required: true,
  },
  recipientCount: {
    type: Number,
    required: true,
  },
  recipients: [{
    email: String,
    name: String,
  }],
  sentBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['queued', 'sent', 'failed'],
    default: 'queued',
  },
  errorMessage: {
    type: String,
  },
}, {
  timestamps: true,
});

emailLogSchema.index({ createdAt: -1 });
emailLogSchema.index({ sentBy: 1 });

const EmailLog = mongoose.model<IEmailLog>('EmailLog', emailLogSchema);

export default EmailLog;
