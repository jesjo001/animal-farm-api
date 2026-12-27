"use strict";
/**
 * Email Templates for FarmFlow Admin
 *
 * Usage:
 *   import { emailTemplates, renderTemplate } from '../services/emailTemplates';
 *   const html = renderTemplate('welcome', { userName: 'John', farmName: 'Green Valley' });
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.renderTemplate = renderTemplate;
exports.getTemplateList = getTemplateList;
const templates = {
    // ==================== WELCOME ====================
    welcome: {
        name: 'Welcome',
        subject: 'Welcome to FarmFlow, {{userName}}! 🌱',
        html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="margin:0;padding:0;background:#f8faf8;font-family:Inter,system-ui,sans-serif;">
        <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
          <div style="text-align:center;margin-bottom:32px;">
            <div style="display:inline-block;width:48px;height:48px;border-radius:12px;background:linear-gradient(135deg,#16a34a,#15803d);text-align:center;line-height:48px;">
              <span style="color:white;font-size:24px;">🌿</span>
            </div>
            <h1 style="margin:16px 0 0;font-size:24px;color:#1a1a1a;">Welcome to FarmFlow!</h1>
          </div>
          <div style="background:white;border-radius:12px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
            <p style="font-size:16px;color:#333;line-height:1.6;">Hi <strong>{{userName}}</strong>,</p>
            <p style="font-size:16px;color:#333;line-height:1.6;">Welcome to <strong>FarmFlow</strong> — your farm <strong>{{farmName}}</strong> is now set up!</p>
            <p style="font-size:16px;color:#333;line-height:1.6;">Here's what you can do to get started:</p>
            <div style="margin:24px 0;">
              <div style="display:flex;align-items:flex-start;margin-bottom:16px;">
                <span style="background:#dcfce7;border-radius:50%;width:28px;height:28px;text-align:center;line-height:28px;font-size:14px;margin-right:12px;flex-shrink:0;">🐔</span>
                <div>
                  <strong style="color:#1a1a1a;">Add your animals</strong>
                  <p style="margin:2px 0 0;color:#666;font-size:14px;">Record your livestock with breed, location, and health status.</p>
                </div>
              </div>
              <div style="display:flex;align-items:flex-start;margin-bottom:16px;">
                <span style="style="background:#fef3c7;border-radius:50%;width:28px;height:28px;text-align:center;line-height:28px;font-size:14px;margin-right:12px;flex-shrink:0;">🥚</span>
                <div>
                  <strong style="color:#1a1a1a;">Track production</strong>
                  <p style="margin:2px 0 0;color:#666;font-size:14px;">Log daily egg collection and monitor trends.</p>
                </div>
              </div>
              <div style="display:flex;align-items:flex-start;margin-bottom:16px;">
                <span style="background:#dbeafe;border-radius:50%;width:28px;height:28px;text-align:center;line-height:28px;font-size:14px;margin-right:12px;flex-shrink:0;">💰</span>
                <div>
                  <strong style="color:#1a1a1a;">Manage finances</strong>
                  <p style="margin:2px 0 0;color:#666;font-size:14px;">Record sales, expenses, and track your farm's profitability.</p>
                </div>
              </div>
            </div>
            <div style="text-align:center;margin:32px 0;">
              <a href="{{dashboardUrl}}" style="display:inline-block;padding:12px 32px;background:linear-gradient(135deg,#16a34a,#15803d);color:white;text-decoration:none;border-radius:8px;font-weight:600;font-size:16px;">Go to Dashboard →</a>
            </div>
            <p style="font-size:14px;color:#666;line-height:1.6;">Need help? Reply to this email or visit our <a href="{{helpUrl}}" style="color:#16a34a;">help center</a>.</p>
          </div>
          <p style="text-align:center;font-size:12px;color:#999;margin-top:24px;">© 2026 FarmFlow. All rights reserved.</p>
        </div>
      </body>
      </html>
    `,
    },
    // ==================== PLAN UPGRADED ====================
    planUpgraded: {
        name: 'Plan Upgraded',
        subject: '🎉 Your FarmFlow plan has been upgraded!',
        html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="margin:0;padding:0;background:#f8faf8;font-family:Inter,system-ui,sans-serif;">
        <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
          <div style="text-align:center;margin-bottom:32px;">
            <span style="font-size:48px;">🎉</span>
            <h1 style="margin:16px 0 0;font-size:24px;color:#1a1a1a;">Plan Upgraded!</h1>
          </div>
          <div style="background:white;border-radius:12px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
            <p style="font-size:16px;color:#333;line-height:1.6;">Hi <strong>{{userName}}</strong>,</p>
            <p style="font-size:16px;color:#333;line-height:1.6;">Great news! Your farm <strong>{{farmName}}</strong> has been upgraded to the <strong style="color:#16a34a;">{{newPlan}}</strong> plan.</p>
            <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:16px;margin:24px 0;">
              <p style="margin:0;font-size:14px;color:#166534;"><strong>Your new features:</strong></p>
              <ul style="margin:8px 0 0;padding-left:20px;color:#166534;font-size:14px;">
                {{#each features}}
                <li style="margin-bottom:4px;">✓ {{this}}</li>
                {{/each}}
              </ul>
            </div>
            <div style="text-align:center;margin:32px 0;">
              <a href="{{dashboardUrl}}" style="display:inline-block;padding:12px 32px;background:linear-gradient(135deg,#16a34a,#15803d);color:white;text-decoration:none;border-radius:8px;font-weight:600;">Explore Your New Features →</a>
            </div>
          </div>
          <p style="text-align:center;font-size:12px;color:#999;margin-top:24px;">© 2026 FarmFlow. All rights reserved.</p>
        </div>
      </body>
      </html>
    `,
    },
    // ==================== ANNOUNCEMENT ====================
    announcement: {
        name: 'Announcement',
        subject: '{{title}}',
        html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="margin:0;padding:0;background:#f8faf8;font-family:Inter,system-ui,sans-serif;">
        <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
          <div style="text-align:center;margin-bottom:32px;">
            <div style="display:inline-block;width:48px;height:48px;border-radius:12px;background:linear-gradient(135deg,#16a34a,#15803d);text-align:center;line-height:48px;">
              <span style="color:white;font-size:24px;">📢</span>
            </div>
          </div>
          <div style="background:white;border-radius:12px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
            <h1 style="margin:0 0 16px;font-size:22px;color:#1a1a1a;">{{title}}</h1>
            <div style="font-size:16px;color:#333;line-height:1.6;">
              {{content}}
            </div>
            {{#if ctaUrl}}
            <div style="text-align:center;margin:32px 0;">
              <a href="{{ctaUrl}}" style="display:inline-block;padding:12px 32px;background:linear-gradient(135deg,#16a34a,#15803d);color:white;text-decoration:none;border-radius:8px;font-weight:600;">{{ctaText}}</a>
            </div>
            {{/if}}
          </div>
          <p style="text-align:center;font-size:12px;color:#999;margin-top:24px;">© 2026 FarmFlow. All rights reserved.</p>
        </div>
      </body>
      </html>
    `,
    },
    // ==================== WEEKLY DIGEST ====================
    weeklyDigest: {
        name: 'Weekly Digest',
        subject: '📊 Your Weekly Farm Summary — {{weekRange}}',
        html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="margin:0;padding:0;background:#f8faf8;font-family:Inter,system-ui,sans-serif;">
        <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
          <div style="text-align:center;margin-bottom:32px;">
            <span style="font-size:48px;">📊</span>
            <h1 style="margin:16px 0 0;font-size:22px;color:#1a1a1a;">Weekly Farm Summary</h1>
            <p style="color:#666;margin:4px 0 0;">{{weekRange}}</p>
          </div>
          <div style="background:white;border-radius:12px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
            <p style="font-size:16px;color:#333;line-height:1.6;">Hi <strong>{{userName}}</strong>,</p>
            <p style="font-size:16px;color:#333;line-height:1.6;">Here's what happened on <strong>{{farmName}}</strong> this week:</p>
            <div style="margin:24px 0;">
              <div style="display:flex;align-items:center;padding:12px;background:#f0fdf4;border-radius:8px;margin-bottom:8px;">
                <span style="font-size:24px;margin-right:12px;">🐔</span>
                <div>
                  <strong style="color:#1a1a1a;">{{totalAnimals}} Animals</strong>
                  <p style="margin:2px 0 0;color:#666;font-size:14px;">{{animalChange}} from last week</p>
                </div>
              </div>
              <div style="display:flex;align-items:center;padding:12px;background:#fefce8;border-radius:8px;margin-bottom:8px;">
                <span style="font-size:24px;margin-right:12px;">🥚</span>
                <div>
                  <strong style="color:#1a1a1a;">{{eggCount}} Eggs Collected</strong>
                  <p style="margin:2px 0 0;color:#666;font-size:14px;">{{eggChange}} from last week</p>
                </div>
              </div>
              <div style="display:flex;align-items:center;padding:12px;background:#f0f9ff;border-radius:8px;margin-bottom:8px;">
                <span style="font-size:24px;margin-right:12px;">💰</span>
                <div>
                  <strong style="color:#1a1a1a;">{{revenue}} Revenue</strong>
                  <p style="margin:2px 0 0;color:#666;font-size:14px;">{{expense}} in expenses</p>
                </div>
              </div>
            </div>
            <div style="text-align:center;margin:32px 0;">
              <a href="{{dashboardUrl}}" style="display:inline-block;padding:12px 32px;background:linear-gradient(135deg,#16a34a,#15803d);color:white;text-decoration:none;border-radius:8px;font-weight:600;">View Full Dashboard →</a>
            </div>
          </div>
          <p style="text-align:center;font-size:12px;color:#999;margin-top:24px;">© 2026 FarmFlow. All rights reserved.</p>
        </div>
      </body>
      </html>
    `,
    },
    // ==================== ACCOUNT DEACTIVATED ====================
    accountDeactivated: {
        name: 'Account Deactivated',
        subject: 'Your FarmFlow account has been deactivated',
        html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="margin:0;padding:0;background:#f8faf8;font-family:Inter,system-ui,sans-serif;">
        <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
          <div style="background:white;border-radius:12px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
            <p style="font-size:16px;color:#333;line-height:1.6;">Hi <strong>{{userName}}</strong>,</p>
            <p style="font-size:16px;color:#333;line-height:1.6;">Your FarmFlow account has been deactivated by an administrator.</p>
            <p style="font-size:16px;color:#333;line-height:1.6;">If you believe this is an error, please contact our support team.</p>
            <div style="text-align:center;margin:32px 0;">
              <a href="mailto:support@farmflow.com" style="display:inline-block;padding:12px 32px;background:#666;color:white;text-decoration:none;border-radius:8px;font-weight:600;">Contact Support</a>
            </div>
          </div>
          <p style="text-align:center;font-size:12px;color:#999;margin-top:24px;">© 2026 FarmFlow. All rights reserved.</p>
        </div>
      </body>
      </html>
    `,
    },
};
/**
 * Simple template renderer — replaces {{variable}} placeholders
 * Supports {{#each items}}...{{/each}} for basic loops
 */
