import type { Lead } from "./types";

const BASE_URL = "https://places.googleapis.com/v1";

const FIELD_MASK = [
  "places.displayName",
  "places.formattedAddress",
  "places.nationalPhoneNumber",
  "places.internationalPhoneNumber",
  "places.websiteUri",
  "places.rating",
  "places.userRatingCount",
  "places.types",
  "places.businessStatus",
].join(",");

export class ScraperError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScraperError";
  }
}

function formatCategory(types: string[] | undefined): string {
  if (!types || types.length === 0) return "N/A";
  return types[0]
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatStatus(status: string | undefined): string {
  if (!status) return "N/A";
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface PlaceResult {
  displayName?: { text: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  rating?: number;
  userRatingCount?: number;
  types?: string[];
  businessStatus?: string;
}

interface SearchTextResponse {
  places?: PlaceResult[];
  nextPageToken?: string;
}

export async function searchLeads(
  businessType: string,
  location: string,
  maxResults: number,
  apiKey: string
): Promise<Lead[]> {
  const leads: Lead[] = [];
  let pageToken: string | undefined;
  const textQuery = `${businessType} in ${location}`;

  while (leads.length < maxResults) {
    const remaining = maxResults - leads.length;
    const maxResultCount = Math.min(remaining, 20);

    const payload: Record<string, unknown> = {
      textQuery,
      maxResultCount,
    };
    if (pageToken) {
      payload.pageToken = pageToken;
    }

    let data: SearchTextResponse | null = null;

    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await fetch(`${BASE_URL}/places:searchText`, {
        method: "POST",
        headers: {
          "X-Goog-Api-Key": apiKey,
          "Content-Type": "application/json",
          "X-Goog-FieldMask": FIELD_MASK,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        data = (await response.json()) as SearchTextResponse;
        break;
      }

      if (response.status === 401 || response.status === 403) {
        throw new ScraperError(
          "Invalid API key. Please check your Google Places API key."
        );
      }

      if (response.status === 429) {
        throw new ScraperError(
          "Rate limit exceeded. Please wait a moment and try again."
        );
      }

      if (attempt === 0) {
        await delay(1000);
      } else {
        throw new ScraperError(
          `Google Places API error: ${response.status} ${response.statusText}`
        );
      }
    }

    if (!data || !data.places || data.places.length === 0) {
      break;
    }

    for (const place of data.places) {
      if (leads.length >= maxResults) break;

      const lead: Lead = {
        Name: place.displayName?.text ?? "N/A",
        Phone:
          place.nationalPhoneNumber ??
          place.internationalPhoneNumber ??
          "N/A",
        Address: place.formattedAddress ?? "N/A",
        Website: place.websiteUri ?? "N/A",
        Rating: place.rating ?? "N/A",
        Reviews: place.userRatingCount ?? 0,
        Category: formatCategory(place.types),
        Status: formatStatus(place.businessStatus),
      };

      leads.push(lead);
    }

    pageToken = data.nextPageToken;
    if (!pageToken) break;

    // Small delay between pages to be polite
    await delay(200);
  }

  return leads;
}
