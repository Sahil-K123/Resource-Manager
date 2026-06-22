import { sql, poolPromise } from "../core/database";
import nodemailer from "nodemailer";

export interface IEmailService {
    sendEmail(recipient: string, subject: string, body: string): Promise<void>;
    getNotifications(): Promise<any[]>;
}
