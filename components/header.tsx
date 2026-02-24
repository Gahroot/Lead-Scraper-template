"use client";

import { motion } from "framer-motion";
import { Search } from "lucide-react";

export function Header() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full border-b bg-card px-6 py-8"
    >
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Search className="size-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              PRESTYJ Lead Scraper
            </h1>
            <p className="text-sm text-muted-foreground">
              Find local business leads with phone numbers, websites, and social
              media links.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
