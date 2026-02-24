import { NextResponse } from "next/server";
import { enrichLeads } from "@/lib/website-scraper";

export async function POST(request: Request) {
  try {
    const { leads } = await request.json();

    if (!leads || !Array.isArray(leads)) {
      return NextResponse.json(
        { error: "leads array is required." },
        { status: 400 }
      );
    }

    const enriched = await enrichLeads(leads);
    return NextResponse.json({ leads: enriched });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
