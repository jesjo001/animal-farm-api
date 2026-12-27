/**
 * Blog Scheduler Cron Job
 * 
 * Runs every hour to check for due blog schedules and generate posts.
 * 
 * Usage in server.ts:
 *   import { startBlogScheduler } from './jobs/blogScheduler';
 *   startBlogScheduler();
 */

import cron from 'node-cron';
import logger from '../config/logger';

let scheduledTask: cron.ScheduledTask | null = null;

/**
 * Start the blog scheduler cron job
 * Runs every hour at minute 0 (e.g., 1:00, 2:00, 3:00...)
 */
export function startBlogScheduler() {
  if (scheduledTask) {
    logger.info('Blog scheduler already running');
    return;
  }

  // Run every hour
  scheduledTask = cron.schedule('0 * * * *', async () => {
    try {
      logger.info('Running blog schedule processor...');
      
      // Dynamic import to avoid circular dependencies at startup
      const { processBlogSchedules } = await import('../controllers/admin.controller');
      await processBlogSchedules();
      
      logger.info('Blog schedule processor completed');
    } catch (error) {
      logger.error('Blog schedule processor failed:', error);
    }
  }, {
    timezone: 'UTC',
  });

  logger.info('Blog scheduler started (runs every hour)');
}

/**
 * Stop the blog scheduler
 */
export function stopBlogScheduler() {
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
    logger.info('Blog scheduler stopped');
  }
}

/**
 * Run the blog scheduler manually (for testing)
 */
export async function runBlogSchedulerNow() {
  try {
    logger.info('Manually running blog schedule processor...');
    const { processBlogSchedules } = await import('../controllers/admin.controller');
    await processBlogSchedules();
    logger.info('Manual blog schedule processor completed');
  } catch (error) {
    logger.error('Manual blog schedule processor failed:', error);
  }
}
