import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Briefcase, MapPin, DollarSign, Link2, Calendar } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getApplicationById } from "@/lib/repositories/applications";
import { StageBadge } from "@/components/applications/stage-badge";
import { MatchRing } from "@/components/applications/match-ring";
import { ContactsPanel } from "@/components/applications/contacts-panel";
import { TimelinePanel } from "@/components/applications/timeline-panel";
import { NotesPanel } from "@/components/applications/notes-panel";
import { AiActions } from "@/components/applications/ai-actions";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const application = await getApplicationById(id);
  if (!application) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/applications"
          className="mb-3 -ml-2 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to applications
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight">{application.company.name}</h1>
              <StageBadge stage={application.stage} />
            </div>
            <p className="mt-1 flex items-center gap-2 text-muted-foreground">
              <Briefcase className="h-4 w-4" /> {application.role}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {application.location ? (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> {application.location}
                </span>
              ) : null}
              {application.salary ? (
                <span className="flex items-center gap-1.5">
                  <DollarSign className="h-3.5 w-3.5" /> {application.salary}
                </span>
              ) : null}
              {application.appliedAt ? (
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" /> Applied {format(new Date(application.appliedAt), "MMM d, yyyy")}
                </span>
              ) : null}
              {application.jobUrl ? (
                <a
                  href={application.jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-primary hover:underline"
                >
                  <Link2 className="h-3.5 w-3.5" /> Job posting
                </a>
              ) : null}
            </div>
          </div>
          {application.matchScore !== null ? (
            <div className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3">
              <MatchRing score={application.matchScore} size={56} />
              <div className="text-xs text-muted-foreground">
                <div className="font-medium text-foreground">QA Match</div>
                vs your skills
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Job description</CardTitle>
              <CardDescription>Stored at application time</CardDescription>
            </CardHeader>
            <CardContent>
              {application.jobDescription ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                  {application.jobDescription}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">No job description saved.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
              <CardDescription>Every milestone of this application</CardDescription>
            </CardHeader>
            <CardContent>
              <TimelinePanel applicationId={application.id} events={application.timeline} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
              <CardDescription>Free-form notes for this application</CardDescription>
            </CardHeader>
            <CardContent>
              <NotesPanel applicationId={application.id} notes={application.notes} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AI Actions</CardTitle>
              <CardDescription>Let AI help you move forward</CardDescription>
            </CardHeader>
            <CardContent>
              <AiActions application={application} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contacts</CardTitle>
              <CardDescription>Recruiters and hiring managers</CardDescription>
            </CardHeader>
            <CardContent>
              <ContactsPanel applicationId={application.id} contacts={application.contacts} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
