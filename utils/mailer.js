require('dotenv').config();
const nodemailer = require('nodemailer');

function createTransporter() {
  if (!process.env.MAIL_USER || !process.env.MAIL_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.MAIL_HOST || 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS, // Gmail App Password (not your login password)
    },
  });
}

async function sendMail({ to, subject, html }) {
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[MAIL] No mail config — skipping: ${subject}`);
    return { skipped: true };
  }
  try {
    const info = await transporter.sendMail({
      from: `"${process.env.MAIL_FROM_NAME || 'NSB Engineering HR'}" <${process.env.MAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`[MAIL] Sent to ${to}: ${subject}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error(`[MAIL] Failed to send to ${to}:`, err.message);
    return { success: false, error: err.message };
  }
}

module.exports = { sendMail };
