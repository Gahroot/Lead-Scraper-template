import * as cheerio from "cheerio";
import type { Lead, EmailDiscoveryResult, EmailInfo, GeneratedEmail, OwnerName } from "./types";

const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

const FILTERED_PREFIXES = ["noreply@", "no-reply@", "support@", "info@"];

const ABOUT_PATHS = [
  "",
  "/about",
  "/about-us",
  "/team",
  "/meet-the-team",
  "/our-team",
  "/founder",
  "/leadership",
];

export function extractDomainFromUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    let hostname = parsed.hostname;
    if (hostname.startsWith("www.")) {
      hostname = hostname.slice(4);
    }
    return hostname;
  } catch {
    return null;
  }
}

async function fetchPage(url: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      signal: controller.signal,
      redirect: "follow",
    });

    clearTimeout(timeoutId);

    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
}

function isFilteredEmail(email: string): boolean {
  const lower = email.toLowerCase();
  return FILTERED_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

export async function extractEmailsFromWebsite(
  url: string
): Promise<string[]> {
  const html = await fetchPage(url);
  if (!html) return [];

  const matches = html.match(EMAIL_PATTERN);
  if (!matches) return [];

  const unique = [...new Set(matches)];
  return unique.filter((email) => !isFilteredEmail(email));
}

export async function extractOwnerNameFromWebsite(
  url: string
): Promise<OwnerName | null> {
  let baseUrl: string;
  try {
    const parsed = new URL(url);
    baseUrl = `${parsed.protocol}//${parsed.host}`;
  } catch {
    return null;
  }

  for (const path of ABOUT_PATHS) {
    const pageUrl = `${baseUrl}${path}`;
    const html = await fetchPage(pageUrl);
    if (!html) continue;

    const $ = cheerio.load(html);

    // Check for schema.org JSON-LD
    $('script[type="application/ld+json"]').each((_i, el) => {
      try {
        const data = JSON.parse($(el).html() || "");
        const items = Array.isArray(data) ? data : [data];

        for (const item of items) {
          if (
            item["@type"] === "Person" ||
            item["@type"] === "Founder"
          ) {
            const name = item.name as string | undefined;
            if (name) {
              const parts = name.trim().split(/\s+/);
              if (parts.length >= 2) {
                return; // Will be handled below
              }
            }
          }
        }
      } catch {
        // Invalid JSON, skip
      }
    });

    // Re-check JSON-LD and return if found
    let ownerName: OwnerName | null = null;
    $('script[type="application/ld+json"]').each((_i, el) => {
      if (ownerName) return;
      try {
        const data = JSON.parse($(el).html() || "");
        const items = Array.isArray(data) ? data : [data];

        for (const item of items) {
          if (
            item["@type"] === "Person" ||
            item["@type"] === "Founder"
          ) {
            const name = item.name as string | undefined;
            if (name) {
              const parts = name.trim().split(/\s+/);
              if (parts.length >= 2) {
                ownerName = {
                  first: parts[0],
                  last: parts[parts.length - 1],
                  confidence: "high",
                };
              }
            }
          }

          // Check founder / employee nested objects
          const nestedKeys = ["founder", "employee", "author", "member"];
          for (const key of nestedKeys) {
            if (ownerName) break;
            const nested = item[key];
            if (nested) {
              const people = Array.isArray(nested) ? nested : [nested];
              for (const person of people) {
                if (
                  person["@type"] === "Person" &&
                  typeof person.name === "string"
                ) {
                  const parts = person.name.trim().split(/\s+/);
                  if (parts.length >= 2) {
                    ownerName = {
                      first: parts[0],
                      last: parts[parts.length - 1],
                      confidence: "high",
                    };
                    break;
                  }
                }
              }
            }
          }
        }
      } catch {
        // Invalid JSON, skip
      }
    });

    if (ownerName) return ownerName;

    // Check for common owner/founder patterns in text
    const text = $.text();
    const ownerPatterns = [
      /(?:owner|founder|ceo|president|principal)[:\s]+([A-Z][a-z]+)\s+([A-Z][a-z]+)/i,
      /([A-Z][a-z]+)\s+([A-Z][a-z]+)[,\s]+(?:owner|founder|ceo|president|principal)/i,
    ];

    for (const pattern of ownerPatterns) {
      const match = text.match(pattern);
      if (match) {
        return {
          first: match[1],
          last: match[2],
          confidence: "medium",
        };
      }
    }
  }

  return null;
}

export function generateDecisionMakerEmails(
  firstName: string,
  lastName: string,
  domain: string
): GeneratedEmail[] {
  const first = firstName.toLowerCase();
  const last = lastName.toLowerCase();

  const namePatterns: Array<{ email: string; confidence: "high" | "medium" | "low" }> = [
    { email: `${first}@${domain}`, confidence: "high" },
    { email: `${first}.${last}@${domain}`, confidence: "high" },
    { email: `${first}${last}@${domain}`, confidence: "medium" },
    { email: `${first[0]}${last}@${domain}`, confidence: "medium" },
    { email: `${first}.${last[0]}@${domain}`, confidence: "low" },
    { email: `${first[0]}.${last}@${domain}`, confidence: "low" },
  ];

  const rolePatterns: Array<{ email: string; confidence: "medium" | "low" }> = [
    { email: `owner@${domain}`, confidence: "medium" },
    { email: `contact@${domain}`, confidence: "medium" },
    { email: `hello@${domain}`, confidence: "low" },
    { email: `admin@${domain}`, confidence: "low" },
  ];

  const emails: GeneratedEmail[] = [];

  for (const p of namePatterns) {
    emails.push({ email: p.email, confidence: p.confidence, source: "pattern" });
  }
  for (const p of rolePatterns) {
    emails.push({ email: p.email, confidence: p.confidence, source: "role" });
  }

  return emails;
}

export async function discoverEmails(
  lead: Lead,
  thorough: boolean = false
): Promise<EmailDiscoveryResult> {
  const result: EmailDiscoveryResult = {
    emails: [],
    primary_email: null,
  };

  const websiteUrl = lead.Website;
  if (!websiteUrl || websiteUrl === "N/A") {
    return result;
  }

  const domain = extractDomainFromUrl(websiteUrl);
  if (!domain) return result;

  // Tier 1: Extract emails directly from the website
  const foundEmails = await extractEmailsFromWebsite(websiteUrl);
  for (const email of foundEmails) {
    result.emails.push({
      email,
      icon: "found",
      source: "website",
    });
  }

  if (result.emails.length > 0) {
    result.primary_email = result.emails[0].email;
  }

  // Tier 2 (thorough): Try to find owner name and generate pattern emails
  if (thorough) {
    const ownerName = await extractOwnerNameFromWebsite(websiteUrl);

    if (ownerName) {
      // Tier 3: Generate decision-maker email patterns
      const generated = generateDecisionMakerEmails(
        ownerName.first,
        ownerName.last,
        domain
      );

      for (const gen of generated) {
        // Don't add duplicates
        const alreadyExists = result.emails.some(
          (e) => e.email === gen.email
        );
        if (!alreadyExists) {
          const iconMap: Record<string, string> = {
            high: "likely",
            medium: "possible",
            low: "guess",
          };
          result.emails.push({
            email: gen.email,
            icon: iconMap[gen.confidence] || "guess",
            source: gen.source,
          });
        }
      }

      if (!result.primary_email && result.emails.length > 0) {
        result.primary_email = result.emails[0].email;
      }
    }
  }

  return result;
}

export async function discoverEmailsForLeads(
  leads: Lead[],
  thorough: boolean = false
): Promise<Lead[]> {
  const results: Lead[] = [];

  for (const lead of leads) {
    const enrichedLead = { ...lead };
    const emailResult = await discoverEmails(lead, thorough);

    enrichedLead.email_discovery = emailResult;
    enrichedLead.primary_email = emailResult.primary_email ?? undefined;

    if (emailResult.emails.length > 0) {
      enrichedLead.email_icon = emailResult.emails[0].icon;
    }

    results.push(enrichedLead);
  }

  return results;
}
