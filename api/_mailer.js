/**
 * CB TRENDZ — Automatic Order Confirmation Email Dispatcher
 *
 * Sends an HTML order confirmation email containing all order details,
 * customer delivery address, Cashfree transaction reference, and the
 * saree photo whenever a payment succeeds.
 *
 * Supported providers (configure ONE in .env / Vercel Environment Variables):
 *   1. Gmail SMTP (Free, 1-step App Password via nodemailer):
 *      - GMAIL_USER=cbtrendzofficial@gmail.com
 *      - GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
 *   2. Custom SMTP (via nodemailer):
 *      - SMTP_HOST, SMTP_PORT (default 465), SMTP_USER, SMTP_PASS
 *   3. Resend API:
 *      - RESEND_API_KEY, optional RESEND_FROM_EMAIL
 *   4. Brevo API:
 *      - BREVO_API_KEY, optional BREVO_SENDER_EMAIL
 *
 * Recipient defaults to ORDER_NOTIFY_EMAIL / STORE_EMAIL / cbtrendzofficial@gmail.com
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { buildPublicPhotoUrl } = require('./_whatsapp');

const DEFAULT_STORE_EMAIL = 'cbtrendzofficial@gmail.com';
const FALLBACK_PHOTO_PATH = 'images/IMG_6555_enhanced_straight.jpg';
const ROOT_DIR = path.join(__dirname, '..');

// In-memory idempotency guard for warm server/serverless processes
const dispatchedEmails = new Map();

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveLocalPhotoFile(photoPath) {
  const cleanRel = String(photoPath || '').trim().replace(/^\/+/, '');
  if (!cleanRel || /^https?:\/\//i.test(cleanRel) || cleanRel.includes('..')) {
    return null;
  }
  const absPath = path.resolve(ROOT_DIR, cleanRel);
  if (!absPath.startsWith(ROOT_DIR)) return null;
  return fs.existsSync(absPath) ? absPath : null;
}

function buildOrderEmailContent(orderInfo, photoUrl, useInlineCid) {
  const tags = orderInfo.order_tags || {};
  const cust = orderInfo.customer_details || {};

  const orderId = orderInfo.orderId || orderInfo.order_id || 'N/A';
  const amount = Number(orderInfo.amount || orderInfo.order_amount || 0);
  const formattedAmount = `₹${amount.toLocaleString('en-IN')}`;
  const txnRef = orderInfo.transactionRef || orderInfo.paymentId || orderId;
  const payMethod = orderInfo.paymentMethod || 'Cashfree';

  const itemsText = tags.items_summary || orderInfo.itemsSummary || 'CB Trendz Saree';
  const custName = cust.customer_name || tags.cust_name || orderInfo.customerName || 'Customer';
  const custPhone = cust.customer_phone || tags.cust_phone || orderInfo.customerPhone || 'N/A';
  const custEmail =
    (cust.customer_email && !String(cust.customer_email).endsWith('@cbtrendz.com'))
      ? cust.customer_email
      : (tags.cust_email || '');
  const custAddress = tags.cust_address || orderInfo.customerAddress || 'N/A';

  const imgSrc = useInlineCid ? 'cid:saree-photo' : photoUrl;
  const subject = `🛍️ New Paid Saree Order #${orderId} (${formattedAmount}) — CB TRENDZ`;

  const text = [
    `CONFIRMED SAREE ORDER — CB TRENDZ`,
    `Order ID: ${orderId}`,
    `Paid Amount: ${formattedAmount} (${payMethod})`,
    `Transaction Ref: ${txnRef}`,
    `Saree(s): ${itemsText}`,
    `Customer Name: ${custName}`,
    `Mobile: ${custPhone}`,
    custEmail ? `Customer Email: ${custEmail}` : '',
    `Delivery Address: ${custAddress}`,
    `Saree Photo: ${photoUrl}`
  ].filter(Boolean).join('\n');

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;border:1px solid #E2DBD0;border-radius:12px;overflow:hidden;background:#FFFFFF;color:#2D1A2B;">
      <div style="background:linear-gradient(135deg,#2D1A2B,#58104B);padding:20px 24px;color:#FFFFFF;">
        <h2 style="margin:0;font-size:20px;letter-spacing:0.5px;">CB TRENDZ — Confirmed Saree Order</h2>
        <p style="margin:6px 0 0;font-size:13px;color:#F3DFC1;">Cashfree Payment Verified • Ready for Dispatch</p>
      </div>
      <div style="padding:22px 24px;">
        <table style="width:100%;border-collapse:collapse;margin-bottom:18px;font-size:14px;">
          <tr>
            <td style="padding:8px 0;color:#7A7272;width:150px;">Order ID</td>
            <td style="padding:8px 0;font-weight:bold;">${escapeHtml(orderId)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#7A7272;">Amount Paid</td>
            <td style="padding:8px 0;font-weight:bold;color:#10B981;font-size:16px;">${escapeHtml(formattedAmount)} (${escapeHtml(payMethod)})</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#7A7272;">Transaction Ref</td>
            <td style="padding:8px 0;">${escapeHtml(txnRef)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#7A7272;">Saree(s) Ordered</td>
            <td style="padding:8px 0;font-weight:bold;">${escapeHtml(itemsText)}</td>
          </tr>
        </table>

        <div style="text-align:center;margin:16px 0 20px;padding:14px;background:#FAF6F0;border-radius:10px;border:1px solid #EDE5DA;">
          <img src="${escapeHtml(imgSrc)}" alt="Ordered Saree Photo" style="max-width:260px;max-height:320px;border-radius:8px;border:1px solid #D8CCC4;display:block;margin:0 auto 10px;" />
          <a href="${escapeHtml(photoUrl)}" style="font-size:12px;color:#58104B;text-decoration:underline;">View Full Saree Photo</a>
        </div>

        <div style="background:#FDFBF8;border:1px solid #EDE5DA;border-radius:10px;padding:14px 16px;font-size:14px;">
          <strong style="display:block;margin-bottom:8px;color:#58104B;">Customer Delivery Details</strong>
          <div><strong>Name:</strong> ${escapeHtml(custName)}</div>
          <div><strong>Phone:</strong> ${escapeHtml(custPhone)}</div>
          ${custEmail ? `<div><strong>Email:</strong> ${escapeHtml(custEmail)}</div>` : ''}
          <div><strong>Address:</strong> ${escapeHtml(custAddress)}</div>
        </div>
      </div>
    </div>
  `.trim();

  return { subject, text, html, custEmail };
}

function resolveEmailProvider() {
  const storeEmail = (process.env.STORE_EMAIL || process.env.ORDER_NOTIFY_EMAIL || DEFAULT_STORE_EMAIL).trim();
  const gmailPass = (process.env.GMAIL_APP_PASSWORD || '').trim();
  const gmailUser = (process.env.GMAIL_USER || storeEmail).trim();
  if (gmailPass && gmailUser) {
    return {
      name: 'gmail_smtp',
      user: gmailUser,
      pass: gmailPass,
      from: `"CB TRENDZ Orders" <${gmailUser}>`
    };
  }

  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  if (smtpHost && smtpUser && smtpPass) {
    const port = parseInt(process.env.SMTP_PORT || '465', 10) || 465;
    return {
      name: 'smtp',
      host: smtpHost,
      port,
      secure: port === 465,
      user: smtpUser,
      pass: smtpPass,
      from: (process.env.SMTP_FROM || `"CB TRENDZ Orders" <${smtpUser}>`).trim()
    };
  }

  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    return {
      name: 'resend',
      apiKey: resendKey,
      from: (process.env.RESEND_FROM_EMAIL || 'CB TRENDZ Orders <onboarding@resend.dev>').trim()
    };
  }

  const brevoKey = (process.env.BREVO_API_KEY || '').trim();
  if (brevoKey) {
    return {
      name: 'brevo',
      apiKey: brevoKey,
      fromEmail: (process.env.BREVO_SENDER_EMAIL || storeEmail).trim(),
      fromName: (process.env.BREVO_SENDER_NAME || 'CB TRENDZ').trim()
    };
  }

  return null;
}

async function sendViaNodemailer(provider, recipients, content, localPhotoPath) {
  const nodemailer = require('nodemailer');
  const transportConfig = provider.name === 'gmail_smtp'
    ? {
        service: 'gmail',
        auth: { user: provider.user, pass: provider.pass }
      }
    : {
        host: provider.host,
        port: provider.port,
        secure: provider.secure,
        auth: { user: provider.user, pass: provider.pass }
      };

  const transporter = nodemailer.createTransport({
    ...transportConfig,
    connectionTimeout: 5500,
    greetingTimeout: 5500,
    socketTimeout: 7000
  });

  const attachments = localPhotoPath
    ? [{
        filename: path.basename(localPhotoPath),
        path: localPhotoPath,
        cid: 'saree-photo'
      }]
    : [];

  const info = await transporter.sendMail({
    from: provider.from,
    to: recipients.join(', '),
    subject: content.subject,
    text: content.text,
    html: content.html,
    attachments
  });

  return {
    provider: provider.name,
    ok: Boolean(info && info.messageId),
    messageId: info ? info.messageId : null,
    error: null
  };
}

async function postEmailApi(url, headers, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

async function sendViaResend(provider, recipients, content) {
  const res = await postEmailApi(
    'https://api.resend.com/emails',
    { Authorization: `Bearer ${provider.apiKey}` },
    {
      from: provider.from,
      to: recipients,
      subject: content.subject,
      html: content.html,
      text: content.text
    }
  );
  return {
    provider: 'resend',
    ok: res.ok,
    messageId: res.data?.id || null,
    error: res.ok ? null : (res.data?.message || `HTTP ${res.status}`)
  };
}

async function sendViaBrevo(provider, recipients, content) {
  const res = await postEmailApi(
    'https://api.brevo.com/v3/smtp/email',
    { 'api-key': provider.apiKey },
    {
      sender: { name: provider.fromName, email: provider.fromEmail },
      to: recipients.map(email => ({ email })),
      subject: content.subject,
      htmlContent: content.html,
      textContent: content.text
    }
  );
  return {
    provider: 'brevo',
    ok: res.ok,
    messageId: res.data?.messageId || null,
    error: res.ok ? null : (res.data?.message || `HTTP ${res.status}`)
  };
}

function getEmailConfigStatus() {
  const provider = resolveEmailProvider();
  const notifyEmail = (
    process.env.ORDER_NOTIFY_EMAIL ||
    process.env.STORE_EMAIL ||
    process.env.GMAIL_USER ||
    DEFAULT_STORE_EMAIL
  ).trim();
  return {
    configured: Boolean(provider),
    provider: provider ? provider.name : null,
    notifyEmail
  };
}

/**
 * Automatically dispatches the paid order summary + saree photo via email.
 * Deduplicated per orderId so refreshes or webhook retries never duplicate emails.
 */
