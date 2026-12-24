import { envConfig } from '../config/env.config.js';
import ApiError from '../utils/apiError.util.js';
import { logger } from '../utils/logger.util.js';

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';

export const sendMail = async ({ to, subject, html, text }) => {
  const { BREVO_API_KEY, MAIL_FROM_EMAIL, MAIL_FROM_NAME } = envConfig;
  if (!BREVO_API_KEY || !MAIL_FROM_EMAIL) {
    logger.error('Brevo is not configured: set BREVO_API_KEY and MAIL_FROM_EMAIL in .env');
    throw new ApiError(503, 'The email service is not available right now. Please try again later.');
  }

  let res;
  try {
    res = await fetch(BREVO_URL, {
      method: 'POST',
      headers: { accept: 'application/json', 'content-type': 'application/json', 'api-key': BREVO_API_KEY },
      body: JSON.stringify({
        sender: { name: MAIL_FROM_NAME, email: MAIL_FROM_EMAIL },
        to: [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
      signal: AbortSignal.timeout(10000),
    });
  } catch (err) {
    logger.error('Brevo request failed:', err.message);
    throw new ApiError(502, 'We could not send the email. Please try again.');
  }

  if (!res.ok) {
    logger.error('Brevo rejected the email:', res.status, await res.text().catch(() => ''));
    throw new ApiError(502, 'We could not send the email. Please try again.');
  }
};

const TITLES = {
  admin2fa: { subject: 'Your Basobas Nepal admin login code', intro: 'Use this code to finish logging in as admin.' },
  signup: { subject: 'Verify your Basobas Nepal account', intro: 'Use this code to finish creating your account.' },
  reset: { subject: 'Reset your Basobas Nepal password', intro: 'Use this code to choose a new password.' },
};

export const sendOtpEmail = ({ to, name, code, purpose }) => {
  const { subject, intro } = TITLES[purpose];
  return sendMail({
    to,
    subject,
    text: `Hi ${name || 'there'}, ${intro} Your code is ${code}. It expires in 5 minutes. If you did not ask for it, ignore this email.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;background:#faf8f2;padding:24px;border-radius:8px">
        <h2 style="margin:0 0 8px;color:#111">Basobas <span style="color:#b88a22">Nepal</span></h2>
        <p style="color:#333">Hi ${name || 'there'}, ${intro}</p>
        <p style="font-size:32px;letter-spacing:8px;font-weight:bold;color:#111;background:#fff;border:1px solid #e8e2d5;border-radius:8px;text-align:center;padding:16px">${code}</p>
        <p style="color:#555;font-size:14px">This code expires in <b>5 minutes</b>. If you did not ask for it, you can safely ignore this email.</p>
      </div>`,
  });
};