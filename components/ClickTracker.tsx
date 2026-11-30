"use client";

import { useEffect } from "react";

/**
 * Counts clicks on call / WhatsApp links anywhere on the site. Links opt in
 * with data-track="phone|whatsapp" and data-biz="<business id>"; the click
 * itself is never delayed (fetch with keepalive survives the navigation).
 */
export function ClickTracker() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const a = (e.target as Element | null)?.closest?.("a[data-track][data-biz]");
      if (!a) return;
      const body = JSON.stringify({ id: a.getAttribute("data-biz"), kind: a.getAttribute("data-track") });
      fetch("/api/track/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => {});
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
