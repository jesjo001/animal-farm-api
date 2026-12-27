import mongoose, { Document } from 'mongoose';
export interface IEmailLog extends Document {
    _id: mongoose.Types.ObjectId;
    subject: string;
    body: string;
    templateName?: string;
    recipientType: 'all' | 'plan' | 'specific';
    recipientCount: number;
    recipients: Array<{
        email: string;
        name: string;
    }>;
    sentBy: mongoose.Types.ObjectId;
    status: 'queued' | 'sent' | 'failed';
    errorMessage?: string;
    createdAt: Date;
}
declare const EmailLog: mongoose.Model<IEmailLog, {}, {}, {}, mongoose.Document<unknown, {}, IEmailLog, {}, {}> & IEmailLog & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default EmailLog;
//# sourceMappingURL=EmailLog.model.d.ts.map