async function sendOrderEmailNotification(orderInfo, options = {}) {
  const orderId = String(orderInfo.orderId || orderInfo.order_id || '').trim();
  const status = getEmailConfigStatus();

  if (!orderId) {
    return { configured: status.configured, sent: false, provider: status.provider, reason: 'missing_order_id' };
  }

  if (dispatchedEmails.has(orderId) && !options.force) {
    return dispatchedEmails.get(orderId);
  }

  if (!status.configured) {
    return {
      configured: false,
      sent: false,
      provider: null,
      notifyEmail: status.notifyEmail,
      reason: 'email_not_configured'
    };
  }

  const provider = resolveEmailProvider();
  const photoPath =
    (orderInfo.order_tags && orderInfo.order_tags.photo_path) ||
    orderInfo.photoPath ||
    FALLBACK_PHOTO_PATH;
  const photoUrl = buildPublicPhotoUrl(photoPath, options.siteOrigin);
  const localPhotoPath =
    (provider.name === 'gmail_smtp' || provider.name === 'smtp')
      ? resolveLocalPhotoFile(photoPath)
      : null;

  const content = buildOrderEmailContent(orderInfo, photoUrl, Boolean(localPhotoPath));
  const recipients = [status.notifyEmail];
  if (content.custEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.custEmail) && content.custEmail !== status.notifyEmail) {
    recipients.push(content.custEmail);
  }

  try {
    let result;
    if (provider.name === 'gmail_smtp' || provider.name === 'smtp') {
      result = await sendViaNodemailer(provider, recipients, content, localPhotoPath);
    } else if (provider.name === 'resend') {
      result = await sendViaResend(provider, recipients, content);
    } else {
      result = await sendViaBrevo(provider, recipients, content);
    }

    const summary = {
      configured: true,
      sent: Boolean(result.ok),
      provider: provider.name,
      notifyEmail: status.notifyEmail,
      recipients,
      photoUrl,
      messageId: result.messageId || null,
      error: result.error || null
    };

    if (summary.sent) {
      if (dispatchedEmails.size > 500) {
        const oldestKey = dispatchedEmails.keys().next().value;
        dispatchedEmails.delete(oldestKey);
      }
      dispatchedEmails.set(orderId, summary);
    }

    return summary;
  } catch (err) {
    console.error('Order email auto-send error:', err.message);
    return {
      configured: true,
      sent: false,
      provider: provider.name,
      notifyEmail: status.notifyEmail,
      photoUrl,
      error: err.message || 'Failed to send order email'
    };
  }
}

module.exports = {
  sendOrderEmailNotification,
  getEmailConfigStatus,
  buildOrderEmailContent
};
