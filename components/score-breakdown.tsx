"use client";

import { useState } from "react";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { LeadScoreBadge } from "@/components/lead-score-badge";
import type { Lead, ScoreBreakdown as ScoreBreakdownType } from "@/lib/types";

interface ScoreBreakdownProps {
  leads: Lead[];
}

const SCORE_CATEGORIES: { key: keyof ScoreBreakdownType; label: string; max: number }[] = [
  { key: "Rating", label: "Rating", max: 20 },
  { key: "Reviews", label: "Reviews", max: 20 },
  { key: "Website", label: "Website", max: 15 },
  { key: "Social Media", label: "Social Media", max: 20 },
  { key: "Status", label: "Status", max: 15 },
  { key: "Category", label: "Category", max: 10 },
];

function ProgressBar({ value, max }: { value: number; max: number }) {
  const percentage = Math.min((value / max) * 100, 100);

  return (
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-xs text-muted-foreground w-12 text-right">
        {value}/{max}
      </span>
    </div>
  );
}

export function ScoreBreakdown({ leads }: ScoreBreakdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  const scoredLeads = leads.filter(
    (lead) => lead.lead_score != null && lead.score_breakdown
  );

  if (scoredLeads.length === 0) return null;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button variant="ghost" className="w-full justify-between px-3">
          <span className="text-sm font-medium">Lead Score Breakdown</span>
          <ChevronDown
            className={`size-4 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="space-y-4 px-3 pt-2 pb-4">
          <div className="rounded-md border p-3 bg-muted/30">
            <p className="text-xs text-muted-foreground">
              Scores are calculated based on six criteria: Rating (up to 20 pts),
              Reviews (up to 20 pts), Website presence (up to 15 pts), Social
              Media (up to 20 pts), Business Status (up to 15 pts), and Category
              relevance (up to 10 pts). Total possible: 100.
            </p>
          </div>

          {scoredLeads.map((lead, index) => (
            <div key={`${lead.Name}-${index}`} className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium truncate">{lead.Name}</p>
                {lead.lead_score != null && (
                  <LeadScoreBadge score={lead.lead_score} />
                )}
              </div>

              {lead.score_breakdown && (
                <div className="space-y-1.5 pl-2">
                  {SCORE_CATEGORIES.map((category) => (
                    <div key={category.key} className="space-y-0.5">
                      <p className="text-xs text-muted-foreground">
                        {category.label}
                      </p>
                      <ProgressBar
                        value={lead.score_breakdown![category.key]}
                        max={category.max}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
