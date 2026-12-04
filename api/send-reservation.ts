export interface ReservationPayload {
  name: string;
  phone: string;
  email?: string;
  guests?: string;
  vibe?: string;
  date: string;
  time: string;
}

function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildReservationEmail(data: ReservationPayload): {
  subject: string;
  html: string;
  replyTo?: string;
} {
  const guests = String(data.guests || '2');
  const vibe = String(data.vibe || 'both');
  const guestLabel = guests === '1' ? 'Guest' : 'Guests';

  let formattedDate = data.date;
  try {
    formattedDate = new Date(data.date).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    formattedDate = data.date;
  }

  const safeName = escapeHtml(data.name.trim());
  const safePhone = escapeHtml(data.phone.trim());
  const cleanEmail = data.email?.trim() || '';
  const safeEmail = escapeHtml(cleanEmail);
  const safeDate = escapeHtml(formattedDate);
  const safeTime = escapeHtml(data.time.trim());
  const safeGuests = escapeHtml(guests);
  const vibeDisplay =
    vibe === 'both'
      ? 'Both Worlds (Italian &amp; Mexican)'
      : `${escapeHtml(vibe.toUpperCase())} FOCUS`;
  const receivedAt = escapeHtml(
    `${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST`
  );

  const subject = `🛎️ New Table Reservation: ${data.name.trim()} (${guests} ${guestLabel}) - ${data.date} at ${data.time}`;

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Reservation - Ciro Co.</title>
    </head>
    <body style="margin: 0; padding: 24px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FBF5EB; color: #1C1917;">
      <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 580px; background-color: #FEF7EC; border: 3px solid #1C1917; border-radius: 18px; box-shadow: 8px 8px 0px #1C1917; overflow: hidden; margin: 0 auto;">
        
        <!-- Header -->
        <tr>
          <td style="background-color: #829375; padding: 32px 28px; text-align: center; border-bottom: 3px solid #1C1917;">
            <div style="display: inline-block; background-color: #FEF7EC; color: #1C1917; font-size: 11px; font-weight: 900; letter-spacing: 0.2em; padding: 6px 14px; border-radius: 999px; text-transform: uppercase; border: 2px solid #1C1917; margin-bottom: 12px;">
              CIRO CO. • TABLE RESERVATION
            </div>
            <h1 style="margin: 0; color: #FEF7EC; font-size: 28px; font-weight: 900; letter-spacing: -0.02em; text-transform: uppercase;">
              NEW BOOKING CONFIRMED
            </h1>
            <p style="margin: 8px 0 0; color: #FEF7EC; opacity: 0.9; font-size: 14px; font-weight: 500;">
              A customer has reserved a table online.
            </p>
          </td>
        </tr>

        <!-- Highlight Summary Banner -->
        <tr>
          <td style="padding: 24px 28px 12px;">
            <table width="100%" style="background-color: #FFFFFF; border: 2px solid #829375; border-radius: 12px; padding: 18px; text-align: center;">
              <tr>
                <td>
                  <div style="font-size: 11px; font-weight: 800; letter-spacing: 0.15em; text-transform: uppercase; color: #829375;">
                    PARTY SIZE &amp; SCHEDULE
                  </div>
                  <div style="font-size: 26px; font-weight: 900; color: #829375; margin: 6px 0;">
                    ${safeGuests} ${guestLabel}
                  </div>
                  <div style="font-size: 16px; font-weight: 700; color: #1C1917;">
                    📅 ${safeDate} &nbsp;|&nbsp; ⏰ ${safeTime}
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Guest Details Table -->
        <tr>
          <td style="padding: 12px 28px 24px;">
            <h3 style="margin: 0 0 12px; font-size: 12px; font-weight: 900; letter-spacing: 0.15em; text-transform: uppercase; color: #829375; border-bottom: 2px solid rgba(28,25,23,0.1); padding-bottom: 8px;">
              GUEST INFORMATION
            </h3>

            <table width="100%" cellpadding="8" cellspacing="0" style="font-size: 14px;">
              <tr style="border-bottom: 1px dashed rgba(28,25,23,0.15);">
                <td style="color: #6B7280; font-weight: 700; text-transform: uppercase; font-size: 12px; width: 35%;">Name</td>
                <td style="font-weight: 800; color: #1C1917; font-size: 15px;">${safeName}</td>
              </tr>
              <tr style="border-bottom: 1px dashed rgba(28,25,23,0.15);">
                <td style="color: #6B7280; font-weight: 700; text-transform: uppercase; font-size: 12px;">Phone</td>
                <td style="font-weight: 800; color: #1C1917;">
                  <a href="tel:+91${safePhone}" style="color: #829375; text-decoration: none; font-weight: 800;">
                    +91 ${safePhone}
                  </a>
                </td>
              </tr>
              ${safeEmail ? `
              <tr style="border-bottom: 1px dashed rgba(28,25,23,0.15);">
                <td style="color: #6B7280; font-weight: 700; text-transform: uppercase; font-size: 12px;">Email</td>
                <td style="font-weight: 700; color: #1C1917;">
                  <a href="mailto:${safeEmail}" style="color: #829375; text-decoration: none;">
                    ${safeEmail}
                  </a>
                </td>
              </tr>
              ` : ''}
              <tr style="border-bottom: 1px dashed rgba(28,25,23,0.15);">
                <td style="color: #6B7280; font-weight: 700; text-transform: uppercase; font-size: 12px;">Atmosphere / Vibe</td>
                <td style="font-weight: 800; color: #1C1917; text-transform: uppercase;">
                  ${vibeDisplay}
                </td>
              </tr>
              <tr>
                <td style="color: #6B7280; font-weight: 700; text-transform: uppercase; font-size: 12px;">Received At</td>
                <td style="font-weight: 600; color: #6B7280; font-size: 12px;">
                  ${receivedAt}
                </td>
              </tr>
            </table>

            <!-- Quick Action Call Button -->
            <table width="100%" style="margin-top: 24px;">
              <tr>
                <td align="center">
                  <a href="tel:+91${safePhone}" style="display: block; background-color: #1C1917; color: #FEF7EC; text-align: center; padding: 14px 24px; font-weight: 900; text-decoration: none; border-radius: 8px; font-size: 13px; letter-spacing: 0.1em; text-transform: uppercase; box-shadow: 4px 4px 0px #829375;">
                    📞 Call Guest (+91 ${safePhone})
                  </a>
                </td>
              </tr>
            </table>

          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background-color: #FAF9F6; padding: 18px 28px; text-align: center; font-size: 11px; color: #9CA3AF; border-top: 2px solid rgba(28,25,23,0.1);">
            <p style="margin: 0; font-weight: 700; color: #829375; text-transform: uppercase; letter-spacing: 0.1em;">
              CIRO CO. CUCINA / CULTURE / COFFEE
            </p>
            <p style="margin: 4px 0 0;">
              C11, JLN Marg, Lal Bahadur Nagar, Mata Colony, Jaipur, Rajasthan 302018
            </p>
          </td>
        </tr>

      </table>
    </body>
    </html>
  `;

  return {
    subject,
    html,
    ...(cleanEmail ? { replyTo: cleanEmail } : {}),
  };
}

export default async function handler(req: any, res: any) {
  // CORS configuration
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        // body remains unchanged
      }
    }

    const { name, phone, email, guests, vibe, date, time } = body || {};

    if (!name || !phone || !date || !time) {
      return res.status(400).json({ error: 'Missing required reservation fields' });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey || apiKey.startsWith('re_your_')) {
      console.error('RESEND_API_KEY is not configured in environment variables');
      return res.status(500).json({ error: 'Mail service is not configured (missing RESEND_API_KEY)' });
    }

    const toEmail = process.env.RESERVATION_NOTIFICATION_EMAIL || 'cirocoindia@gmail.com';
    const fromEmail = process.env.RESERVATION_FROM_EMAIL || 'onboarding@resend.dev';

    const { subject, html, replyTo } = buildReservationEmail({
      name,
      phone,
      email,
      guests,
      vibe,
      date,
      time,
    });

    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: toEmail,
        subject,
        html,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });

    const resendData = (await resendResponse.json()) as {
      id?: string;
      message?: string;
      [key: string]: unknown;
    };

    if (!resendResponse.ok) {
      console.error('Resend API Error:', resendData);
      return res.status(resendResponse.status).json({
        success: false,
        error: resendData.message || 'Failed to dispatch email via Resend',
        details: resendData,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Reservation notification email sent successfully',
      id: resendData.id,
    });
  } catch (error: any) {
    console.error('Server error processing reservation email:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || 'Internal server error',
    });
  }
}
