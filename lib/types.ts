export interface Lead {
  Name: string;
  Phone: string;
  Address: string;
  Website: string;
  Rating: number | string;
  Reviews: number;
  Category: string;
  Status: string;
  // Social media fields (added by enrichment)
  LinkedIn?: string;
  Facebook?: string;
  Twitter?: string;
  Instagram?: string;
  YouTube?: string;
  TikTok?: string;
  // Score fields (added by scoring)
  lead_score?: number;
  score_breakdown?: ScoreBreakdown;
  // Email fields (added by email discovery)
  email_discovery?: EmailDiscoveryResult;
  primary_email?: string;
  email_icon?: string;
}

export interface ScoreBreakdown {
  Rating: number;
  Reviews: number;
  Website: number;
  "Social Media": number;
  Status: number;
  Category: number;
}

export interface EmailInfo {
  email: string;
  icon: string;
  source: string;
}

export interface EmailDiscoveryResult {
  emails: EmailInfo[];
  primary_email: string | null;
}

export interface GeneratedEmail {
  email: string;
  confidence: "high" | "medium" | "low";
  source: "pattern" | "role";
}

export interface OwnerName {
  first: string;
  last: string;
  confidence: "high" | "medium" | "low";
}

export interface SearchRecord {
  id: number;
  business_type: string;
  location: string;
  lead_count: number;
  enriched: number;
  scored: number;
  emails_found: number;
  created_at: string;
}

export interface SearchRequest {
  businessType: string;
  location: string;
  maxResults: number;
  apiKey: string;
  enrich?: boolean;
  score?: boolean;
  emails?: boolean;
  thorough?: boolean;
}

export interface SearchMeta {
  enriched: boolean;
  scored: boolean;
  emails_found: boolean;
}
