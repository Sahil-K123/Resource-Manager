import { sql, poolPromise } from '../core/database';
import nodemailer from 'nodemailer';
import { IEmailService } from "../interfaces/IEmailService";

export class EmailService implements IEmailService {
    private transporter: nodemailer.Transporter;

    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.ethereal.email',
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });
    }

    /**
     * Sends a real email using nodemailer and saves it to the database
     */
    async sendEmail(recipient: string, subject: string, body: string): Promise<void> {
        try {
            const finalRecipient = process.env.TEST_EMAIL || recipient;

            console.log(`\x1b[36m[EmailService]\x1b[0m Sending email to ${finalRecipient}...`);
            const info = await this.transporter.sendMail({
                from: process.env.EMAIL_FROM || '"PRM System" <no-reply@prm.com>',
                to: finalRecipient,
                subject: subject,
                text: body, // Plain text body
            });

            console.log(`\x1b[32m[EmailService]\x1b[0m Email sent successfully: ${info.messageId}`);
            if (process.env.SMTP_HOST?.includes('ethereal')) {
                console.log(`\x1b[33mPreview URL:\x1b[0m ${nodemailer.getTestMessageUrl(info)}`);
            }

        } catch (error) {
            console.error('\x1b[31m[EmailService]\x1b[0m Failed to send email via SMTP:', error);
            console.log('\x1b[33mFalling back to console logging for email content:\x1b[0m\n' + body);
        }
        try {
            const pool = await poolPromise;
            await pool.request()
                .input('RecipientEmail', sql.NVarChar, recipient)
                .input('Subject', sql.NVarChar, subject)
                .input('Body', sql.NVarChar, body)
                .query(`
                    INSERT INTO notifications (recipient_email, subject, body, sent_at)
                    VALUES (@RecipientEmail, @Subject, @Body, GETDATE())
                `);
        } catch (dbError) {
            console.error('\x1b[31m[EmailService]\x1b[0m Failed to save email to database:', dbError);
        }
    }

    /**
     * Retrieves all sent notifications
     */
    async getNotifications(): Promise<any[]> {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT * FROM notifications ORDER BY sent_at DESC');
        return result.recordset;
    }
}