function renderTemplate(templateName, variables) {
    const template = templates[templateName];
    if (!template) {
        throw new Error(`Email template "${templateName}" not found`);
    }
    let html = template.html;
    let subject = template.subject;
    // Handle {{#each}} blocks (simplified)
    html = html.replace(/\{\{#each (\w+)\}\}([\s\S]*?)\{\{\/each\}\}/g, (_, key, inner) => {
        const arr = variables[key];
        if (!Array.isArray(arr))
            return '';
        return arr.map((item) => inner.replace(/\{\{this\}\}/g, String(item))).join('');
    });
    // Handle {{#if}} blocks
    html = html.replace(/\{\{#if (\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (_, key, inner) => {
        return variables[key] ? inner : '';
    });
    // Replace simple {{variable}} placeholders
    for (const [key, value] of Object.entries(variables)) {
        if (typeof value === 'string' || typeof value === 'number') {
            const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
            html = html.replace(regex, String(value));
            subject = subject.replace(regex, String(value));
        }
    }
    return { subject, html };
}
/**
 * Get list of available templates with descriptions
 */
function getTemplateList() {
    return Object.entries(templates).map(([key, tmpl]) => ({
        id: key,
        name: tmpl.name,
        subject: tmpl.subject,
    }));
}
exports.default = templates;
//# sourceMappingURL=emailTemplates.js.map