import * as cheerio from "cheerio";
import type { Lead } from "./types";

interface SocialPlatform {
  name: keyof Pick<
    Lead,
    "LinkedIn" | "Facebook" | "Twitter" | "Instagram" | "YouTube" | "TikTok"
  >;
  pattern: RegExp;
}

const SOCIAL_PLATFORMS: SocialPlatform[] = [
  {
    name: "LinkedIn",
    pattern: /linkedin\.com\/(?:company|in)\//i,
  },
  {
    name: "Facebook",
    pattern: /facebook\.com\//i,
  },
  {
    name: "Twitter",
    pattern: /(?:twitter\.com|x\.com)\//i,
  },
  {
    name: "Instagram",
    pattern: /instagram\.com\//i,
  },
  {
    name: "YouTube",
    pattern: /youtube\.com\/(?:@|channel\/|c\/|user\/)/i,
  },
  {
    name: "TikTok",
    pattern: /tiktok\.com\/@/i,
  },
];

const EXCLUDED_PATTERNS = [
  /\/sharer/i,
  /\/share/i,
  /\/intent\//i,
  /linkedin\.com\/shareArticle/i,
  /facebook\.com\/sharer/i,
  /twitter\.com\/intent/i,
];

function _isExcluded(url: string): boolean {
  return EXCLUDED_PATTERNS.some((pattern) => pattern.test(url));
}

function _cleanSocialUrl(url: string, _platform: string): string {
  try {
    const parsed = new URL(url);
    // Remove tracking parameters
    parsed.search = "";
    parsed.hash = "";
    let cleaned = parsed.toString();
    // Remove trailing slash
    if (cleaned.endsWith("/")) {
      cleaned = cleaned.slice(0, -1);
    }
    return cleaned;
  } catch {
    return url;
  }
}

export async function getSocialLinks(
  url: string
): Promise<Partial<Pick<Lead, "LinkedIn" | "Facebook" | "Twitter" | "Instagram" | "YouTube" | "TikTok">>> {
  const socialLinks: Partial<
    Pick<Lead, "LinkedIn" | "Facebook" | "Twitter" | "Instagram" | "YouTube" | "TikTok">
  > = {};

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

    if (!response.ok) return socialLinks;

    const html = await response.text();
    const $ = cheerio.load(html);

    // Pass 1: Check all anchor tags
    $("a[href]").each((_i, el) => {
      const href = $(el).attr("href");
      if (!href) return;

      if (_isExcluded(href)) return;

      for (const platform of SOCIAL_PLATFORMS) {
        if (socialLinks[platform.name]) continue;
        if (platform.pattern.test(href)) {
          socialLinks[platform.name] = _cleanSocialUrl(href, platform.name);
        }
      }
    });

    // Pass 2: Search raw HTML for any platforms not found via links
    for (const platform of SOCIAL_PLATFORMS) {
      if (socialLinks[platform.name]) continue;

      const matches = html.match(
        new RegExp(`https?://(?:www\\.)?${platform.pattern.source}[^"'\\s<>]*`, "gi")
      );

      if (matches) {
        for (const match of matches) {
          if (!_isExcluded(match)) {
            socialLinks[platform.name] = _cleanSocialUrl(match, platform.name);
            break;
          }
        }
      }
    }
  } catch {
    // Silently handle errors — website may be unreachable
  }

  return socialLinks;
}

export async function enrichLeads(leads: Lead[]): Promise<Lead[]> {
  const enriched: Lead[] = [];

  for (const lead of leads) {
    const enrichedLead = { ...lead };

    if (lead.Website && lead.Website !== "N/A") {
      const socialLinks = await getSocialLinks(lead.Website);

      if (socialLinks.LinkedIn) enrichedLead.LinkedIn = socialLinks.LinkedIn;
      if (socialLinks.Facebook) enrichedLead.Facebook = socialLinks.Facebook;
      if (socialLinks.Twitter) enrichedLead.Twitter = socialLinks.Twitter;
      if (socialLinks.Instagram) enrichedLead.Instagram = socialLinks.Instagram;
      if (socialLinks.YouTube) enrichedLead.YouTube = socialLinks.YouTube;
      if (socialLinks.TikTok) enrichedLead.TikTok = socialLinks.TikTok;
    }

    enriched.push(enrichedLead);
  }

  return enriched;
}
