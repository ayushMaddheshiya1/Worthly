"use client";

import { useEffect, useRef } from "react";

interface ProductViewTrackerProps {
  slug: string;
}

/**
 * Tracks a genuine product detail view once per browser session per slug.
 * Uses both a ref (for React Strict Mode double-effects) and sessionStorage
 * (for rapid client-side re-mounts), backed by an HttpOnly server cooldown cookie.
 */
export default function ProductViewTracker({ slug }: ProductViewTrackerProps) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (!slug || sentRef.current) return;
    sentRef.current = true;

    const storageKey = `worthly_viewed_${slug}`;
    try {
      if (typeof window !== "undefined" && window.sessionStorage.getItem(storageKey)) {
        return;
      }
    } catch {
      // sessionStorage might be unavailable in private browsing; server cookie still dedupes
    }

    fetch(`/api/products/${encodeURIComponent(slug)}/view`, {
      method: "POST",
      keepalive: true,
    })
      .then((res) => {
        if (res.ok) {
          try {
            window.sessionStorage.setItem(storageKey, "1");
          } catch {
            // ignore storage errors
          }
        }
      })
      .catch(() => {
        // Non-critical analytics call: never break product detail rendering
      });
  }, [slug]);

  return null;
}
