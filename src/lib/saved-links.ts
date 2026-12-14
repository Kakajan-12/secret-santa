"use client";

import { useSyncExternalStore } from "react";

/**
 * Links to groups this browser has opened (organizer pages and personal cabinets),
 * kept in localStorage so people can find them again from the home page.
 */
export type SavedLink = {
  groupId: string;
  groupName: string;
  role: "admin" | "participant";
  /** Participant name, for personal cabinets */
  name?: string;
  /** Relative path including the secret key/token */
  path: string;
  savedAt: number;
};

const KEY = "secret-santa:links";
const EVENT = "secret-santa:links-changed";
const EMPTY: SavedLink[] = [];

let cachedRaw: string | null = null;
let cachedValue: SavedLink[] = EMPTY;

function read(): SavedLink[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    cachedValue = Array.isArray(parsed) ? parsed : EMPTY;
  } catch {
    cachedValue = EMPTY;
  }
  return cachedValue;
}

function write(links: SavedLink[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(links));
  } catch {
    // storage full or disabled (private mode) — nothing to do
  }
  window.dispatchEvent(new Event(EVENT));
}

const sameEntry = (a: SavedLink, b: Pick<SavedLink, "groupId" | "role" | "path">) =>
  a.groupId === b.groupId && a.role === b.role && a.path === b.path;

export function saveLink(link: Omit<SavedLink, "savedAt">) {
  const others = read().filter((l) => !sameEntry(l, link));
  write([{ ...link, savedAt: Date.now() }, ...others].slice(0, 50));
}

export function removeLink(link: Pick<SavedLink, "groupId" | "role" | "path">) {
  write(read().filter((l) => !sameEntry(l, link)));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function useSavedLinks(): SavedLink[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
