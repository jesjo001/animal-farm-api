"use strict";
/**
 * Blog Scheduler Cron Job
 *
 * Runs every hour to check for due blog schedules and generate posts.
 *
 * Usage in server.ts:
 *   import { startBlogScheduler } from './jobs/blogScheduler';
 *   startBlogScheduler();
 */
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
exports.startBlogScheduler = startBlogScheduler;
exports.stopBlogScheduler = stopBlogScheduler;
exports.runBlogSchedulerNow = runBlogSchedulerNow;
const node_cron_1 = __importDefault(require("node-cron"));
const logger_1 = __importDefault(require("../config/logger"));
let scheduledTask = null;
/**
 * Start the blog scheduler cron job
 * Runs every hour at minute 0 (e.g., 1:00, 2:00, 3:00...)
 */
function startBlogScheduler() {
    if (scheduledTask) {
        logger_1.default.info('Blog scheduler already running');
        return;
    }
    // Run every hour
    scheduledTask = node_cron_1.default.schedule('0 * * * *', async () => {
        try {
            logger_1.default.info('Running blog schedule processor...');
            // Dynamic import to avoid circular dependencies at startup
            const { processBlogSchedules } = await Promise.resolve().then(() => __importStar(require('../controllers/admin.controller')));
            await processBlogSchedules();
            logger_1.default.info('Blog schedule processor completed');
        }
        catch (error) {
            logger_1.default.error('Blog schedule processor failed:', error);
        }
    }, {
        timezone: 'UTC',
    });
    logger_1.default.info('Blog scheduler started (runs every hour)');
}
/**
 * Stop the blog scheduler
 */
function stopBlogScheduler() {
    if (scheduledTask) {
        scheduledTask.stop();
        scheduledTask = null;
        logger_1.default.info('Blog scheduler stopped');
    }
}
/**
 * Run the blog scheduler manually (for testing)
 */
async function runBlogSchedulerNow() {
    try {
        logger_1.default.info('Manually running blog schedule processor...');
        const { processBlogSchedules } = await Promise.resolve().then(() => __importStar(require('../controllers/admin.controller')));
        await processBlogSchedules();
        logger_1.default.info('Manual blog schedule processor completed');
    }
    catch (error) {
        logger_1.default.error('Manual blog schedule processor failed:', error);
    }
}
//# sourceMappingURL=blogScheduler.js.map