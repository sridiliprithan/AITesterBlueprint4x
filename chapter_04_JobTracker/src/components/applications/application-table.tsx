"use client";

import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StageBadge } from "@/components/applications/stage-badge";
import { MatchRing } from "@/components/applications/match-ring";
import type { ApplicationWithRelations } from "@/lib/repositories/applications";
import { format } from "date-fns";

export function ApplicationTable({ applications }: { applications: ApplicationWithRelations[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Company</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Stage</TableHead>
            <TableHead className="text-right">Match</TableHead>
            <TableHead>Applied</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.map((app) => (
            <TableRow key={app.id} className="cursor-pointer hover:bg-accent/40">
              <TableCell className="font-medium">
                <Link href={`/applications/${app.id}`} className="block">
                  {app.company.name}
                </Link>
              </TableCell>
              <TableCell>
                <Link href={`/applications/${app.id}`} className="block text-muted-foreground">
                  {app.role}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">{app.location ?? "—"}</TableCell>
              <TableCell>
                <StageBadge stage={app.stage} />
              </TableCell>
              <TableCell className="text-right">
                {app.matchScore !== null ? <MatchRing score={app.matchScore} size={40} /> : <span className="text-xs text-muted-foreground">—</span>}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {app.appliedAt ? format(new Date(app.appliedAt), "MMM d") : "—"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
