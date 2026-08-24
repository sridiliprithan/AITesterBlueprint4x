"use client";

import { useCallback, useEffect, useState } from "react";

export function useApplications() {
  const [applications, setApplications] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/applications");
      if (!res.ok) throw new Error("Failed to load applications");
      setApplications(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load applications");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Defer the fetch out of the effect body so React's purity rules are satisfied
    const timeout = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(timeout);
  }, [load]);

  return { applications, loading, error, reload: load };
}
