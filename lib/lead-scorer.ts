import type { Lead, ScoreBreakdown } from "./types";

const SERVICE_KEYWORDS = [
  "plumber",
  "contractor",
  "dentist",
  "doctor",
  "lawyer",
  "accountant",
  "consultant",
  "electrician",
  "roofing",
  "hvac",
  "landscaping",
  "cleaning",
];

export function getRatingScore(rating: number | string): number {
  if (typeof rating === "string" || rating <= 0) return 0;
  if (rating >= 4.5) return 25;
  if (rating >= 4.0) return 20;
  if (rating >= 3.5) return 15;
  return 5;
}

export function getReviewScore(count: number): number {
  if (count >= 100) return 20;
  if (count >= 50) return 15;
  if (count >= 10) return 10;
  if (count >= 1) return 5;
  return 0;
}

export function countSocialLinks(lead: Lead): number {
  const platforms: Array<keyof Lead> = [
    "LinkedIn",
    "Facebook",
    "Twitter",
    "Instagram",
    "YouTube",
    "TikTok",
  ];

  let count = 0;
  for (const platform of platforms) {
    if (lead[platform]) {
      count++;
    }
  }

  // Each platform = 3.33 pts, max 20
  return Math.min(Math.round(count * 3.33), 20);
}

export function getStatusScore(status: string): number {
  if (status.toUpperCase().includes("OPERATIONAL")) return 10;
  return 0;
}

export function getCategoryScore(lead: Lead): number {
  let score = 5; // base score

  const categoryLower = (lead.Category || "").toLowerCase();
  const nameLower = (lead.Name || "").toLowerCase();
  const combined = `${categoryLower} ${nameLower}`;

  for (const keyword of SERVICE_KEYWORDS) {
    if (combined.includes(keyword)) {
      score += 5;
      break;
    }
  }

  return score;
}

export function calculateLeadScore(
  lead: Lead
): { score: number; breakdown: ScoreBreakdown } {
  const ratingScore = getRatingScore(lead.Rating);
  const reviewScore = getReviewScore(lead.Reviews);
  const websiteScore = lead.Website && lead.Website !== "N/A" ? 15 : 0;
  const socialScore = countSocialLinks(lead);
  const statusScore = getStatusScore(lead.Status);
  const categoryScore = getCategoryScore(lead);

  const breakdown: ScoreBreakdown = {
    Rating: ratingScore,
    Reviews: reviewScore,
    Website: websiteScore,
    "Social Media": socialScore,
    Status: statusScore,
    Category: categoryScore,
  };

  const score =
    ratingScore +
    reviewScore +
    websiteScore +
    socialScore +
    statusScore +
    categoryScore;

  return { score, breakdown };
}

export function getScoreLabel(score: number): string {
  if (score >= 71) return "High";
  if (score >= 41) return "Medium";
  return "Low";
}

export function scoreLeads(leads: Lead[]): Lead[] {
  return leads.map((lead) => {
    const { score, breakdown } = calculateLeadScore(lead);
    return {
      ...lead,
      lead_score: score,
      score_breakdown: breakdown,
    };
  });
}
