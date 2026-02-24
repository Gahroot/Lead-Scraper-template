"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Loader2 } from "lucide-react";

interface SearchFormProps {
  onSearch: (
    businessType: string,
    location: string,
    maxResults: number,
    enrich: boolean
  ) => void;
  isSearching: boolean;
}

export function SearchForm({ onSearch, isSearching }: SearchFormProps) {
  const [businessType, setBusinessType] = useState("");
  const [location, setLocation] = useState("");
  const [maxResults, setMaxResults] = useState(20);
  const [enrich, setEnrich] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessType.trim() || !location.trim()) return;
    onSearch(businessType.trim(), location.trim(), maxResults, enrich);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="businessType" className="text-sm font-medium">
            Business Type
          </label>
          <Input
            id="businessType"
            placeholder="e.g. plumbers, dentists"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            disabled={isSearching}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="location" className="text-sm font-medium">
            Location
          </label>
          <Input
            id="location"
            placeholder="e.g. Austin, TX"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            disabled={isSearching}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium">
          Max Results: {maxResults}
        </label>
        <Slider
          min={1}
          max={60}
          value={[maxResults]}
          onValueChange={(value) => setMaxResults(value[0])}
          disabled={isSearching}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>1</span>
          <span>60</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Checkbox
          id="enrich"
          checked={enrich}
          onCheckedChange={(checked) => setEnrich(checked === true)}
          disabled={isSearching}
        />
        <label htmlFor="enrich" className="text-sm cursor-pointer">
          Find social media links
        </label>
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={isSearching || !businessType.trim() || !location.trim()}
      >
        {isSearching ? (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="flex items-center gap-2"
          >
            <Loader2 className="size-4" />
            Searching...
          </motion.div>
        ) : (
          <>
            <Search className="size-4" />
            Find Leads
          </>
        )}
      </Button>
    </form>
  );
}
