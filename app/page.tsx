"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { SearchForm } from "@/components/search-form";
import { ResultsTable } from "@/components/results-table";
import { ScoreBreakdown } from "@/components/score-breakdown";
import { ExportButtons } from "@/components/export-buttons";
import { Separator } from "@/components/ui/separator";
import type { Lead, SearchRecord, SearchMeta } from "@/lib/types";

export default function Home() {
  // API key state
  const [apiKey, setApiKey] = useState("");

  // Processing options
  const [processingMode, setProcessingMode] = useState<"fast" | "thorough">(
    "fast"
  );
  const [features, setFeatures] = useState({
    score: true,
    emails: false,
    enrich: false,
  });

  // Search state
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchMeta, setSearchMeta] = useState<SearchMeta | null>(null);

  // History state
  const [history, setHistory] = useState<SearchRecord[]>([]);

  // Load API key from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("prestyj_api_key");
    if (saved) setApiKey(saved);
  }, []);

  // Load search history on mount
  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/history");
      if (res.ok) {
        const data = await res.json();
        setHistory(data.history || []);
      }
    } catch {
      // Silently fail — history is not critical
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Save API key
  const handleApiKeyChange = (key: string) => {
    setApiKey(key);
    localStorage.setItem("prestyj_api_key", key);
    toast.success("API key saved");
  };

  // Search handler
  const handleSearch = async (
    businessType: string,
    location: string,
    maxResults: number,
    enrich: boolean
  ) => {
    if (!apiKey) {
      toast.error("Please add your Google Places API key in the sidebar.");
      return;
    }

    setIsSearching(true);
    setLeads([]);
    setSearchMeta(null);

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessType,
          location,
          maxResults,
          apiKey,
          enrich,
          score: features.score,
          emails: features.emails,
          thorough: processingMode === "thorough",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Search failed");
        return;
      }

      if (!data.leads || data.leads.length === 0) {
        toast.warning("No results found. Try a different search.");
        return;
      }

      setLeads(data.leads);
      setSearchMeta({
        enriched: enrich,
        scored: features.score,
        emails_found: features.emails && processingMode === "thorough",
      });

      toast.success(`Found ${data.leads.length} leads!`);
      fetchHistory();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSearching(false);
    }
  };

  // History handlers
  const handleLoadSearch = async (id: number) => {
    try {
      const res = await fetch(`/api/history/${id}`);
      if (!res.ok) {
        toast.error("Could not load search.");
        return;
      }
      const data = await res.json();

      const entry = history.find((h) => h.id === id);
      setLeads(data.leads || []);
      setSearchMeta(
        entry
          ? {
              enriched: !!entry.enriched,
              scored: !!entry.scored,
              emails_found: !!entry.emails_found,
            }
          : null
      );
      toast.success("Search loaded");
    } catch {
      toast.error("Failed to load search.");
    }
  };

  const handleDeleteSearch = async (id: number) => {
    try {
      const res = await fetch(`/api/history/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Search deleted");
        fetchHistory();
      }
    } catch {
      toast.error("Failed to delete search.");
    }
  };

  const handleClearHistory = async () => {
    try {
      const res = await fetch("/api/history", { method: "DELETE" });
      if (res.ok) {
        setHistory([]);
        toast.success("History cleared");
      }
    } catch {
      toast.error("Failed to clear history.");
    }
  };

  // Determine which columns to show
  const showSocial = searchMeta?.enriched ?? false;
  const showScores = searchMeta?.scored ?? features.score;
  const showEmails = searchMeta?.emails_found ?? false;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        apiKey={apiKey}
        onApiKeyChange={handleApiKeyChange}
        processingMode={processingMode}
        onProcessingModeChange={setProcessingMode}
        features={features}
        onFeaturesChange={setFeatures}
        history={history}
        onLoadSearch={handleLoadSearch}
        onDeleteSearch={handleDeleteSearch}
        onClearHistory={handleClearHistory}
      />

      <main className="flex-1 min-w-0">
        <Header />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6"
        >
          <SearchForm onSearch={handleSearch} isSearching={isSearching} />

          {leads.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {leads.length} lead{leads.length !== 1 ? "s" : ""} found
                </p>
                <ExportButtons leads={leads} />
              </div>

              <div className="overflow-x-auto rounded-lg border">
                <ResultsTable
                  leads={leads}
                  showSocial={showSocial}
                  showScores={showScores}
                  showEmails={showEmails}
                />
              </div>

              {showScores && <ScoreBreakdown leads={leads} />}

              <Separator />

              <p className="text-center text-xs text-muted-foreground">
                PRESTYJ Lead Scraper &mdash;{" "}
                <a
                  href="https://prestyj.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  prestyj.com
                </a>
              </p>
            </motion.div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
