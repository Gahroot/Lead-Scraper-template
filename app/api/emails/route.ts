import { NextResponse } from "next/server";
import { discoverEmailsForLeads } from "@/lib/email-discovery";

export async function POST(request: Request) {
  try {
    const { leads, thorough = true } = await request.json();

    if (!leads || !Array.isArray(leads)) {
      return NextResponse.json(
        { error: "leads array is required." },
        { status: 400 }
      );
    }

    const result = await discoverEmailsForLeads(leads, thorough);
    return NextResponse.json({ leads: result });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
