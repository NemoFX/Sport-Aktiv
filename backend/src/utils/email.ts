import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendEmail = async (to: string, subject: string, html: string) => {
  try {
    await transporter.sendMail({
      from: `"SportAktiv" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

export const sendVerificationEmail = async (email: string, token: string) => {
  const url = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
  const html = `
    <h1>Верификација на вашата е-пошта</h1>
    <p>Ве молиме кликнете на линкот подолу за да ја верификувате вашата е-пошта:</p>
    <a href="${url}">${url}</a>
  `;
  await sendEmail(email, 'Верификација на е-пошта | SportAktiv', html);
};

export const sendPasswordResetEmail = async (email: string, token: string) => {
  const url = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
  const html = `
    <h1>Ресетирање на лозинка</h1>
    <p>Ве молиме кликнете на линкот подолу за да ја ресетирате вашата лозинка:</p>
    <a href="${url}">${url}</a>
  `;
  await sendEmail(email, 'Ресетирање на лозинка | SportAktiv', html);
};

export const sendOrderReceipt = async (email: string, order: any) => {
  const html = `
    <h1>Ви благодариме за вашата нарачка!</h1>
    <p>Вашата нарачка #${order.id} е успешно направена.</p>
    <p>Вкупно: ${order.totalMk} МКД</p>
    <p>Адреса: ${order.address}</p>
    <p>Статус: ${order.status}</p>
  `;
  await sendEmail(email, 'Потврда за нарачка | SportAktiv', html);
};
