import sanitizeHtml from "sanitize-html";
import jwt from 'jsonwebtoken';

if (!process.env.JWT_SECRET) {
    throw new Error('JWT secret key is not configured');
}

export const sendBrevoEmail = async (
    toEmail: string,
    subject: string,
    htmlContent: string,
    attachment?: { name: string; content: string },
    replyTo?: { email: string; name?: string },
    senderName?: string
) => {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;

    if (!apiKey) throw new Error('BREVO_API_KEY is missing in environment variables');
    if (!senderEmail) throw new Error('BREVO_SENDER_EMAIL is missing in environment variables');

    const payload: any = {
        sender: { name: senderName || 'RigSakto Support', email: senderEmail },
        to: [{ email: toEmail }],
        subject,
        htmlContent
    }

    if (attachment) {
        payload.attachment = [attachment];
    }

    if (replyTo) {
        payload.replyTo = replyTo;
    }

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'accept': 'application/json',
            'api-key': apiKey,
            'content-type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Brevo API error: ${response.status} - ${errorData}`);
    }

    return response.json();
}

export const sendEmail = async (
    toEmail: string,
    subject: string,
    htmlContent: string,
    attachment?: string,
    replyTo?: string,
    senderName?: string
) => {
    return await sendBrevoEmail(toEmail, subject, htmlContent);
}

export const forgetPasswordMailer = async (email: string, forgotPassURL: string) => {
    const subject = 'RigSakto - Forget Password reset link';
    const html = `
        <div style="background-color:#f3f4f6; padding:24px 16px; color:#1f2937; font-family:Arial,sans-serif;">
            <div style="max-width:560px; margin:0 auto; background-color:#ffffff; border:1px solid #d1d5db;">
                <div style="padding:20px 24px; background-color:#111827; color:#ffffff; font-size:20px; font-weight:bold;">
                    RigSakto
                </div>

                <div style="padding:24px; font-size:16px; line-height:1.6;">
                    <h1 style="margin:0 0 16px; font-size:24px; line-height:1.3;">
                        Reset your password
                    </h1>
                    <p style="margin:0 0 20px;">
                        We received a request to reset your RigSakto password. Use the link below to choose a new one.
                    </p>
                    <p style="margin:0 0 20px;">
                        <a href="${forgotPassURL}" style="display:inline-block; padding:12px 20px; background-color:#1d4ed8; color:#ffffff; font-weight:bold; text-decoration:none; border-radius:6px;">
                            Reset password
                        </a>
                    </p>
                    <p style="margin:0 0 16px;">
                        If you didn’t request a password reset, you can ignore this email.
                    </p>
                    <p style="margin:0;">RigSakto Support</p>
                </div>
            </div>
        </div>`;

    try {
        await sendEmail(email, subject, html);
    } catch (error) {
        console.log('Failed to send forget password email', email);
        throw error;
    }
}


export const RestrictUserMailer = async (email: string) => {
    const subject = 'Your RigSakto account has been restricted';
    const html = `
        <div style="background-color:#f3f4f6; padding:24px 16px; color:#1f2937; font-family:Arial,sans-serif;">
            <div style="max-width:560px; margin:0 auto; background-color:#ffffff; border:1px solid #d1d5db;">
                <div style="padding:20px 24px; background-color:#111827; color:#ffffff; font-size:20px; font-weight:bold;">
                    RigSakto
                </div>

                <div style="padding:24px; font-size:16px; line-height:1.6;">
                    <h1 style="margin:0 0 16px; font-size:24px; line-height:1.3;">
                        Your account has been restricted
                    </h1>
                    <p style="margin:0 0 16px;">
                        Access to some RigSakto features may be limited while this restriction is in place.
                    </p>
                    <p style="margin:0 0 16px;">
                        If you believe this restriction was applied in error or have questions, contact RigSakto Support using the email address associated with your account.
                    </p>
                    <p style="margin:0;">RigSakto Support</p>
                </div>
            </div>
        </div>`;

    try {
        await sendEmail(email, subject, html);
        console.log('Successfully sent restriction email', email);
    } catch (error) {
        console.log('Failed to sent restriction email', email);
        throw error;
    }
}


export const sendVerificationMailer = async (email: string, verificationMailer: string) => {
    const subject = 'RigSakto - Email Verification';
    const html = `
        <div style="background-color:#f3f4f6; padding:24px 16px; color:#1f2937; font-family:Arial,sans-serif;">
            <div style="max-width:560px; margin:0 auto; background-color:#ffffff; border:1px solid #d1d5db;">
                <div style="padding:20px 24px; background-color:#111827; color:#ffffff; font-size:20px; font-weight:bold;">
                    RigSakto
                </div>

                <div style="padding:24px; font-size:16px; line-height:1.6;">
                    <h1 style="margin:0 0 16px; font-size:24px; line-height:1.3;">
                        Verify your email
                    </h1>
                    <p style="margin:0 0 16px;">
                        Thank you for joining RigSakto! Please click the link below to verify your email address.
                    </p>
                    <p style="margin:0 0 20px;">
                        <a href="${verificationMailer}" style="display:inline-block; padding:12px 20px; background-color:#1d4ed8; color:#ffffff; font-weight:bold; text-decoration:none; border-radius:6px;">
                            Verify email
                        </a>
                    </p>
                    <p style="margin:0 0 16px;">
                        If you didn’t create this account, you can ignore this email.
                    </p>
                    <p style="margin:0;">RigSakto Support</p>
                </div>
            </div>
        </div>`;

    try {
        await sendEmail(email, subject, html);
        console.log('Successfully sent verification email', email);
    } catch (error) {
        console.log('Failed to send verification email', email);
        throw error;
    }
}