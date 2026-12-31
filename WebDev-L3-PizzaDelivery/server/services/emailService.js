import nodemailer from 'nodemailer';
import env, { getPrimaryClientUrl, isSmtpConfigured } from '../config/env.js';

let cachedTransporter = null;

const getTransporter = () => {
  if (!isSmtpConfigured()) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
  }
  return cachedTransporter;
};

const wrapHtmlTemplate = ({ heading, bodyHtml, ctaLabel, ctaUrl, footerNote }) => `
<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#0a0908;font-family:'Segoe UI',Arial,sans-serif;color:#faf5ee;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table width="100%" style="max-width:520px;background:#161311;border:1px solid #2e2722;border-radius:20px;padding:32px;">
            <tr>
              <td>
                <div style="font-size:20px;font-weight:700;color:#faf5ee;margin-bottom:20px;">
                  Crust <span style="color:#f97316;">&amp;</span> Craft
                </div>
                <h1 style="font-size:22px;margin:0 0 12px;color:#faf5ee;">${heading}</h1>
                <div style="font-size:14px;line-height:1.65;color:#d8cbb8;">
                  ${bodyHtml}
                </div>
                <div style="margin:28px 0;">
                  <a href="${ctaUrl}" style="display:inline-block;padding:12px 26px;background:linear-gradient(135deg,#f97316,#dc2626);color:#fff;text-decoration:none;font-weight:600;font-size:14px;border-radius:999px;">
                    ${ctaLabel}
                  </a>
                </div>
                <p style="font-size:12px;color:#8f8275;line-height:1.5;margin:0;">
                  If the button does not work, copy and paste this link:<br/>
                  <span style="color:#fb923c;word-break:break-all;">${ctaUrl}</span>
                </p>
                <hr style="border:none;border-top:1px solid #2e2722;margin:24px 0 16px;"/>
                <p style="font-size:11px;color:#8f8275;margin:0;">${footerNote}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;

const sendMailOrPreview = async ({ to, subject, html, text, devActionUrl }) => {
  const transporter = getTransporter();

  if (!transporter) {
    console.warn(`[Email] SMTP not configured. Previewing email to ${to}: ${subject}`);
    console.warn(`[Email] Action Link: ${devActionUrl}`);
    return {
      delivered: false,
      previewMode: true,
      ...(env.isProduction ? {} : { devActionUrl }),
    };
  }

  await transporter.sendMail({
    from: env.emailFrom,
    to,
    subject,
    text,
    html,
  });

  return { delivered: true, previewMode: false };
};

export const sendVerificationEmail = async ({ to, name, rawToken }) => {
  const verifyUrl = `${getPrimaryClientUrl()}/verify-email?token=${encodeURIComponent(rawToken)}`;
  const html = wrapHtmlTemplate({
    heading: `Verify your email, ${name}`,
    bodyHtml:
      'Welcome to Crust &amp; Craft! Please confirm your email address so you can place orders, save custom pizzas, and track deliveries live.',
    ctaLabel: 'Verify Email Address',
    ctaUrl: verifyUrl,
    footerNote: 'This verification link expires in 24 hours. If you did not create an account, you can safely ignore this email.',
  });

  return sendMailOrPreview({
    to,
    subject: 'Verify your Crust & Craft account',
    text: `Hi ${name}, verify your Crust & Craft account here: ${verifyUrl} (expires in 24 hours).`,
    html,
    devActionUrl: verifyUrl,
  });
};

export const sendPasswordResetEmail = async ({ to, name, rawToken }) => {
  const resetUrl = `${getPrimaryClientUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
  const html = wrapHtmlTemplate({
    heading: 'Reset your password',
    bodyHtml: `Hi ${name}, we received a request to reset your Crust &amp; Craft password. Click below to choose a new secure password.`,
    ctaLabel: 'Reset Password',
    ctaUrl: resetUrl,
    footerNote: 'This link expires in 15 minutes and can only be used once. If you did not request a reset, no action is needed.',
  });

  return sendMailOrPreview({
    to,
    subject: 'Reset your Crust & Craft password',
    text: `Hi ${name}, reset your Crust & Craft password here: ${resetUrl} (expires in 15 minutes).`,
    html,
    devActionUrl: resetUrl,
  });
};

export const sendLowStockAlertEmail = async ({ to, items }) => {
  const rowsHtml = items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 10px;border-bottom:1px solid #2e2722;color:#faf5ee;">${item.name}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #2e2722;color:#b8aca0;text-transform:capitalize;">${item.category}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #2e2722;color:#f87171;font-weight:700;">${item.stock} ${item.unit}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #2e2722;color:#fb923c;">${item.lowStockThreshold}</td>
      </tr>`
    )
    .join('');

  const adminUrl = `${getPrimaryClientUrl()}/admin/inventory`;
  const html = wrapHtmlTemplate({
    heading: `Low-Stock Alert (${items.length} item${items.length === 1 ? '' : 's'})`,
    bodyHtml: `
      <p style="margin:0 0 14px;">The following kitchen inventory items have fallen at or below their configured low-stock threshold:</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="font-size:12px;border-collapse:collapse;background:#110f0d;border-radius:10px;overflow:hidden;">
        <thead>
          <tr style="text-align:left;color:#8f8275;">
            <th style="padding:8px 10px;border-bottom:1px solid #2e2722;">Item</th>
            <th style="padding:8px 10px;border-bottom:1px solid #2e2722;">Category</th>
            <th style="padding:8px 10px;border-bottom:1px solid #2e2722;">Current</th>
            <th style="padding:8px 10px;border-bottom:1px solid #2e2722;">Threshold</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `,
    ctaLabel: 'Open Inventory Manager',
    ctaUrl: adminUrl,
    footerNote: 'Duplicate alerts are suppressed automatically until each item is restocked above its threshold.',
  });

  const textSummary = items
    .map((i) => `- ${i.name} (${i.category}): ${i.stock} ${i.unit} left (threshold: ${i.lowStockThreshold})`)
    .join('\n');

  return sendMailOrPreview({
    to,
    subject: `[Crust & Craft] Low-Stock Alert: ${items.length} ingredient(s) need restocking`,
    text: `Low-stock ingredients:\n${textSummary}\nManage inventory: ${adminUrl}`,
    html,
    devActionUrl: adminUrl,
  });
};
