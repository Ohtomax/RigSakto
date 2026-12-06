import sanitizeHtml from "sanitize-html";
import jwt from 'jsonwebtoken';

if(!process.env.JWT_SECRET){
    throw new Error('JWT secret key is not configured');
}

export const sendBrevoEmail = async(
    toEmail: string,
    subject: string,
    htmlContent: string,
    attachment?: {name: string; content: string},
    replyTo?: {email: string; name?: string },
    senderName?: string
) => {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;

    if (!apiKey) throw new Error('BREVO_API_KEY is missing in environment variables');
    if (!senderEmail) throw new Error('BREVO_SENDER_EMAIL is missing in environment variables');

    const payload: any = {
        sender: {name: senderName || 'RigSakto Support', email: senderEmail},
        to: [{ email: toEmail}],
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

    if(!response.ok){
        const errorData = await response.text();
        throw new Error(`Brevo API error: ${response.status} - ${errorData}`);
    }

    return response.json();
}

export const sendEmail = async(
    toEmail: string,
    subject: string,
    htmlContent: string,
    attachment?: string,
    replyTo?: string,
    senderName?: string
) => {
    return await sendBrevoEmail(toEmail, subject, htmlContent);
}