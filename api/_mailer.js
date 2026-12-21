/**
 * CB TRENDZ — Admin-Only Order Notification Emailer (Nodemailer + Gmail SMTP)
 *
 * Automatically dispatches a responsive, branded HTML order notification email
 * ONLY to cbtrendzofficial@gmail.com once Cashfree payment is strictly verified
 * on the backend. Never sends order emails to customers.
 *
 * Required Environment Variables:
 *   - GMAIL_USER=cbtrendzofficial@gmail.com
 *   - GMAIL_APP_PASSWORD=your_16_character_app_password
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { buildPublicPhotoUrl } = require('./_whatsapp');

const ADMIN_ORDER_EMAIL = 'cbtrendzofficial@gmail.com';
const FALLBACK_PHOTO_PATH = 'images/IMG_6555_enhanced_straight.jpg';
const LOGO_REL_PATH = 'cb-trendz-logo-hd.png';
const ROOT_DIR = path.join(__dirname, '..');

// Deduplication + concurrent single-flight guards
const dispatchedEmails = new Map();
const inFlightEmails = new Map();

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatINR(val) {
  return `₹${Number(val || 0).toLocaleString('en-IN')}`;
}

function formatDateTimeIST(isoInput) {
  const dt = isoInput ? new Date(isoInput) : new Date();
  if (Number.isNaN(dt.getTime())) return String(isoInput || new Date().toISOString());
  try {
    return dt.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    }) + ' IST';
  } catch (_) {
    return dt.toISOString();
  }
}

function resolveLocalAssetFile(relPath) {
  const cleanRel = String(relPath || '').trim().replace(/^\/+/, '');
  if (!cleanRel || /^https?:\/\//i.test(cleanRel) || cleanRel.includes('..')) {
    return null;
  }
  const absPath = path.resolve(ROOT_DIR, cleanRel);
  if (!absPath.startsWith(ROOT_DIR)) return null;
  return fs.existsSync(absPath) ? absPath : null;
}

function formatPaymentMethodLabel(rawMethod) {
  if (!rawMethod) return 'Cashfree Online';
  if (typeof rawMethod === 'object') {
    const keys = Object.keys(rawMethod);
    return keys.length ? `Cashfree (${keys[0].toUpperCase()})` : 'Cashfree Online';
  }
  const str = String(rawMethod).trim();
  if (str.startsWith('{')) {
    try {
      const obj = JSON.parse(str);
      const keys = Object.keys(obj);
      if (keys.length) return `Cashfree (${keys[0].toUpperCase()})`;
    } catch (_) {
      // keep string fallback
    }
  }
  return str;
}

function normalizeEmailItems(orderInfo, siteOrigin) {
  const tags = orderInfo.order_tags || {};
  let rawItems = Array.isArray(orderInfo.items) && orderInfo.items.length > 0 ? orderInfo.items : null;

  if (!rawItems) {
    rawItems = [{
      id: orderInfo.productId || 'N/A',
      name: tags.items_summary || orderInfo.itemsSummary || 'CB Trendz Saree',
      quantity: 1,
      price: Number(orderInfo.amount || orderInfo.order_amount || 0),
      itemTotal: Number(orderInfo.amount || orderInfo.order_amount || 0),
      image: tags.photo_path || orderInfo.photoPath || FALLBACK_PHOTO_PATH
    }];
  }

  return rawItems.map(it => {
    const qty = Math.max(1, Number(it.quantity || 1));
    const unitPrice = Number(it.price || 0);
    const total = Number(it.itemTotal !== undefined ? it.itemTotal : unitPrice * qty);
    const relImg = it.image || FALLBACK_PHOTO_PATH;
    return {
      id: it.id !== undefined && it.id !== null ? String(it.id) : 'N/A',
      name: String(it.name || 'CB Trendz Saree'),
      quantity: qty,
      price: unitPrice,
      itemTotal: total,
      imageRel: relImg,
      photoUrl: buildPublicPhotoUrl(relImg, siteOrigin)
    };
  });
}

function buildAdminOrderEmail(orderInfo, siteOrigin, useInlineAttachments) {
  const tags = orderInfo.order_tags || {};
  const cfCust = orderInfo.customer_details || {};
  const custObj = orderInfo.customer || {};

  const orderId = String(orderInfo.orderId || orderInfo.order_id || 'N/A');
  const orderDateTime = formatDateTimeIST(orderInfo.orderCreatedAt || tags.order_ts || orderInfo.createdAt);
  const verifiedAt = formatDateTimeIST(orderInfo.paidAt || new Date().toISOString());

  const items = normalizeEmailItems(orderInfo, siteOrigin);
  const computedSubtotal = items.reduce((sum, it) => sum + it.itemTotal, 0);
  const subtotalAmount = Number(
    orderInfo.subtotalInINR !== undefined ? orderInfo.subtotalInINR : computedSubtotal
  );
  const deliveryCharges = Number(orderInfo.deliveryCharge || 0);
  const finalAmount = Number(
    orderInfo.paymentAmount || orderInfo.amount || orderInfo.order_amount || (subtotalAmount + deliveryCharges)
  );

  const paymentId = String(orderInfo.paymentId || orderInfo.cfPaymentId || 'Verified');
  const transactionRef = String(orderInfo.transactionRef || paymentId || orderId);
  const paymentMethod = formatPaymentMethodLabel(orderInfo.paymentMethod);
  const paymentStatus = String(orderInfo.paymentStatus || 'PAID (VERIFIED)');

  const custName = custObj.name || cfCust.customer_name || tags.cust_name || 'N/A';
  const custPhone = custObj.phone || cfCust.customer_phone || tags.cust_phone || 'N/A';
  const rawEmail = custObj.email || cfCust.customer_email || tags.cust_email || '';
  const custEmail = (rawEmail && !String(rawEmail).endsWith('@cbtrendz.com')) ? rawEmail : 'Not provided';
  const custAddress = custObj.address || tags.cust_address || 'N/A';
  const custCity = custObj.city || tags.cust_city || 'N/A';
  const custState = custObj.state || tags.cust_state || 'N/A';
  const custPincode = custObj.pincode || tags.cust_pin || 'N/A';

  // Prepare attachments map (logo + one inline photo attachment per distinct saree image)
  const attachments = [];
  let logoSrc = buildPublicPhotoUrl(LOGO_REL_PATH, siteOrigin);
  if (useInlineAttachments) {
    const logoFile = resolveLocalAssetFile(LOGO_REL_PATH);
    if (logoFile) {
      attachments.push({ filename: 'cb-trendz-logo.png', path: logoFile, cid: 'cb-trendz-logo' });
      logoSrc = 'cid:cb-trendz-logo';
    }
  }

  const cidByImageRel = new Map();
  items.forEach((it, idx) => {
    if (!useInlineAttachments) {
      it.imgSrc = it.photoUrl;
      return;
    }
    if (cidByImageRel.has(it.imageRel)) {
      it.imgSrc = cidByImageRel.get(it.imageRel);
      return;
    }
    const localFile = resolveLocalAssetFile(it.imageRel);
    if (localFile) {
      const cid = `saree-item-${idx}`;
      attachments.push({ filename: path.basename(localFile), path: localFile, cid });
      it.imgSrc = `cid:${cid}`;
      cidByImageRel.set(it.imageRel, it.imgSrc);
    } else {
      it.imgSrc = it.photoUrl;
    }
  });

  const subject = `CB TRENDZ Order Confirmed #${orderId} (${formatINR(finalAmount)})`;

  const textItems = items.map((it, idx) => (
    `  ${idx + 1}. ${it.name} (Product ID: #${it.id})\n` +
    `     Qty: ${it.quantity} | Unit Price: ${formatINR(it.price)} | Total: ${formatINR(it.itemTotal)}\n` +
    `     Photo: ${it.photoUrl}`
  )).join('\n');

  const text = [
    `CB TRENDZ — NEW VERIFIED SAREE ORDER`,
    `==================================================`,
    `1. ORDER DETAILS`,
    `   Order ID: ${orderId}`,
    `   Order Date & Time: ${orderDateTime}`,
    textItems,
    `   Products Subtotal: ${formatINR(subtotalAmount)}`,
    `   Delivery Charges: ${deliveryCharges === 0 ? '₹0 (Free Delivery)' : formatINR(deliveryCharges)}`,
    `   Final Order Amount: ${formatINR(finalAmount)}`,
    ``,
    `2. CUSTOMER DETAILS`,
    `   Full Name: ${custName}`,
    `   Mobile Number: ${custPhone}`,
    `   Email Address: ${custEmail}`,
    `   Address: ${custAddress}`,
    `   City: ${custCity}`,
    `   State: ${custState}`,
    `   Pincode: ${custPincode}`,
    ``,
    `3. PAYMENT DETAILS`,
    `   Cashfree Payment ID: ${paymentId}`,
    `   Transaction Reference: ${transactionRef}`,
    `   Payment Method: ${paymentMethod}`,
    `   Payment Amount: ${formatINR(finalAmount)}`,
    `   Payment Status: ${paymentStatus}`,
    `   Verified Timestamp: ${verifiedAt}`,
    `==================================================`
  ].join('\n');

  const productRowsHtml = items.map(it => `
    <tr>
      <td style="padding:12px 10px;border-bottom:1px solid #EFE7DC;vertical-align:top;width:82px;">
        <a href="${escapeHtml(it.photoUrl)}" target="_blank" style="text-decoration:none;display:inline-block;">
          <img src="${escapeHtml(it.imgSrc)}" alt="${escapeHtml(it.name)}" width="72" height="90" style="width:72px;height:90px;object-fit:cover;border-radius:8px;border:1px solid #D8CCC4;display:block;" />
        </a>
      </td>
      <td style="padding:12px 10px;border-bottom:1px solid #EFE7DC;vertical-align:top;">
        <div style="font-weight:700;font-size:14px;color:#2D1A2B;margin-bottom:4px;">${escapeHtml(it.name)}</div>
        <div style="font-size:12px;color:#7A6A72;margin-bottom:6px;">Product ID: <strong>#${escapeHtml(it.id)}</strong></div>
        <a href="${escapeHtml(it.photoUrl)}" target="_blank" style="font-size:11px;color:#58104B;text-decoration:underline;">View Saree Photo ↗</a>
      </td>
      <td style="padding:12px 8px;border-bottom:1px solid #EFE7DC;vertical-align:top;text-align:center;font-size:13px;color:#2D1A2B;font-weight:600;">
        ${it.quantity}
      </td>
      <td style="padding:12px 8px;border-bottom:1px solid #EFE7DC;vertical-align:top;text-align:right;font-size:13px;color:#5C4D55;white-space:nowrap;">
        ${escapeHtml(formatINR(it.price))}
      </td>
      <td style="padding:12px 10px;border-bottom:1px solid #EFE7DC;vertical-align:top;text-align:right;font-size:14px;color:#2D1A2B;font-weight:700;white-space:nowrap;">
        ${escapeHtml(formatINR(it.itemTotal))}
      </td>
    </tr>
  `).join('');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F6F1EA;font-family:Georgia,'Times New Roman',Arial,sans-serif;color:#2D1A2B;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#F6F1EA;padding:24px 10px;">
    <tr>
      <td align="center">
        <table role="presentation" cellpadding="0" cellspacing="0" width="640" style="max-width:640px;width:100%;background-color:#FFFFFF;border:1px solid #E5DACB;border-radius:14px;overflow:hidden;box-shadow:0 8px 24px rgba(61,8,53,0.08);">

          <!-- Brand Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#3D0835 0%,#58104B 60%,#70185F 100%);padding:24px 28px;text-align:center;border-bottom:3px solid #D4B483;">
              <img src="${escapeHtml(logoSrc)}" alt="CB TRENDZ" width="140" style="max-width:140px;height:auto;display:block;margin:0 auto 12px;" />
              <div style="display:inline-block;background-color:#10B981;color:#FFFFFF;font-family:Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;padding:5px 12px;border-radius:20px;margin-bottom:10px;">
                ✓ Cashfree Payment Verified
              </div>
              <h1 style="margin:0;font-size:22px;font-weight:700;color:#FFFFFF;letter-spacing:0.4px;">
                New Confirmed Saree Order
              </h1>
              <p style="margin:6px 0 0;font-family:Arial,sans-serif;font-size:13px;color:#F3DFC1;">
                Order ID: <strong>${escapeHtml(orderId)}</strong> &bull; ${escapeHtml(orderDateTime)}
              </p>
            </td>
          </tr>

          <!-- Body Padding -->
          <tr>
            <td style="padding:24px 24px 12px;font-family:Arial,Helvetica,sans-serif;">

              <!-- Section 1: Order & Products -->
              <h2 style="margin:0 0 12px;font-family:Georgia,serif;font-size:17px;color:#58104B;border-bottom:2px solid #F0E6D8;padding-bottom:6px;">
                1. Order &amp; Ordered Saree Details
              </h2>

              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #EFE7DC;border-radius:10px;overflow:hidden;border-collapse:collapse;margin-bottom:16px;">
                <thead>
                  <tr style="background-color:#FAF6F0;color:#58104B;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">
                    <th align="left" style="padding:10px;">Photo</th>
                    <th align="left" style="padding:10px;">Saree &amp; ID</th>
                    <th align="center" style="padding:10px;">Qty</th>
                    <th align="right" style="padding:10px;">Unit Price</th>
                    <th align="right" style="padding:10px;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${productRowsHtml}
                </tbody>
              </table>

              <!-- Totals Box -->
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FDFBF8;border:1px solid #EFE7DC;border-radius:10px;padding:14px 16px;margin-bottom:22px;font-size:13px;">
                <tr>
                  <td style="padding:4px 0;color:#6E5F66;">Products Subtotal</td>
                  <td align="right" style="padding:4px 0;font-weight:600;color:#2D1A2B;">${escapeHtml(formatINR(subtotalAmount))}</td>
                </tr>
                <tr>
                  <td style="padding:4px 0;color:#6E5F66;">Delivery Charges</td>
                  <td align="right" style="padding:4px 0;font-weight:600;color:#10B981;">${deliveryCharges === 0 ? '₹0 (Free Delivery)' : escapeHtml(formatINR(deliveryCharges))}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0 2px;border-top:1px dashed #D8CCC4;font-size:15px;font-weight:700;color:#58104B;">Final Order Amount</td>
                  <td align="right" style="padding:8px 0 2px;border-top:1px dashed #D8CCC4;font-size:16px;font-weight:700;color:#58104B;">${escapeHtml(formatINR(finalAmount))}</td>
                </tr>
              </table>

              <!-- Section 2: Customer Information -->
              <h2 style="margin:0 0 12px;font-family:Georgia,serif;font-size:17px;color:#58104B;border-bottom:2px solid #F0E6D8;padding-bottom:6px;">
                2. Customer &amp; Delivery Details
              </h2>

              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FAF6F0;border:1px solid #EFE7DC;border-radius:10px;padding:14px 16px;margin-bottom:22px;font-size:13px;line-height:1.6;">
                <tr>
                  <td style="padding:3px 0;color:#6E5F66;width:150px;"><strong>Full Name</strong></td>
                  <td style="padding:3px 0;color:#2D1A2B;font-weight:600;">${escapeHtml(custName)}</td>
                </tr>
                <tr>
                  <td style="padding:3px 0;color:#6E5F66;"><strong>Mobile Number</strong></td>
                  <td style="padding:3px 0;color:#2D1A2B;font-weight:600;">${escapeHtml(custPhone)}</td>
                </tr>
                <tr>
                  <td style="padding:3px 0;color:#6E5F66;"><strong>Email Address</strong></td>
                  <td style="padding:3px 0;color:#2D1A2B;">${escapeHtml(custEmail)}</td>
                </tr>
                <tr>
                  <td style="padding:3px 0;color:#6E5F66;vertical-align:top;"><strong>Delivery Address</strong></td>
                  <td style="padding:3px 0;color:#2D1A2B;">${escapeHtml(custAddress)}</td>
                </tr>
                <tr>
                  <td style="padding:3px 0;color:#6E5F66;"><strong>City / State / PIN</strong></td>
                  <td style="padding:3px 0;color:#2D1A2B;">${escapeHtml(custCity)}, ${escapeHtml(custState)} &mdash; <strong>${escapeHtml(custPincode)}</strong></td>
                </tr>
              </table>

              <!-- Section 3: Payment Summary -->
              <h2 style="margin:0 0 12px;font-family:Georgia,serif;font-size:17px;color:#58104B;border-bottom:2px solid #F0E6D8;padding-bottom:6px;">
                3. Verified Cashfree Payment Summary
              </h2>

              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#F0FDF4;border:1px solid #BBF7D0;border-radius:10px;padding:14px 16px;margin-bottom:18px;font-size:13px;line-height:1.6;">
                <tr>
                  <td style="padding:3px 0;color:#166534;width:185px;"><strong>Cashfree Payment ID</strong></td>
                  <td style="padding:3px 0;color:#14532D;font-weight:700;">${escapeHtml(paymentId)}</td>
                </tr>
                <tr>
                  <td style="padding:3px 0;color:#166534;"><strong>Transaction Reference</strong></td>
                  <td style="padding:3px 0;color:#14532D;">${escapeHtml(transactionRef)}</td>
                </tr>
                <tr>
                  <td style="padding:3px 0;color:#166534;"><strong>Payment Method</strong></td>
                  <td style="padding:3px 0;color:#14532D;">${escapeHtml(paymentMethod)}</td>
                </tr>
                <tr>
                  <td style="padding:3px 0;color:#166534;"><strong>Verified Paid Amount</strong></td>
                  <td style="padding:3px 0;color:#14532D;font-weight:700;font-size:15px;">${escapeHtml(formatINR(finalAmount))}</td>
                </tr>
                <tr>
                  <td style="padding:3px 0;color:#166534;"><strong>Payment Status</strong></td>
                  <td style="padding:3px 0;color:#059669;font-weight:700;">${escapeHtml(paymentStatus)}</td>
                </tr>
                <tr>
                  <td style="padding:3px 0;color:#166534;"><strong>Verification Timestamp</strong></td>
                  <td style="padding:3px 0;color:#14532D;">${escapeHtml(verifiedAt)}</td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#3D0835;padding:16px 24px;text-align:center;font-family:Arial,sans-serif;font-size:12px;color:#F3DFC1;">
              CB TRENDZ Admin Order Alert &bull; Automated Cashfree Server Notification<br/>
              <span style="color:#C9B6C4;">Delivered exclusively to ${escapeHtml(ADMIN_ORDER_EMAIL)}</span>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  return { subject, text, html, attachments };
}

function resolveEmailProvider() {
  const gmailPass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '').trim();
  const gmailUser = (process.env.GMAIL_USER || ADMIN_ORDER_EMAIL).trim();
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

  return null;
}

async function sendViaNodemailerWithRetry(provider, adminRecipient, content, maxAttempts = 2) {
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
    connectionTimeout: 6000,
    greetingTimeout: 6000,
    socketTimeout: 8000
  });

  let lastErr = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const info = await transporter.sendMail({
        from: provider.from,
        to: adminRecipient,
        subject: content.subject,
        text: content.text,
        html: content.html,
        attachments: content.attachments
      });
      return {
        provider: provider.name,
        ok: Boolean(info && info.messageId),
        messageId: info ? info.messageId : null,
        attempts: attempt,
        error: null
      };
    } catch (err) {
      lastErr = err;
      console.error(`Admin email send attempt ${attempt}/${maxAttempts} failed:`, err.message);
      if (attempt < maxAttempts) {
        await new Promise(r => setTimeout(r, 400));
      }
    }
  }

  return {
    provider: provider.name,
    ok: false,
    messageId: null,
    attempts: maxAttempts,
    error: lastErr ? lastErr.message : 'SMTP delivery failed'
  };
}

function getEmailConfigStatus() {
  const provider = resolveEmailProvider();
  return {
    configured: Boolean(provider),
    provider: provider ? provider.name : null,
    notifyEmail: ADMIN_ORDER_EMAIL
  };
}

/**
 * Automatically sends the admin-only order notification email to cbtrendzofficial@gmail.com.
 * Strict rules:
 *  - Only triggers for verified PAID orders (caller enforces server-side Cashfree verification)
 *  - Admin-only recipient: cbtrendzofficial@gmail.com (never sends emails to customers)
 *  - Deduplicates per orderId across both concurrent requests and completed deliveries
 */
