"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, MapPin, ExternalLink, Clock, Plus, RefreshCw, Building2 } from "lucide-react";
import { ViewHeader } from "@/components/app-shell";
import { ALL_SKILLS } from "@/lib/constants";
import type { JobPosting, JobsResponse, JobSource } from "@/lib/jobs/types";
import { cn } from "@/lib/utils";

export function JobsFeed({ onLogApplication }: { onLogApplication: (job: JobPosting) => void }) {
  const [query, setQuery] = useState("QA automation testing");
  const [location, setLocation] = useState("India");
  const [sources, setSources] = useState<JobSource[]>(["linkedin", "naukri"]);
  const [days, setDays] = useState(7);
  const [data, setData] = useState<JobsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [keywordFilter, setKeywordFilter] = useState("");
  const [locFilter, setLocFilter] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        query,
        location,
        days: String(days),
        sources: sources.join(","),
      });
      const res = await fetch(`/api/jobs?${params}`);
      const json = (await res.json()) as JobsResponse;
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, [query, location, days, sources]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(timeout);
  }, [load]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const kw = keywordFilter.toLowerCase().trim();
    const loc = locFilter.toLowerCase().trim();
    return data.jobs.filter((j) => {
      if (kw && !(j.title + " " + j.company + " " + j.snippet).toLowerCase().includes(kw)) return false;
      if (loc && !j.location.toLowerCase().includes(loc)) return false;
      return true;
    });
  }, [data, keywordFilter, locFilter]);

  const liveMode = data?.meta.sources.every((s) => s !== "mock") && !(data.jobs.every((j) => j.source === "mock"));

  return (
    <div className="view flex max-w-[1180px] flex-col gap-5">
      <ViewHeader
        eyebrow="Live jobs"
        title="QA jobs — last 7 days"
        subtitle="Fresh QA roles from LinkedIn and Naukri, newest first."
        action={
          <button onClick={load} disabled={loading} className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-[13px] text-[var(--text-dim)] hover:text-[var(--text)]">
            <RefreshCw size={14} className={cn(loading && "animate-spin")} /> Refresh
          </button>
        }
      />

      {/* Search bar */}
      <div className="flex flex-wrap gap-2.5">
        <div className="flex min-w-[240px] flex-1 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text-faint)]">
          <Search size={15} />
          <input
            placeholder="Search jobs — e.g. SDET, Playwright, Selenium"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-[13px] text-[var(--text)] outline-none placeholder:text-[var(--text-faint)]"
          />
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text-faint)]">
          <MapPin size={15} />
          <input
            placeholder="Location (e.g. Bangalore, Remote)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-44 bg-transparent text-[13px] text-[var(--text)] outline-none placeholder:text-[var(--text-faint)]"
          />
        </div>
        <button onClick={load} className="rounded-lg bg-[var(--brand)] px-4 py-2 text-[13px] font-semibold text-[#052420] hover:brightness-110">
          Search
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-[11.5px] text-[var(--text-faint)]">Sources</span>
        {(["linkedin", "naukri"] as const).map((s) => (
          <button
            key={s}
            onClick={() =>
              setSources((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
            }
            className={cn(
              "rounded-full border px-2.5 py-1.5 text-[12px] capitalize",
              sources.includes(s)
                ? "border-[var(--brand)] bg-[var(--brand-dim)] text-[var(--brand)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-dim)]"
            )}
          >
            {s}
          </button>
        ))}
        <span className="ml-2 text-[11.5px] text-[var(--text-faint)]">Posted within</span>
        {[3, 7, 14].map((d) => (
          <button
            key={d}
            onClick={() => setDays(d)}
            className={cn(
              "rounded-full border px-2.5 py-1.5 text-[12px]",
              days === d
                ? "border-[var(--brand)] bg-[var(--brand-dim)] text-[var(--brand)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-dim)]"
            )}
          >
            {d} days
          </button>
        ))}
        <span className="ml-2 text-[11.5px] text-[var(--text-faint)]">Filter results</span>
        <input
          placeholder="Keyword in results…"
          value={keywordFilter}
          onChange={(e) => setKeywordFilter(e.target.value)}
          className="w-40 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[12.5px] text-[var(--text)] outline-none placeholder:text-[var(--text-faint)]"
        />
        <input
          placeholder="City…"
          value={locFilter}
          onChange={(e) => setLocFilter(e.target.value)}
          className="w-32 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[12.5px] text-[var(--text)] outline-none placeholder:text-[var(--text-faint)]"
        />
      </div>

      {/* Status line */}
      {data && (
        <div className="flex items-center justify-between text-[11.5px] text-[var(--text-faint)]">
          <span>
            {data.jobs.length} jobs · {data.meta.sources.join(" + ")} · fetched {new Date(data.meta.fetchedAt).toLocaleTimeString()}
          </span>
          <span className={cn("flex items-center gap-1.5", liveMode ? "text-[var(--pass)]" : "text-[var(--warn)]")}>
            <span className={cn("h-1.5 w-1.5 rounded-full", liveMode ? "bg-[var(--pass)]" : "bg-[var(--warn)]")} />
            {liveMode ? "Live listings" : "Sample data — LinkedIn/Naukri block automated scraping; open the source to see live jobs"}
          </span>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-[var(--fail)] bg-[var(--fail-dim)] p-3 text-[13px] text-[var(--fail)]">{error}</div>
      )}

      {/* Job cards */}
      {loading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center text-[13px] text-[var(--text-faint)]">
          No jobs match your filters. Try widening the search.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((job) => (
            <JobCard key={job.id} job={job} onLogApplication={onLogApplication} />
          ))}
        </div>
      )}
    </div>
  );
}

function postedLabel(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}

function JobCard({ job, onLogApplication }: { job: JobPosting; onLogApplication: (job: JobPosting) => void }) {
  const matched = ALL_SKILLS.filter((s) => job.snippet.toLowerCase().includes(s.toLowerCase())).slice(0, 4);
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-[var(--border-strong)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[14px] font-semibold leading-snug">{job.title}</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[var(--text-dim)]">
            <Building2 size={12} /> {job.company}
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-[var(--text-faint)]">
          {job.source === "linkedin" ? "LinkedIn" : job.source === "naukri" ? "Naukri" : "Sample"}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[var(--text-faint)]">
        <span className="flex items-center gap-1"><MapPin size={11} /> {job.location}</span>
        <span className="flex items-center gap-1"><Clock size={11} /> {postedLabel(job.postedAt)}</span>
        {job.salary && <span className="font-mono text-[var(--warn)]">{job.salary}</span>}
      </div>

      <p className="m-0 text-[12.5px] leading-relaxed text-[var(--text-dim)]">{job.snippet}</p>

      {matched.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {matched.map((s) => (
            <span key={s} className="rounded-full border border-[var(--pass)] bg-[var(--pass-dim)] px-2 py-0.5 text-[10.5px] text-[var(--pass)]">{s}</span>
          ))}
        </div>
      )}

      <div className="mt-auto flex items-center gap-2 pt-1">
        <a
          href={job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[12px] text-[var(--run)] hover:border-[var(--border-strong)]"
        >
          <ExternalLink size={12} /> View on {job.source === "linkedin" ? "LinkedIn" : "Naukri"}
        </a>
        <button
          onClick={() => onLogApplication(job)}
          className="flex items-center gap-1.5 rounded-lg bg-[var(--brand-dim)] px-3 py-1.5 text-[12px] font-semibold text-[var(--brand)] hover:brightness-110"
        >
          <Plus size={12} /> Log application
        </button>
      </div>
    </div>
  );
}
