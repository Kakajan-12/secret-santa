"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Copy, Mail, Send, Share2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

const subscribe = () => () => {};

/**
 * Shows a secret link and offers ways to keep it: copy, send to yourself in Telegram,
 * by e‑mail, or via the native share sheet on phones.
 */
export function SendToSelf({ path, subject, intro }: { path: string; subject: string; intro: string }) {
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");
  const canShare = useSyncExternalStore(
    subscribe,
    () => typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false,
  );
  const [copied, setCopied] = useState(false);
  const url = `${origin}${path}`;
  const text = `${intro}\n${url}`;

  const btn = buttonVariants({ variant: "outline", className: "h-9" });

  return (
    <div className="space-y-3">
      <div className="truncate rounded-lg bg-background/60 px-3 py-2 font-mono text-xs text-muted-foreground ring-1 ring-gold/15">
        {url || path}
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={btn}
          onClick={async () => {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? <Check /> : <Copy />} {copied ? "Скопировано" : "Копировать"}
        </button>
        <a
          className={btn}
          href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(intro)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Send /> В Telegram
        </a>
        <a className={btn} href={`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`}>
          <Mail /> На почту
        </a>
        {canShare && (
          <button
            type="button"
            className={btn}
            onClick={() => navigator.share({ title: subject, text: intro, url }).catch(() => {})}
          >
            <Share2 /> Поделиться
          </button>
        )}
      </div>
    </div>
  );
}
