"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Globe,
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
  Youtube,
  Music2,
  Mail,
  Star,
} from "lucide-react";
import { LeadScoreBadge } from "@/components/lead-score-badge";
import type { Lead } from "@/lib/types";

interface ResultsTableProps {
  leads: Lead[];
  showSocial: boolean;
  showScores: boolean;
  showEmails: boolean;
}

const rowVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.03, duration: 0.3 },
  }),
  exit: { opacity: 0, y: -10, transition: { duration: 0.15 } },
};

function SocialLink({
  url,
  icon: Icon,
  label,
}: {
  url?: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  if (!url) return <span className="text-muted-foreground">-</span>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title={label}
      className="inline-flex text-muted-foreground hover:text-foreground transition-colors"
    >
      <Icon className="size-4" />
    </a>
  );
}

function truncateUrl(url: string, maxLength: number = 30): string {
  if (!url) return "-";
  try {
    const parsed = new URL(url);
    const display = parsed.hostname.replace(/^www\./, "");
    return display.length > maxLength
      ? display.slice(0, maxLength) + "..."
      : display;
  } catch {
    return url.length > maxLength ? url.slice(0, maxLength) + "..." : url;
  }
}

export function ResultsTable({
  leads,
  showSocial,
  showScores,
  showEmails,
}: ResultsTableProps) {
  if (leads.length === 0) {
    return null;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Address</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead>Website</TableHead>
          <TableHead>
            <span className="inline-flex items-center gap-1">
              <Star className="size-3" /> Rating
            </span>
          </TableHead>
          <TableHead>Reviews</TableHead>
          {showSocial && (
            <>
              <TableHead>Facebook</TableHead>
              <TableHead>Instagram</TableHead>
              <TableHead>LinkedIn</TableHead>
              <TableHead>Twitter</TableHead>
              <TableHead>YouTube</TableHead>
              <TableHead>TikTok</TableHead>
            </>
          )}
          {showScores && <TableHead>Score</TableHead>}
          {showEmails && <TableHead>Email</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        <AnimatePresence mode="popLayout">
          {leads.map((lead, index) => (
            <motion.tr
              key={`${lead.Name}-${lead.Phone}-${index}`}
              custom={index}
              variants={rowVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="hover:bg-muted/50 border-b transition-colors"
            >
              <TableCell className="font-medium max-w-[200px] truncate">
                {lead.Name || "-"}
              </TableCell>
              <TableCell className="max-w-[200px] truncate text-muted-foreground">
                {lead.Address || "-"}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {lead.Phone || "-"}
              </TableCell>
              <TableCell>
                {lead.Website ? (
                  <a
                    href={lead.Website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    <Globe className="size-3" />
                    {truncateUrl(lead.Website)}
                  </a>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell>
                {lead.Rating ? (
                  <span className="inline-flex items-center gap-1">
                    <Star className="size-3 fill-amber-400 text-amber-400" />
                    {lead.Rating}
                  </span>
                ) : (
                  "-"
                )}
              </TableCell>
              <TableCell>{lead.Reviews ?? "-"}</TableCell>
              {showSocial && (
                <>
                  <TableCell>
                    <SocialLink
                      url={lead.Facebook}
                      icon={Facebook}
                      label="Facebook"
                    />
                  </TableCell>
                  <TableCell>
                    <SocialLink
                      url={lead.Instagram}
                      icon={Instagram}
                      label="Instagram"
                    />
                  </TableCell>
                  <TableCell>
                    <SocialLink
                      url={lead.LinkedIn}
                      icon={Linkedin}
                      label="LinkedIn"
                    />
                  </TableCell>
                  <TableCell>
                    <SocialLink
                      url={lead.Twitter}
                      icon={Twitter}
                      label="Twitter"
                    />
                  </TableCell>
                  <TableCell>
                    <SocialLink
                      url={lead.YouTube}
                      icon={Youtube}
                      label="YouTube"
                    />
                  </TableCell>
                  <TableCell>
                    <SocialLink
                      url={lead.TikTok}
                      icon={Music2}
                      label="TikTok"
                    />
                  </TableCell>
                </>
              )}
              {showScores && (
                <TableCell>
                  {lead.lead_score != null ? (
                    <LeadScoreBadge score={lead.lead_score} />
                  ) : (
                    "-"
                  )}
                </TableCell>
              )}
              {showEmails && (
                <TableCell>
                  {lead.primary_email ? (
                    <span className="inline-flex items-center gap-1 text-sm">
                      <Mail className="size-3 text-muted-foreground" />
                      {lead.primary_email}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
              )}
            </motion.tr>
          ))}
        </AnimatePresence>
      </TableBody>
    </Table>
  );
}
