"use client";

import { useState } from "react";
import { Briefcase } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApplicationForm } from "@/components/applications/application-form";
import { KanbanBoard } from "@/components/applications/kanban-board";
import { ApplicationTable } from "@/components/applications/application-table";
import { CalendarView } from "@/components/applications/calendar-view";
import { EmptyState } from "@/components/shared/empty-state";
import type { ApplicationWithRelations } from "@/lib/repositories/applications";

type ApplicationsClientProps = {
  applications: ApplicationWithRelations[];
  trigger?: React.ReactNode;
};

export function ApplicationsClient({ applications, trigger }: ApplicationsClientProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {trigger ? (
        <span onClick={() => setOpen(true)} className="cursor-pointer">
          {trigger}
        </span>
      ) : null}

      <ApplicationForm open={open} onOpenChange={setOpen} />

      {applications.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-6 w-6" />}
          title="No applications yet"
          description="Add your first application to start tracking your job search."
          action={
            <button
              onClick={() => setOpen(true)}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Add application
            </button>
          }
        />
      ) : (
        <Tabs defaultValue="kanban">
          <TabsList>
            <TabsTrigger value="kanban">Kanban</TabsTrigger>
            <TabsTrigger value="table">Table</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
          </TabsList>
          <div className="mt-4">
            <TabsContent value="kanban">
              <KanbanBoard applications={applications} />
            </TabsContent>
            <TabsContent value="table">
              <ApplicationTable applications={applications} />
            </TabsContent>
            <TabsContent value="calendar">
              <CalendarView applications={applications} />
            </TabsContent>
          </div>
        </Tabs>
      )}
    </>
  );
}
