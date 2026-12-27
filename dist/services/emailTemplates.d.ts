/**
 * Email Templates for FarmFlow Admin
 *
 * Usage:
 *   import { emailTemplates, renderTemplate } from '../services/emailTemplates';
 *   const html = renderTemplate('welcome', { userName: 'John', farmName: 'Green Valley' });
 */
export interface EmailTemplate {
    name: string;
    subject: string;
    html: string;
}
declare const templates: Record<string, EmailTemplate>;
/**
 * Simple template renderer — replaces {{variable}} placeholders
 * Supports {{#each items}}...{{/each}} for basic loops
 */
export declare function renderTemplate(templateName: string, variables: Record<string, any>): {
    subject: string;
    html: string;
};
/**
 * Get list of available templates with descriptions
 */
export declare function getTemplateList(): {
    id: string;
    name: string;
    subject: string;
}[];
export default templates;
//# sourceMappingURL=emailTemplates.d.ts.map