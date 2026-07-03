import sgMail from '@sendgrid/mail';
import { logger } from './logger';

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

const FROM = process.env.EMAIL_FROM || 'noreply@rapidrepair.com';

export async function sendVerificationEmail(to: string, otp: string): Promise<void> {
  await sgMail.send({
    to,
    from: FROM,
    subject: 'Verify your Rapid Repair account',
    html: `
      <h2>Welcome to Rapid Repair!</h2>
      <p>Your email verification code is:</p>
      <h1 style="letter-spacing:8px;color:#6366f1">${otp}</h1>
      <p>This code expires in 15 minutes.</p>
    `,
  });
  logger.debug(`Verification email sent to ${to}`);
}

export async function sendPasswordResetEmail(to: string, otp: string): Promise<void> {
  await sgMail.send({
    to,
    from: FROM,
    subject: 'Reset your Rapid Repair password',
    html: `
      <h2>Password Reset</h2>
      <p>Your password reset code is:</p>
      <h1 style="letter-spacing:8px;color:#6366f1">${otp}</h1>
      <p>This code expires in 15 minutes. If you did not request this, ignore this email.</p>
    `,
  });
  logger.debug(`Password reset email sent to ${to}`);
}

export async function sendUnlockEmail(to: string, otp: string): Promise<void> {
  await sgMail.send({
    to,
    from: FROM,
    subject: 'Unlock your Rapid Repair account',
    html: `
      <h2>Account Unlock</h2>
      <p>Your account unlock code is:</p>
      <h1 style="letter-spacing:8px;color:#6366f1">${otp}</h1>
      <p>This code expires in 15 minutes.</p>
    `,
  });
}
