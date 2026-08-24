export type JobSource = "linkedin" | "naukri" | "mock";

export type JobPosting = {
  id: string;
  title: string;
  company: string;
  location: string;
  source: JobSource;
  url: string;
  postedAt: string; // ISO date
  snippet: string;
  salary?: string;
};

export type JobsResponse = {
  jobs: JobPosting[];
  meta: {
    sources: JobSource[];
    fetchedAt: string;
    query: string;
    location: string;
    days: number;
  };
};
