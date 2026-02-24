"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Key,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";

interface ApiKeySetupProps {
  apiKey: string;
  onApiKeyChange: (key: string) => void;
}

export function ApiKeySetup({ apiKey, onApiKeyChange }: ApiKeySetupProps) {
  const [inputValue, setInputValue] = useState(apiKey);

  const handleSave = () => {
    onApiKeyChange(inputValue.trim());
  };

  const hasKey = apiKey.length > 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Key className="size-4 text-muted-foreground" />
        <span className="text-sm font-medium">Google API Key</span>
        {hasKey ? (
          <CheckCircle2 className="ml-auto size-4 text-emerald-500" />
        ) : (
          <AlertTriangle className="ml-auto size-4 text-amber-500" />
        )}
      </div>

      <Input
        type="password"
        placeholder="AIzaSy..."
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
      />

      <div className="flex items-center gap-2">
        <Button size="sm" onClick={handleSave}>
          Save Key
        </Button>
        <Button size="sm" variant="outline" asChild>
          <a
            href="https://console.cloud.google.com/apis/credentials"
            target="_blank"
            rel="noopener noreferrer"
          >
            Get Key
            <ExternalLink className="size-3" />
          </a>
        </Button>
        <Button size="sm" variant="outline" asChild>
          <a
            href="https://developers.google.com/maps/documentation/places/web-service/get-api-key"
            target="_blank"
            rel="noopener noreferrer"
          >
            Help
            <ExternalLink className="size-3" />
          </a>
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        {hasKey
          ? "API key is saved. You can update it anytime."
          : "Enter your Google Places API key to start searching."}
      </p>
    </div>
  );
}
