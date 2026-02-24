import { NextResponse } from "next/server";
import { searchLeads, ScraperError } from "@/lib/scraper";
import { enrichLeads } from "@/lib/website-scraper";
import { scoreLeads } from "@/lib/lead-scorer";
import { discoverEmailsForLeads } from "@/lib/email-discovery";
import { saveSearch } from "@/lib/database";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      businessType,
      location,
      maxResults = 20,
      apiKey,
      enrich = false,
      score = true,
      emails = false,
      thorough = false,
    } = body;

    if (!businessType || !location) {
      return NextResponse.json(
        { error: "Business type and location are required." },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: "API key is required." },
        { status: 400 }
      );
    }

    let leads = await searchLeads(businessType, location, maxResults, apiKey);

    if (leads.length === 0) {
      return NextResponse.json({ leads: [], searchId: null });
    }

    if (enrich) {
      leads = await enrichLeads(leads);
    }

    if (score) {
      leads = scoreLeads(leads);
    }

    if (emails && thorough) {
      leads = await discoverEmailsForLeads(leads, true);
    }

    const searchId = saveSearch(businessType, location, leads, {
      enriched: enrich,
      scored: score,
      emailsFound: emails && thorough,
    });

    return NextResponse.json({ leads, searchId });
  } catch (error) {
    if (error instanceof ScraperError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
