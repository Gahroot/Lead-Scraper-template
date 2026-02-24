"use client";

import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import type { Lead } from "@/lib/types";

interface ExportButtonsProps {
  leads: Lead[];
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function leadsToCSV(leads: Lead[]): string {
  if (leads.length === 0) return "";

  const allKeys = Array.from(
    new Set(leads.flatMap((lead) => Object.keys(lead)))
  );

  const escapeCSV = (value: unknown): string => {
    const str = String(value ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = allKeys.map(escapeCSV).join(",");
  const rows = leads.map((lead) =>
    allKeys
      .map((key) => escapeCSV((lead as unknown as Record<string, unknown>)[key]))
      .join(",")
  );

  return [header, ...rows].join("\n");
}

export function ExportButtons({ leads }: ExportButtonsProps) {
  const handleCSV = () => {
    const csv = leadsToCSV(leads);
    downloadFile(csv, "leads.csv", "text/csv;charset=utf-8;");
  };

  const handleJSON = () => {
    const json = JSON.stringify(leads, null, 2);
    downloadFile(json, "leads.json", "application/json");
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleCSV}
        disabled={leads.length === 0}
      >
        <Download className="size-4" />
        Download CSV
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleJSON}
        disabled={leads.length === 0}
      >
        <Download className="size-4" />
        Download JSON
      </Button>
    </div>
  );
}
