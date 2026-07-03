import twilio from 'twilio';
import { logger } from './logger';

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID!,
  process.env.TWILIO_AUTH_TOKEN!
);

const FROM = process.env.TWILIO_PHONE_NUMBER!;

export async function sendOtpSms(to: string, otp: string, purpose: string): Promise<void> {
  const messages: Record<string, string> = {
    UNLOCK_ACCOUNT: `Your Rapid Repair account unlock code: ${otp}. Expires in 15 min.`,
    PASSWORD_RESET: `Your Rapid Repair password reset code: ${otp}. Expires in 15 min.`,
    PHONE_VERIFY: `Your Rapid Repair phone verification code: ${otp}. Expires in 15 min.`,
  };

  await client.messages.create({
    body: messages[purpose] || `Your Rapid Repair code: ${otp}`,
    from: FROM,
    to,
  });
  logger.debug(`OTP SMS sent to ${to} for purpose ${purpose}`);
}
