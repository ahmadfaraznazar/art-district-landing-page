import { NextResponse } from "next/server";

interface LeadRequestBody {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  iAmA?: unknown;
  preferredTimeline?: unknown;
  message?: unknown;
  contractNumber?: unknown;
  campaignSource?: unknown;
  campaignMedium?: unknown;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LeadRequestBody;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { success: false, message: "Please enter your full name." },
        { status: 400 },
      );
    }

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    const digits = phone.replace(/\D/g, "");
    if (!digits || digits.length < 7) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid phone number." },
        { status: 400 },
      );
    }

    // Forward or persist lead payload here when backend/CRM webhook is configured.
    return NextResponse.json(
      {
        success: true,
        message: "Thank you! Your submission has been received.",
        data: {
          name,
          email,
          phone,
          iAmA: typeof body.iAmA === "string" ? body.iAmA : "Potential Buyer",
          preferredTimeline:
            typeof body.preferredTimeline === "string"
              ? body.preferredTimeline
              : "Immediately",
          message: typeof body.message === "string" ? body.message.trim() : "",
          contractNumber:
            typeof body.contractNumber === "string"
              ? body.contractNumber
              : "ARTS-DISTRICT-BINGHATTI",
          campaignSource:
            typeof body.campaignSource === "string"
              ? body.campaignSource
              : "The_Arts_District_Binghatti",
          campaignMedium:
            typeof body.campaignMedium === "string"
              ? body.campaignMedium
              : "Web_EN_Native_LeadGen",
          submittedAt: new Date().toISOString(),
        },
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request payload." },
      { status: 400 },
    );
  }
}
