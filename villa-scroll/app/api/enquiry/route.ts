import { NextResponse } from "next/server";

interface EnquiryPayload {
  name?: string;
  email?: string;
  phone?: string;
  interest?: string;
  message?: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildLuxuryEmailHtml(data: {
  name: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  receivedAt: string;
}): string {
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safePhone = escapeHtml(data.phone || "Not provided");
  const safeInterest = escapeHtml(data.interest);
  const safeMessage = escapeHtml(data.message).replaceAll("\n", "<br />");
  const safeReceivedAt = escapeHtml(data.receivedAt);

  const sanitizedTel = data.phone ? data.phone.replace(/[^\d+]/g, "") : "";
  const replySubject = encodeURIComponent(
    `Re: DreamHOMES ${data.interest} Enquiry`
  );

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="dark only" />
    <title>DreamHOMES Enquiry</title>
  </head>
  <body style="margin:0;padding:0;background-color:#050505;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#050505;padding:36px 14px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:580px;background-color:#0d0d0d;border:1px solid #2e291c;border-radius:20px;overflow:hidden;">

            <!-- Top Champagne Hairline Accent -->
            <tr>
              <td style="height:2px;background:linear-gradient(90deg,rgba(253,230,138,0) 0%,#f5dfa0 50%,rgba(253,230,138,0) 100%);font-size:0;line-height:0;">&nbsp;</td>
            </tr>

            <!-- Header -->
            <tr>
              <td style="padding:36px 34px 26px 34px;border-bottom:1px solid #1e1e1e;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td>
                      <span style="display:inline-block;width:12px;height:12px;border:1px solid #f5dfa0;vertical-align:middle;margin-right:10px;"></span>
                      <span style="color:#ffffff;font-size:13px;font-weight:600;letter-spacing:0.26em;vertical-align:middle;">DreamHOMES</span>
                    </td>
                    <td align="right">
                      <span style="display:inline-block;padding:6px 13px;border-radius:999px;border:1px solid #4a3f22;background-color:#1c170b;color:#f5dfa0;font-size:10px;font-weight:500;letter-spacing:0.18em;text-transform:uppercase;">${safeInterest}</span>
                    </td>
                  </tr>
                </table>

                <p style="margin:26px 0 6px 0;color:#c9b478;font-size:10px;letter-spacing:0.3em;text-transform:uppercase;">Private Residence · New Enquiry</p>
                <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:300;letter-spacing:-0.01em;line-height:1.25;">${safeName} reached out</h1>
              </td>
            </tr>

            <!-- Client Details Grid -->
            <tr>
              <td style="padding:26px 34px 10px 34px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#121212;border:1px solid #222222;border-radius:14px;">
                  <tr>
                    <td style="padding:16px 20px;border-bottom:1px solid #1e1e1e;">
                      <p style="margin:0 0 4px 0;color:#8a826f;font-size:9px;letter-spacing:0.26em;text-transform:uppercase;">Client Name</p>
                      <p style="margin:0;color:#f5f5f5;font-size:14px;font-weight:400;">${safeName}</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 20px;border-bottom:1px solid #1e1e1e;">
                      <p style="margin:0 0 4px 0;color:#8a826f;font-size:9px;letter-spacing:0.26em;text-transform:uppercase;">Email Address</p>
                      <p style="margin:0;"><a href="mailto:${safeEmail}" style="color:#f5dfa0;font-size:14px;text-decoration:none;">${safeEmail}</a></p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 20px;border-bottom:1px solid #1e1e1e;">
                      <p style="margin:0 0 4px 0;color:#8a826f;font-size:9px;letter-spacing:0.26em;text-transform:uppercase;">Phone Number</p>
                      <p style="margin:0;color:#f5f5f5;font-size:14px;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;letter-spacing:0.04em;">${
                        sanitizedTel
                          ? `<a href="tel:${escapeHtml(sanitizedTel)}" style="color:#f5f5f5;text-decoration:none;">${safePhone}</a>`
                          : safePhone
                      }</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 20px;">
                      <p style="margin:0 0 4px 0;color:#8a826f;font-size:9px;letter-spacing:0.26em;text-transform:uppercase;">Received</p>
                      <p style="margin:0;color:#bdbdbd;font-size:13px;">${safeReceivedAt}</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Message Card -->
            <tr>
              <td style="padding:14px 34px 28px 34px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#14120c;border:1px solid #2e291c;border-left:3px solid #f5dfa0;border-radius:12px;">
                  <tr>
                    <td style="padding:20px 22px;">
                      <p style="margin:0 0 10px 0;color:#c9b478;font-size:9px;letter-spacing:0.28em;text-transform:uppercase;">Client Message</p>
                      <p style="margin:0;color:#f0ede4;font-size:14px;line-height:1.7;">${safeMessage}</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Action Buttons -->
            <tr>
              <td style="padding:0 34px 34px 34px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="border-radius:999px;background-color:#f5dfa0;">
                      <a href="mailto:${safeEmail}?subject=${replySubject}" style="display:inline-block;padding:12px 26px;color:#0a0a0a;font-size:11px;font-weight:600;letter-spacing:0.2em;text-transform:uppercase;text-decoration:none;border-radius:999px;">Reply to Client &rarr;</a>
                    </td>
                    ${
                      sanitizedTel
                        ? `<td style="width:12px;">&nbsp;</td>
                    <td style="border-radius:999px;border:1px solid #3a3426;background-color:#141414;">
                      <a href="tel:${escapeHtml(sanitizedTel)}" style="display:inline-block;padding:12px 22px;color:#f5dfa0;font-size:11px;font-weight:500;letter-spacing:0.2em;text-transform:uppercase;text-decoration:none;border-radius:999px;">Call</a>
                    </td>`
                        : ""
                    }
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="padding:20px 34px;border-top:1px solid #1e1e1e;background-color:#0a0a0a;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="color:#6e6e6e;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;">DreamHOMES Showcase</td>
                    <td align="right" style="color:#525252;font-size:10px;">Automated Enquiry Notification</td>
                  </tr>
                </table>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as EnquiryPayload;
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";
    const interest = body.interest?.trim() || "Private Viewing";
    const message = body.message?.trim() ?? "";

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Please fill in your name, email, and message." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.ENQUIRY_TO_EMAIL;

    if (!resendApiKey || !toEmail) {
      return NextResponse.json(
        {
          error:
            "Email service is not configured yet. Add RESEND_API_KEY and ENQUIRY_TO_EMAIL to .env.local.",
        },
        { status: 503 }
      );
    }

    const receivedAt = new Date().toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    });

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "DreamHOMES <onboarding@resend.dev>",
        to: [toEmail],
        reply_to: email,
        subject: `DreamHOMES • ${interest} — ${name}`,
        text: [
          `DreamHOMES — New ${interest} Enquiry`,
          `Name: ${name}`,
          `Email: ${email}`,
          `Phone: ${phone || "Not provided"}`,
          `Received: ${receivedAt}`,
          "",
          "Message:",
          message,
        ].join("\n"),
        html: buildLuxuryEmailHtml({
          name,
          email,
          phone,
          interest,
          message,
          receivedAt,
        }),
      }),
    });

    if (!resendResponse.ok) {
      const details = await resendResponse.json().catch(() => null);
      console.error("Resend API error:", details);
      return NextResponse.json(
        {
          error:
            details?.message ||
            "Could not send your enquiry right now. Please try again.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to send enquiry email:", error);
    return NextResponse.json(
      { error: "Could not send your enquiry right now. Please try again." },
      { status: 500 }
    );
  }
}
