"use client";

import { useEffect } from "react";
import { saveLink, type SavedLink } from "@/lib/saved-links";

/** Saves the current organizer page / personal cabinet in this browser's "My groups". */
export function RememberLink(props: Omit<SavedLink, "savedAt">) {
  const { groupId, groupName, role, name, path } = props;
  useEffect(() => {
    saveLink({ groupId, groupName, role, name, path });
  }, [groupId, groupName, role, name, path]);
  return null;
}
