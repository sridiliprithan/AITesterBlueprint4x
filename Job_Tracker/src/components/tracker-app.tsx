"use client";

import { useState } from "react";
import { AppShell, type ViewKey } from "@/components/app-shell";
import { Dashboard } from "@/components/dashboard";
import { Pipeline } from "@/components/pipeline";
import { ApplicationDrawer } from "@/components/application-drawer";
import { AddApplicationModal } from "@/components/add-application-modal";
import { PrepHub } from "@/components/prep-hub";
import { Contacts } from "@/components/contacts";
import { Reminders } from "@/components/reminders";
import { SkillProfile } from "@/components/skill-profile";
import { JobsFeed } from "@/components/jobs-feed";
import { ResumeScore } from "@/components/resume-score";
import { useTrackerState } from "@/hooks/use-tracker-state";
import type { JobPosting } from "@/lib/jobs/types";
import type { Application } from "@/lib/constants";

export default function TrackerApp() {
  const tracker = useTrackerState();
  const [view, setView] = useState<ViewKey>("dashboard");
  const [drawerAppId, setDrawerAppId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [prefill, setPrefill] = useState<Partial<Application> | null>(null);

  const { data } = tracker;
  const drawerApp = data.applications.find((a) => a.id === drawerAppId) ?? null;

  function openAdd(prefillData?: Partial<Application>) {
    setPrefill(prefillData ?? null);
    setShowAddModal(true);
  }

  function handleLogJob(job: JobPosting) {
    openAdd({
      company: job.company,
      role: job.title,
      location: job.location,
      jdUrl: job.url,
      jdText: job.snippet,
      salary: job.salary,
    });
    // jump to pipeline after adding so the user sees their new card
    setView("pipeline");
  }

  return (
    <AppShell view={view} onNavigate={setView} onAdd={() => openAdd()} appCount={data.applications.length}>
      {view === "dashboard" && (
        <Dashboard applications={data.applications} onOpen={setDrawerAppId} onAdd={() => openAdd()} />
      )}
      {view === "pipeline" && (
        <Pipeline
          applications={data.applications}
          onOpen={setDrawerAppId}
          onMove={(id, stage) => tracker.updateApplication(id, { stage })}
          onAdd={() => openAdd()}
        />
      )}
      {view === "jobs" && <JobsFeed onLogApplication={handleLogJob} />}
      {view === "resume" && <ResumeScore />}
      {view === "prep" && (
        <PrepHub
          questionProgress={data.questionProgress}
          setQuestionProgress={tracker.setQuestionProgress}
          checklistProgress={data.checklistProgress}
          toggleChecklistItem={tracker.toggleChecklistItem}
          userSkills={data.userSkills}
          applications={data.applications}
        />
      )}
      {view === "contacts" && (
        <Contacts
          contacts={data.contacts}
          applications={data.applications}
          addContact={tracker.addContact}
          deleteContact={tracker.deleteContact}
        />
      )}
      {view === "reminders" && <Reminders applications={data.applications} onOpen={setDrawerAppId} />}
      {view === "profile" && <SkillProfile userSkills={data.userSkills} toggleSkill={tracker.toggleSkill} />}

      {drawerApp && (
        <ApplicationDrawer
          app={drawerApp}
          onClose={() => setDrawerAppId(null)}
          onUpdate={(patch) => tracker.updateApplication(drawerApp.id, patch)}
          onDelete={() => {
            tracker.deleteApplication(drawerApp.id);
            setDrawerAppId(null);
          }}
          onAddNote={(text) => tracker.addNote(drawerApp.id, text)}
          onAddInterview={(round) => tracker.addInterview(drawerApp.id, round)}
          onUpdateInterview={(ivId, patch) => tracker.updateInterview(drawerApp.id, ivId, patch)}
          onDeleteInterview={(ivId) => tracker.deleteInterview(drawerApp.id, ivId)}
          userSkills={data.userSkills}
        />
      )}

      {showAddModal && (
        <AddApplicationModal
          onClose={() => setShowAddModal(false)}
          onSave={(app) => {
            tracker.addApplication({ ...prefill, ...app });
            setShowAddModal(false);
          }}
        />
      )}
    </AppShell>
  );
}
