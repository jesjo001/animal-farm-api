"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.processBlogSchedules = exports.getBlogStats = exports.toggleBlogSchedule = exports.deleteBlogSchedule = exports.createBlogSchedule = exports.getBlogSchedules = exports.generateBulkBlogPosts = exports.generateBlogPost = exports.deleteBlogPost = exports.updateBlogPost = exports.createBlogPost = exports.getBlogPost = exports.getBlogPosts = exports.sendEmailToUsers = exports.previewEmailTemplate = exports.getEmailTemplates = exports.updateTenantPlan = exports.getAllTenants = exports.toggleUserActive = exports.updateUserRole = exports.getAllUsers = exports.getAdminStats = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const logger_1 = __importDefault(require("../config/logger"));
// Inline models to avoid import issues
const Schema = mongoose_1.default.Schema;
const userSchema = new Schema({
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    name: String,
    email: String,
    password: String,
    role: String,
    isActive: { type: Boolean, default: true },
    lastLogin: Date,
    referralCode: String,
}, { timestamps: true });
const tenantSchema = new Schema({
    name: String,
    ownerName: String,
    email: String,
    phone: String,
    currency: { type: String, default: 'USD' },
    isActive: { type: Boolean, default: true },
    subscriptionPlan: { type: String, enum: ['free', 'basic', 'pro', 'business'], default: 'free' },
}, { timestamps: true });
const blogPostSchema = new Schema({
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    content: { type: String, required: true },
    excerpt: { type: String, required: true },
    coverImage: String,
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
    tags: [String],
    category: { type: String, default: 'farming' },
    isAIGenerated: { type: Boolean, default: false },
    publishedAt: Date,
}, { timestamps: true });
const blogScheduleSchema = new Schema({
    name: { type: String, required: true },
    topics: [String],
    count: { type: Number, required: true },
    generated: { type: Number, default: 0 },
    interval: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'weekly' },
    nextRunAt: { type: Date, required: true },
    lastRunAt: Date,
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });
const User = mongoose_1.default.models.User || mongoose_1.default.model('User', userSchema);
const Tenant = mongoose_1.default.models.Tenant || mongoose_1.default.model('Tenant', tenantSchema);
const BlogPost = mongoose_1.default.models.BlogPost || mongoose_1.default.model('BlogPost', blogPostSchema);
const BlogSchedule = mongoose_1.default.models.BlogSchedule || mongoose_1.default.model('BlogSchedule', blogScheduleSchema);
// ==================== DASHBOARD STATS ====================
const getAdminStats = async (req, res, next) => {
    try {
        const [totalUsers, totalTenants, planBreakdown, recentUsers, activeTenants] = await Promise.all([
            User.countDocuments(),
            Tenant.countDocuments(),
            Tenant.aggregate([
                { $group: { _id: '$subscriptionPlan', count: { $sum: 1 } } }
            ]),
            User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt isActive'),
            Tenant.countDocuments({ isActive: true }),
        ]);
        const planStats = { free: 0, basic: 0, pro: 0, business: 0 };
        planBreakdown.forEach((p) => { planStats[p._id] = p.count; });
        // Revenue estimate (simplified)
        const monthlyRevenue = (planStats.basic * 10) + (planStats.pro * 25) + (planStats.business * 100);
        res.json({
            success: true,
            data: {
                totalUsers,
                totalTenants,
                activeTenants,
                planBreakdown: planStats,
                monthlyRevenue,
                recentUsers,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getAdminStats = getAdminStats;
// ==================== USER MANAGEMENT ====================
const getAllUsers = async (req, res, next) => {
    try {
        const { page = '1', limit = '20', search, role, plan } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        const filter = {};
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
            ];
        }
        if (role)
            filter.role = role;
        const [users, total] = await Promise.all([
            User.find(filter)
                .populate('tenantId', 'name subscriptionPlan')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .select('-password'),
            User.countDocuments(filter),
        ]);
        res.json({
            success: true,
            data: {
                users,
                total,
                page: pageNum,
                pages: Math.ceil(total / limitNum),
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getAllUsers = getAllUsers;
const updateUserRole = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const { role } = req.body;
        const user = await User.findByIdAndUpdate(userId, { role }, { new: true }).select('-password');
        if (!user) {
            return res.status(404).json({ success: false, error: { message: 'User not found' } });
        }
        res.json({ success: true, data: user });
    }
    catch (error) {
        next(error);
    }
};
exports.updateUserRole = updateUserRole;
const toggleUserActive = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, error: { message: 'User not found' } });
        }
        user.isActive = !user.isActive;
        await user.save();
        res.json({ success: true, data: { isActive: user.isActive } });
    }
    catch (error) {
        next(error);
    }
};
exports.toggleUserActive = toggleUserActive;
const getAllTenants = async (req, res, next) => {
    try {
        const { page = '1', limit = '20', plan } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        const filter = {};
        if (plan)
            filter.subscriptionPlan = plan;
        const [tenants, total] = await Promise.all([
            Tenant.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum),
            Tenant.countDocuments(filter),
        ]);
        // Get user counts per tenant
        const tenantIds = tenants.map(t => t._id);
        const userCounts = await User.aggregate([
            { $match: { tenantId: { $in: tenantIds } } },
            { $group: { _id: '$tenantId', count: { $sum: 1 } } },
        ]);
        const userCountMap = {};
        userCounts.forEach((uc) => { userCountMap[uc._id.toString()] = uc.count; });
        const tenantsWithCounts = tenants.map(t => ({
            ...t.toObject(),
            userCount: userCountMap[t._id.toString()] || 0,
        }));
        res.json({
            success: true,
            data: {
                tenants: tenantsWithCounts,
                total,
                page: pageNum,
                pages: Math.ceil(total / limitNum),
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getAllTenants = getAllTenants;
const updateTenantPlan = async (req, res, next) => {
    try {
        const { tenantId } = req.params;
        const { subscriptionPlan } = req.body;
        const tenant = await Tenant.findByIdAndUpdate(tenantId, { subscriptionPlan }, { new: true });
        if (!tenant) {
            return res.status(404).json({ success: false, error: { message: 'Tenant not found' } });
        }
        res.json({ success: true, data: tenant });
    }
    catch (error) {
        next(error);
    }
};
exports.updateTenantPlan = updateTenantPlan;
// ==================== EMAIL ====================
const getEmailTemplates = async (req, res, next) => {
    try {
        const { getTemplateList } = await Promise.resolve().then(() => __importStar(require('../services/emailTemplates')));
        const templates = getTemplateList();
        res.json({ success: true, data: templates });
    }
    catch (error) {
        next(error);
    }
};
exports.getEmailTemplates = getEmailTemplates;
const previewEmailTemplate = async (req, res, next) => {
    try {
        const { templateName, variables } = req.body;
        const { renderTemplate } = await Promise.resolve().then(() => __importStar(require('../services/emailTemplates')));
        const rendered = renderTemplate(templateName, variables || {});
        res.json({ success: true, data: rendered });
    }
    catch (error) {
        next(error);
    }
};
exports.previewEmailTemplate = previewEmailTemplate;
const sendEmailToUsers = async (req, res, next) => {
    try {
        const { subject, body, recipientType, userIds } = req.body;
        if (!subject || !body) {
            return res.status(400).json({ success: false, error: { message: 'Subject and body are required' } });
        }
        let recipients = [];
        if (recipientType === 'all') {
            recipients = await User.find({ isActive: true }).select('email name');
        }
        else if (recipientType === 'plan' && req.body.plan) {
            const tenantIds = await Tenant.find({ subscriptionPlan: req.body.plan }).select('_id');
            recipients = await User.find({ tenantId: { $in: tenantIds }, isActive: true }).select('email name');
        }
        else if (recipientType === 'specific' && userIds?.length) {
            recipients = await User.find({ _id: { $in: userIds } }).select('email name');
        }
        // Log the email send (in production, integrate with email service like SendGrid/Resend)
        logger_1.default.info(`Admin email sent to ${recipients.length} users: ${subject}`);
        // For now, just return success with recipient count
        res.json({
            success: true,
            data: {
                message: `Email queued for ${recipients.length} recipients`,
                recipientCount: recipients.length,
                recipients: recipients.map((r) => ({ email: r.email, name: r.name })),
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.sendEmailToUsers = sendEmailToUsers;
// ==================== BLOG POSTS ====================
function slugify(text) {
    return text
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
}
const getBlogPosts = async (req, res, next) => {
    try {
        const { page = '1', limit = '20', status, search } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        const filter = {};
        if (status)
            filter.status = status;
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { excerpt: { $regex: search, $options: 'i' } },
            ];
        }
        const [posts, total] = await Promise.all([
            BlogPost.find(filter)
                .populate('author', 'name email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum),
            BlogPost.countDocuments(filter),
        ]);
        res.json({
            success: true,
            data: { posts, total, page: pageNum, pages: Math.ceil(total / limitNum) },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getBlogPosts = getBlogPosts;
const getBlogPost = async (req, res, next) => {
    try {
        const post = await BlogPost.findById(req.params.id).populate('author', 'name email');
        if (!post) {
            return res.status(404).json({ success: false, error: { message: 'Post not found' } });
        }
        res.json({ success: true, data: post });
    }
    catch (error) {
        next(error);
    }
};
exports.getBlogPost = getBlogPost;
const createBlogPost = async (req, res, next) => {
    try {
        const { title, content, excerpt, tags, category, status, coverImage } = req.body;
        const slug = slugify(title) + '-' + Date.now();
        const post = await BlogPost.create({
            title,
            slug,
            content,
            excerpt,
            tags: tags || [],
            category: category || 'farming',
            status: status || 'draft',
            coverImage,
            author: req.user._id,
            isAIGenerated: false,
        });
        res.status(201).json({ success: true, data: post });
    }
    catch (error) {
        next(error);
    }
};
exports.createBlogPost = createBlogPost;
const updateBlogPost = async (req, res, next) => {
    try {
        const { title, content, excerpt, tags, category, status, coverImage } = req.body;
        const update = {};
        if (title) {
            update.title = title;
            update.slug = slugify(title) + '-' + Date.now();
        }
        if (content)
            update.content = content;
        if (excerpt)
            update.excerpt = excerpt;
        if (tags)
            update.tags = tags;
        if (category)
            update.category = category;
        if (status) {
            update.status = status;
            if (status === 'published')
                update.publishedAt = new Date();
        }
        if (coverImage)
            update.coverImage = coverImage;
        const post = await BlogPost.findByIdAndUpdate(req.params.id, update, { new: true });
        if (!post) {
            return res.status(404).json({ success: false, error: { message: 'Post not found' } });
        }
        res.json({ success: true, data: post });
    }
    catch (error) {
        next(error);
    }
};
exports.updateBlogPost = updateBlogPost;
const deleteBlogPost = async (req, res, next) => {
    try {
        const post = await BlogPost.findByIdAndDelete(req.params.id);
        if (!post) {
            return res.status(404).json({ success: false, error: { message: 'Post not found' } });
        }
        res.json({ success: true, message: 'Post deleted' });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteBlogPost = deleteBlogPost;
// ==================== AI BLOG GENERATION ====================
const generateBlogPost = async (req, res, next) => {
    try {
        const { topic, category } = req.body;
        if (!topic) {
            return res.status(400).json({ success: false, error: { message: 'Topic is required' } });
        }
        // Dynamic import to avoid circular deps
        const { default: OpenAI } = await Promise.resolve().then(() => __importStar(require('openai')));
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        const completion = await openai.chat.completions.create({
            model: process.env.OPENAI_MODEL || 'gpt-4o',
            messages: [
                {
                    role: 'system',
                    content: `You are an expert agricultural writer for a farm management SaaS app called FarmFlow. Write informative, engaging blog posts about farming, livestock management, and agricultural technology. Write in a professional but accessible tone. Use markdown formatting. Include practical tips and actionable advice.`
                },
                {
                    role: 'user',
                    content: `Write a comprehensive blog post about: "${topic}"\n\nRespond in this exact JSON format:\n{\n  "title": "Blog post title",\n  "excerpt": "A compelling 2-3 sentence summary",\n  "content": "Full blog post in markdown (1000-2000 words)",\n  "tags": ["tag1", "tag2", "tag3"]\n}`
                }
            ],
            temperature: 0.7,
            max_tokens: 4000,
            response_format: { type: 'json_object' },
        });
        const response = JSON.parse(completion.choices[0].message.content || '{}');
        const slug = slugify(response.title) + '-' + Date.now();
        const post = await BlogPost.create({
            title: response.title,
            slug,
            content: response.content,
            excerpt: response.excerpt,
            tags: response.tags || [],
            category: category || 'farming',
            status: 'draft',
            author: req.user._id,
            isAIGenerated: true,
        });
        res.status(201).json({ success: true, data: post });
    }
    catch (error) {
        next(error);
    }
};
exports.generateBlogPost = generateBlogPost;
const generateBulkBlogPosts = async (req, res, next) => {
    try {
        const { topics, category } = req.body;
        if (!topics || !Array.isArray(topics) || topics.length === 0) {
            return res.status(400).json({ success: false, error: { message: 'Topics array is required' } });
        }
        const { default: OpenAI } = await Promise.resolve().then(() => __importStar(require('openai')));
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        const posts = [];
        for (const topic of topics) {
            try {
                const completion = await openai.chat.completions.create({
                    model: process.env.OPENAI_MODEL || 'gpt-4o',
                    messages: [
                        {
                            role: 'system',
                            content: `You are an expert agricultural writer for a farm management SaaS app called FarmFlow. Write informative, engaging blog posts about farming, livestock management, and agricultural technology.`
                        },
                        {
                            role: 'user',
                            content: `Write a blog post about: "${topic}"\n\nRespond in JSON:\n{\n  "title": "Title",\n  "excerpt": "2-3 sentence summary",\n  "content": "Full post in markdown (1000-1500 words)",\n  "tags": ["tag1", "tag2"]\n}`
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 3000,
                    response_format: { type: 'json_object' },
                });
                const response = JSON.parse(completion.choices[0].message.content || '{}');
                const slug = slugify(response.title) + '-' + Date.now();
                const post = await BlogPost.create({
                    title: response.title,
                    slug,
                    content: response.content,
                    excerpt: response.excerpt,
                    tags: response.tags || [],
                    category: category || 'farming',
                    status: 'draft',
                    author: req.user._id,
                    isAIGenerated: true,
                });
                posts.push(post);
                // Rate limit: wait 1 second between requests
                if (topics.indexOf(topic) < topics.length - 1) {
                    await new Promise(r => setTimeout(r, 1000));
                }
            }
            catch (err) {
                logger_1.default.error(`Failed to generate blog for topic "${topic}":`, err.message);
            }
        }
        res.status(201).json({
            success: true,
            data: { posts, generated: posts.length, total: topics.length },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.generateBulkBlogPosts = generateBulkBlogPosts;
// ==================== BLOG SCHEDULES ====================
const getBlogSchedules = async (req, res, next) => {
    try {
        const schedules = await BlogSchedule.find()
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: schedules });
    }
    catch (error) {
        next(error);
    }
};
exports.getBlogSchedules = getBlogSchedules;
const createBlogSchedule = async (req, res, next) => {
    try {
        const { name, topics, count, interval } = req.body;
        const now = new Date();
        let nextRunAt = new Date(now);
        if (interval === 'daily')
            nextRunAt.setDate(now.getDate() + 1);
        else if (interval === 'weekly')
            nextRunAt.setDate(now.getDate() + 7);
        else
            nextRunAt.setMonth(now.getMonth() + 1);
        const schedule = await BlogSchedule.create({
            name,
            topics: topics || [],
            count: count || 1,
            generated: 0,
            interval: interval || 'weekly',
            nextRunAt,
            isActive: true,
            createdBy: req.user._id,
        });
        res.status(201).json({ success: true, data: schedule });
    }
    catch (error) {
        next(error);
    }
};
exports.createBlogSchedule = createBlogSchedule;
const deleteBlogSchedule = async (req, res, next) => {
    try {
        await BlogSchedule.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Schedule deleted' });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteBlogSchedule = deleteBlogSchedule;
const toggleBlogSchedule = async (req, res, next) => {
    try {
        const schedule = await BlogSchedule.findById(req.params.id);
        if (!schedule) {
            return res.status(404).json({ success: false, error: { message: 'Schedule not found' } });
        }
        schedule.isActive = !schedule.isActive;
        await schedule.save();
        res.json({ success: true, data: schedule });
    }
    catch (error) {
        next(error);
    }
};
exports.toggleBlogSchedule = toggleBlogSchedule;
// ==================== BLOG STATS ====================
const getBlogStats = async (req, res, next) => {
    try {
        const { days = '30' } = req.query;
        const numDays = parseInt(days);
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - numDays);
        // Posts published per day
        const publishedPerDay = await BlogPost.aggregate([
            { $match: { status: 'published', publishedAt: { $gte: startDate } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$publishedAt' } },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);
        // Posts created per day (all statuses)
        const createdPerDay = await BlogPost.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);
        // Status breakdown
        const statusBreakdown = await BlogPost.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } },
        ]);
        // AI vs Human
        const aiVsHuman = await BlogPost.aggregate([
            { $group: { _id: '$isAIGenerated', count: { $sum: 1 } } },
        ]);
        // Total counts
        const [totalPosts, totalPublished, totalDrafts] = await Promise.all([
            BlogPost.countDocuments(),
            BlogPost.countDocuments({ status: 'published' }),
            BlogPost.countDocuments({ status: 'draft' }),
        ]);
        // Fill in missing days with 0 counts
        const publishedChart = [];
        const createdChart = [];
        const publishedMap = new Map(publishedPerDay.map((p) => [p._id, p.count]));
        const createdMap = new Map(createdPerDay.map((p) => [p._id, p.count]));
        for (let i = numDays - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            publishedChart.push({ date: label, count: publishedMap.get(dateStr) || 0 });
            createdChart.push({ date: label, count: createdMap.get(dateStr) || 0 });
        }
        const statusStats = { draft: 0, published: 0, archived: 0 };
        statusBreakdown.forEach((s) => { statusStats[s._id] = s.count; });
        const aiCount = aiVsHuman.find((a) => a._id === true)?.count || 0;
        const humanCount = aiVsHuman.find((a) => a._id === false)?.count || 0;
        res.json({
            success: true,
            data: {
                totalPosts,
                totalPublished,
                totalDrafts,
                aiGenerated: aiCount,
                humanWritten: humanCount,
                statusBreakdown: statusStats,
                publishedChart,
                createdChart,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getBlogStats = getBlogStats;
// Process due schedules (called by cron job)
const processBlogSchedules = async () => {
    try {
        const dueSchedules = await BlogSchedule.find({
            isActive: true,
            nextRunAt: { $lte: new Date() },
            $expr: { $lt: ['$generated', '$count'] },
        });
        for (const schedule of dueSchedules) {
            try {
                const { default: OpenAI } = await Promise.resolve().then(() => __importStar(require('openai')));
                const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
                // Pick a random topic from the schedule
                const topic = schedule.topics[Math.floor(Math.random() * schedule.topics.length)];
                const completion = await openai.chat.completions.create({
                    model: process.env.OPENAI_MODEL || 'gpt-4o',
                    messages: [
                        {
                            role: 'system',
                            content: `You are an expert agricultural writer for FarmFlow. Write informative blog posts about farming.`
                        },
                        {
                            role: 'user',
                            content: `Write a blog post about: "${topic}"\n\nJSON format:\n{\n  "title": "Title",\n  "excerpt": "Summary",\n  "content": "Full post in markdown",\n  "tags": ["tags"]\n}`
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 3000,
                    response_format: { type: 'json_object' },
                });
                const response = JSON.parse(completion.choices[0].message.content || '{}');
                const slug = slugify(response.title) + '-' + Date.now();
                await BlogPost.create({
                    title: response.title,
                    slug,
                    content: response.content,
                    excerpt: response.excerpt,
                    tags: response.tags || [],
                    category: 'farming',
                    status: 'draft',
                    author: schedule.createdBy,
                    isAIGenerated: true,
                });
                schedule.generated += 1;
                schedule.lastRunAt = new Date();
                // Calculate next run
                const next = new Date();
                if (schedule.interval === 'daily')
                    next.setDate(next.getDate() + 1);
                else if (schedule.interval === 'weekly')
                    next.setDate(next.getDate() + 7);
                else
                    next.setMonth(next.getMonth() + 1);
                schedule.nextRunAt = next;
                // Deactivate if all generated
                if (schedule.generated >= schedule.count) {
                    schedule.isActive = false;
                }
                await schedule.save();
                logger_1.default.info(`Generated blog post for schedule "${schedule.name}": ${response.title}`);
            }
            catch (err) {
                logger_1.default.error(`Failed to process schedule "${schedule.name}":`, err.message);
            }
        }
    }
    catch (error) {
        logger_1.default.error('Error processing blog schedules:', error);
    }
};
exports.processBlogSchedules = processBlogSchedules;
//# sourceMappingURL=admin.controller.js.map