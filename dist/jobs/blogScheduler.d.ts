/**
 * Blog Scheduler Cron Job
 *
 * Runs every hour to check for due blog schedules and generate posts.
 *
 * Usage in server.ts:
 *   import { startBlogScheduler } from './jobs/blogScheduler';
 *   startBlogScheduler();
 */
/**
 * Start the blog scheduler cron job
 * Runs every hour at minute 0 (e.g., 1:00, 2:00, 3:00...)
 */
export declare function startBlogScheduler(): void;
/**
 * Stop the blog scheduler
 */
export declare function stopBlogScheduler(): void;
/**
 * Run the blog scheduler manually (for testing)
 */
export declare function runBlogSchedulerNow(): Promise<void>;
//# sourceMappingURL=blogScheduler.d.ts.map