async function sendOrderEmailNotification(orderInfo, options = {}) {
  const orderId = String(orderInfo.orderId || orderInfo.order_id || '').trim();
  const status = getEmailConfigStatus();

  if (!orderId) {
    return { configured: status.configured, sent: false, provider: status.provider, notifyEmail: ADMIN_ORDER_EMAIL, reason: 'missing_order_id' };
  }

  // Enforce verified-paid guard at mailer boundary as defense in depth
  if (orderInfo.verifiedPaid !== true) {
    return { configured: status.configured, sent: false, provider: status.provider, notifyEmail: ADMIN_ORDER_EMAIL, reason: 'payment_not_verified' };
  }

  if (dispatchedEmails.has(orderId) && !options.force) {
    return { ...dispatchedEmails.get(orderId), duplicatePrevented: true };
  }

  if (inFlightEmails.has(orderId)) {
    return inFlightEmails.get(orderId);
  }

  if (!status.configured) {
    console.warn(`[AdminEmail] Skipped order ${orderId}: GMAIL_APP_PASSWORD is not configured.`);
    return {
      configured: false,
      sent: false,
      provider: null,
      notifyEmail: ADMIN_ORDER_EMAIL,
      reason: 'email_not_configured'
    };
  }

  const sendPromise = (async () => {
    const provider = resolveEmailProvider();
    const content = buildAdminOrderEmail(orderInfo, options.siteOrigin, true);
    const result = await sendViaNodemailerWithRetry(provider, ADMIN_ORDER_EMAIL, content, 2);

    const summary = {
      configured: true,
      sent: Boolean(result.ok),
      provider: provider.name,
      notifyEmail: ADMIN_ORDER_EMAIL,
      recipients: [ADMIN_ORDER_EMAIL],
      messageId: result.messageId || null,
      attempts: result.attempts,
      error: result.error || null
    };

    if (summary.sent) {
      if (dispatchedEmails.size > 500) {
        const oldestKey = dispatchedEmails.keys().next().value;
        dispatchedEmails.delete(oldestKey);
      }
      dispatchedEmails.set(orderId, summary);
      console.log(`✅ [AdminEmail] Sent order ${orderId} notification exclusively to ${ADMIN_ORDER_EMAIL} (MessageID: ${summary.messageId})`);
    } else {
      console.error(`❌ [AdminEmail] Failed order ${orderId}: ${summary.error}`);
    }

    return summary;
  })();

  inFlightEmails.set(orderId, sendPromise);
  try {
    return await sendPromise;
  } finally {
    inFlightEmails.delete(orderId);
  }
}

