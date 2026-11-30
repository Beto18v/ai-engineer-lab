import { NextResponse } from "next/server";

type SubscribeLocale = "es" | "en";

interface SubscribePayload {
  email: string;
  locale: SubscribeLocale;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 254;

function parseSubscribePayload(raw: unknown): SubscribePayload | null {
  if (typeof raw !== "object" || raw === null) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  if (typeof record.email !== "string") {
    return null;
  }

  const email = record.email.trim();
  const locale: SubscribeLocale = record.locale === "en" ? "en" : "es";

  if (
    email.length === 0 ||
    email.length > MAX_EMAIL_LENGTH ||
    !EMAIL_PATTERN.test(email)
  ) {
    return null;
  }

  return { email, locale };
}

export async function POST(request: Request): Promise<NextResponse> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "invalid_email" },
      { status: 400 }
    );
  }

  const payload = parseSubscribePayload(rawBody);
  if (payload === null) {
    return NextResponse.json(
      { ok: false, error: "invalid_email" },
      { status: 400 }
    );
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const resendAudienceId = process.env.RESEND_AUDIENCE_ID?.trim();

  if (resendApiKey) {
    try {
      const contactBody: {
        email: string;
        unsubscribed: boolean;
        segments?: Array<{ id: string }>;
      } = {
        email: payload.email,
        unsubscribed: false,
      };

      if (resendAudienceId) {
        contactBody.segments = [{ id: resendAudienceId }];
      }

      const response = await fetch("https://api.resend.com/contacts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(contactBody),
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        console.error("[subscribe] Resend error:", response.status, errorText);
        return NextResponse.json(
          { ok: false, error: "provider_error" },
          { status: 502 }
        );
      }

      return NextResponse.json({ ok: true, provider: "resend" });
    } catch (error) {
      console.error("[subscribe] Resend request failed:", error);
      return NextResponse.json(
        { ok: false, error: "provider_error" },
        { status: 502 }
      );
    }
  }

  return NextResponse.json({ ok: true, provider: "local-pending" });
}
