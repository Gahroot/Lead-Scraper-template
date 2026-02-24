"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FolderOpen, Trash2 } from "lucide-react";
import type { SearchRecord } from "@/lib/types";

interface SearchHistoryProps {
  history: SearchRecord[];
  onLoad: (id: number) => void;
  onDelete: (id: number) => void;
  onClearAll: () => void;
}

export function SearchHistory({
  history,
  onLoad,
  onDelete,
  onClearAll,
}: SearchHistoryProps) {
  if (history.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-2">
        No saved searches yet.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <AnimatePresence mode="popLayout">
        {history.map((record) => (
          <motion.div
            key={record.id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="rounded-md border p-3 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium leading-tight">
                  {record.business_type}{" "}
                  <span className="text-muted-foreground font-normal">
                    in {record.location}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap gap-1">
                {record.enriched > 0 && (
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                    Social
                  </Badge>
                )}
                {record.scored > 0 && (
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                    Scored
                  </Badge>
                )}
                {record.emails_found > 0 && (
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                    Emails
                  </Badge>
                )}
              </div>

              <p className="text-xs text-muted-foreground">
                {record.lead_count} leads &middot;{" "}
                {new Date(record.created_at).toLocaleDateString()}
              </p>

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => onLoad(record.id)}
                  title="Load search"
                >
                  <FolderOpen className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => onDelete(record.id)}
                  title="Delete search"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {history.length >= 2 && (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={onClearAll}
        >
          Clear All
        </Button>
      )}
    </div>
  );
}
