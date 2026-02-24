"use client";

import { useState } from "react";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Menu,
  Zap,
  SearchCheck,
  Lightbulb,
  ExternalLink,
} from "lucide-react";
import { ApiKeySetup } from "@/components/api-key-setup";
import { SearchHistory } from "@/components/search-history";
import type { SearchRecord } from "@/lib/types";

interface SidebarProps {
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  processingMode: "fast" | "thorough";
  onProcessingModeChange: (mode: "fast" | "thorough") => void;
  features: {
    score: boolean;
    emails: boolean;
    enrich: boolean;
  };
  onFeaturesChange: (features: {
    score: boolean;
    emails: boolean;
    enrich: boolean;
  }) => void;
  history: SearchRecord[];
  onLoadSearch: (id: number) => void;
  onDeleteSearch: (id: number) => void;
  onClearHistory: () => void;
}

function SidebarContent({
  apiKey,
  onApiKeyChange,
  processingMode,
  onProcessingModeChange,
  features,
  onFeaturesChange,
  history,
  onLoadSearch,
  onDeleteSearch,
  onClearHistory,
}: SidebarProps) {
  return (
    <div className="flex flex-col gap-4 p-4 overflow-y-auto h-full">
      {/* API Key Setup */}
      <ApiKeySetup apiKey={apiKey} onApiKeyChange={onApiKeyChange} />

      <Separator />

      {/* Processing Mode */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Zap className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium">Processing Mode</span>
        </div>
        <RadioGroup
          value={processingMode}
          onValueChange={(value) =>
            onProcessingModeChange(value as "fast" | "thorough")
          }
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem value="fast" id="mode-fast" />
            <label htmlFor="mode-fast" className="text-sm cursor-pointer">
              Fast
            </label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="thorough" id="mode-thorough" />
            <label htmlFor="mode-thorough" className="text-sm cursor-pointer">
              Thorough
            </label>
          </div>
        </RadioGroup>
      </div>

      <Separator />

      {/* Features */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <SearchCheck className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium">Features</span>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Checkbox
              id="feature-score"
              checked={features.score}
              onCheckedChange={(checked) =>
                onFeaturesChange({ ...features, score: checked === true })
              }
            />
            <label htmlFor="feature-score" className="text-sm cursor-pointer">
              Lead Scoring
            </label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="feature-emails"
              checked={features.emails}
              onCheckedChange={(checked) =>
                onFeaturesChange({ ...features, emails: checked === true })
              }
              disabled={processingMode !== "thorough"}
            />
            <label
              htmlFor="feature-emails"
              className={`text-sm cursor-pointer ${
                processingMode !== "thorough"
                  ? "text-muted-foreground"
                  : ""
              }`}
            >
              Email Discovery
              {processingMode !== "thorough" && (
                <span className="text-xs block text-muted-foreground">
                  Requires thorough mode
                </span>
              )}
            </label>
          </div>
        </div>
      </div>

      <Separator />

      {/* How To Use */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Lightbulb className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium">How To Use</span>
        </div>
        <ol className="list-decimal list-inside text-xs text-muted-foreground space-y-1">
          <li>Enter your Google Places API key above.</li>
          <li>Type a business type and location, then click Find Leads.</li>
          <li>Enable social media enrichment to find online profiles.</li>
          <li>Use thorough mode + email discovery for deeper results.</li>
          <li>Export your leads as CSV or JSON.</li>
        </ol>
      </div>

      <Separator />

      {/* Search History */}
      <div className="space-y-2">
        <span className="text-sm font-medium">Search History</span>
        <SearchHistory
          history={history}
          onLoad={onLoadSearch}
          onDelete={onDeleteSearch}
          onClearAll={onClearHistory}
        />
      </div>

      <Separator />

      {/* Footer */}
      <div className="mt-auto space-y-2 pb-2">
        <div className="flex flex-col gap-1">
          <a
            href="https://prestyj.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ExternalLink className="size-3" />
            prestyj.com
          </a>
          <a
            href="https://www.skool.com/prestyj"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ExternalLink className="size-3" />
            Skool Community
          </a>
        </div>
      </div>
    </div>
  );
}

export function Sidebar(props: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle button */}
      <div className="fixed top-4 left-4 z-50 lg:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 p-0">
            <SheetHeader className="px-4 pt-4">
              <SheetTitle>Settings</SheetTitle>
            </SheetHeader>
            <SidebarContent {...props} />
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:flex lg:w-80 lg:flex-col lg:border-r lg:bg-card lg:h-screen lg:sticky lg:top-0 lg:shrink-0 overflow-hidden">
        <div className="px-4 py-3 border-b">
          <h2 className="text-sm font-semibold">Settings</h2>
        </div>
        <SidebarContent {...props} />
      </aside>
    </>
  );
}
