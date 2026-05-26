"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendOrderReceipt = exports.sendPasswordResetEmail = exports.sendVerificationEmail = exports.sendEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const transporter = nodemailer_1.default.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});
const sendEmail = async (to, subject, html) => {
    try {
        await transporter.sendMail({
            from: `"SportAktiv" <${process.env.SMTP_USER}>`,
            to,
            subject,
            html,
        });
        console.log(`Email sent to ${to}`);
    }
    catch (error) {
        console.error('Error sending email:', error);
    }
};
exports.sendEmail = sendEmail;
const sendVerificationEmail = async (email, token) => {
    const url = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
    const html = `
    <h1>Верификација на вашата е-пошта</h1>
    <p>Ве молиме кликнете на линкот подолу за да ја верификувате вашата е-пошта:</p>
    <a href="${url}">${url}</a>
  `;
    await (0, exports.sendEmail)(email, 'Верификација на е-пошта | SportAktiv', html);
};
exports.sendVerificationEmail = sendVerificationEmail;
const sendPasswordResetEmail = async (email, token) => {
    const url = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    const html = `
    <h1>Ресетирање на лозинка</h1>
    <p>Ве молиме кликнете на линкот подолу за да ја ресетирате вашата лозинка:</p>
    <a href="${url}">${url}</a>
  `;
    await (0, exports.sendEmail)(email, 'Ресетирање на лозинка | SportAktiv', html);
};
exports.sendPasswordResetEmail = sendPasswordResetEmail;
const sendOrderReceipt = async (email, order) => {
    const html = `
    <h1>Ви благодариме за вашата нарачка!</h1>
    <p>Вашата нарачка #${order.id} е успешно направена.</p>
    <p>Вкупно: ${order.totalMk} МКД</p>
    <p>Адреса: ${order.address}</p>
    <p>Статус: ${order.status}</p>
  `;
    await (0, exports.sendEmail)(email, 'Потврда за нарачка | SportAktiv', html);
};
exports.sendOrderReceipt = sendOrderReceipt;
