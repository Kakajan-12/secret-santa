"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const subscribe = () => () => {};

/** Shows an absolute URL for `path` (origin is taken from the browser) with a copy button. */
export function CopyLink({ path, label }: { path: string; label?: string }) {
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");
  const url = `${origin}${path}`;
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-1.5">
      {label && <div className="text-sm font-medium">{label}</div>}
      <div className="flex gap-2">
        <Input readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="font-mono text-xs" />
        <Button
          type="button"
          variant="outline"
          onClick={async () => {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? "Скопировано" : "Копировать"}
        </Button>
      </div>
    </div>
  );
}
