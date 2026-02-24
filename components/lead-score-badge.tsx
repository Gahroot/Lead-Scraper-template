"use client";

import { Badge } from "@/components/ui/badge";
import { TrendingUp, Minus, TrendingDown } from "lucide-react";

interface LeadScoreBadgeProps {
  score: number;
}

export function LeadScoreBadge({ score }: LeadScoreBadgeProps) {
  if (score >= 71) {
    return (
      <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800">
        <TrendingUp className="size-3" />
        {score} High
      </Badge>
    );
  }

  if (score >= 41) {
    return (
      <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border-amber-200 dark:border-amber-800">
        <Minus className="size-3" />
        {score} Medium
      </Badge>
    );
  }

  return (
    <Badge className="bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 border-red-200 dark:border-red-800">
      <TrendingDown className="size-3" />
      {score} Low
    </Badge>
  );
}