/**
 * Sends an admin notification email to cbtrendzofficial@gmail.com when a customer
 * fills their delivery details and clicks "Proceed to Pay" (before Cashfree payment completes).
 * Clearly labeled as PAYMENT PENDING so it is never confused with a verified PAID order.
 */
async function sendCheckoutInitiatedEmailNotification(orderInfo, options = {}) {
  const orderId = String(orderInfo.orderId || orderInfo.order_id || '').trim();
  const status = getEmailConfigStatus();
  const dedupeKey = `initiated:${orderId}`;

  if (!orderId) {
    return { configured: status.configured, sent: false, notifyEmail: ADMIN_ORDER_EMAIL, reason: 'missing_order_id' };
  }
  if (dispatchedEmails.has(dedupeKey)) {
    return { ...dispatchedEmails.get(dedupeKey), duplicatePrevented: true };
  }
  if (inFlightEmails.has(dedupeKey)) {
    return inFlightEmails.get(dedupeKey);
  }
  if (!status.configured) {
    return { configured: false, sent: false, notifyEmail: ADMIN_ORDER_EMAIL, reason: 'email_not_configured' };
  }

  const sendPromise = (async () => {
    try {
      const provider = resolveEmailProvider();
      const custName = (orderInfo.customer && orderInfo.customer.name) ? orderInfo.customer.name : 'Customer';
      const amount = Number(orderInfo.amount || orderInfo.order_amount || 0);
      const content = buildAdminOrderEmail({
        ...orderInfo,
        paymentId: 'Awaiting Payment',
        transactionRef: 'Pending Cashfree Checkout',
        paymentMethod: 'Cashfree (Proceed to Pay Clicked)',
        paymentStatus: 'CHECKOUT INITIATED (PAYMENT PENDING)'
      }, options.siteOrigin, true);

      content.subject = `⏳ Checkout Initiated #${orderId} — ${custName} (${formatINR(amount)} - Pending)`;
      content.text = `STATUS: CHECKOUT INITIATED (CUSTOMER CLICKED PROCEED TO PAY — PAYMENT PENDING)\n\n` + content.text;
      content.html = content.html.replace(
        '<body',
        '<body'
      ).replace(
        'NEW VERIFIED SAREE ORDER',
        'CHECKOUT INITIATED — PAYMENT PENDING'
      );

      const result = await sendViaNodemailerWithRetry(provider, ADMIN_ORDER_EMAIL, content, 1);
      const summary = {
        configured: true,
        sent: Boolean(result.ok),
        provider: provider.name,
        notifyEmail: ADMIN_ORDER_EMAIL,
        messageId: result.messageId || null,
        error: result.error || null
      };
      if (summary.sent) {
        dispatchedEmails.set(dedupeKey, summary);
        console.log(`📧 [AdminEmail] Sent checkout-initiated notice for ${orderId} to ${ADMIN_ORDER_EMAIL}`);
      }
      return summary;
    } catch (err) {
      console.warn(`[AdminEmail] Checkout-initiated email skipped for ${orderId}:`, err.message);
      return { configured: true, sent: false, notifyEmail: ADMIN_ORDER_EMAIL, error: err.message };
    }
  })();

  inFlightEmails.set(dedupeKey, sendPromise);
  try {
    return await sendPromise;
  } finally {
    inFlightEmails.delete(dedupeKey);
  }
}

module.exports = {
  ADMIN_ORDER_EMAIL,
  sendOrderEmailNotification,
  sendCheckoutInitiatedEmailNotification,
  getEmailConfigStatus,
  buildAdminOrderEmail,
  normalizeEmailItems,
  formatPaymentMethodLabel
};
