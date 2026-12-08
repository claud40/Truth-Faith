import type { Request } from 'express';

export interface EmailDispatchResult {
  delivered: boolean;
  providerConfigured: boolean;
  providerLabel: string;
}

export function isEmailProviderConfigured(): boolean {
  return Boolean(
    process.env.EMAIL_WEBHOOK_URL?.trim() ||
      (process.env.SMTP_HOST?.trim() && process.env.EMAIL_FROM?.trim())
  );
}

export function resolveAppBaseUrl(req: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured !== 'MY_APP_URL') {
    return configured.replace(/\/+$/, '');
  }
  const proto =
    (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0] ||
    req.protocol ||
    'http';
  const host =
    (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0] ||
    req.headers.host ||
    'localhost:3000';
  return `${proto}://${host}`;
}

export async function dispatchAccountEmail(payload: {
  to: string;
  subject: string;
  textBody: string;
  actionUrl: string;
  purpose: 'email_verification' | 'email_change' | 'password_recovery';
}): Promise<EmailDispatchResult> {
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL?.trim();

  if (webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM?.trim() || 'noreply@truthandfaith.org',
          to: payload.to,
          subject: payload.subject,
          text: payload.textBody,
          purpose: payload.purpose,
        }),
      });
      if (response.ok) {
        return {
          delivered: true,
          providerConfigured: true,
          providerLabel: 'EMAIL_WEBHOOK_URL',
        };
      }
    } catch {
      // Fall through to honest failure / server log fallback
    }
  }

  // Honest preview notice: when SMTP/webhook is not connected, log only on server stdout (never returned to unauthenticated browser clients)
  const smtpReady = Boolean(
    process.env.SMTP_HOST?.trim() && process.env.EMAIL_FROM?.trim()
  );
  console.info(
    `[Truth & Faith Mail (${payload.purpose})] To: ${payload.to} | Subject: ${payload.subject}\nAction Link: ${payload.actionUrl}`
  );

  return {
    delivered: false,
    providerConfigured: smtpReady || Boolean(webhookUrl),
    providerLabel: smtpReady
      ? 'SMTP_HOST (requires mailer transport)'
      : 'Unconfigured (logged to server console)',
  };
}
