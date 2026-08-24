"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_DATA,
  STORAGE_KEY,
  uid,
  todayISO,
  type Application,
  type Contact,
  type Interview,
  type TrackerState,
} from "@/lib/constants";

export function useTrackerState() {
  const [data, setData] = useState<TrackerState>(DEFAULT_DATA);
  const [loaded, setLoaded] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // load from localStorage (client-side only)
  useEffect(() => {
    const timeout = setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setData({ ...DEFAULT_DATA, ...parsed });
        }
      } catch {
        // no saved state — start fresh
      } finally {
        setLoaded(true);
      }
    }, 0);
    return () => clearTimeout(timeout);
  }, []);

  // debounced save
  useEffect(() => {
    if (!loaded) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) {
        console.error("Save failed", e);
      }
    }, 200);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [data, loaded]);

  const addApplication = useCallback((app: Partial<Application>) => {
    setData((prev) => {
      const seq = prev.seq + 1;
      const newApp: Application = {
        id: uid(),
        qaId: "TP-" + String(seq).padStart(3, "0"),
        company: "",
        role: "",
        location: "",
        salary: "",
        jdUrl: "",
        jdText: "",
        priority: "med",
        stage: "backlog",
        appliedDate: "",
        nextActionDate: "",
        resumeVersion: "",
        notes: [],
        interviews: [],
        createdAt: todayISO(),
        ...app,
      };
      return { ...prev, seq, applications: [...prev.applications, newApp] };
    });
  }, []);

  const updateApplication = useCallback((id: string, patch: Partial<Application>) => {
    setData((prev) => ({
      ...prev,
      applications: prev.applications.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  }, []);

  const deleteApplication = useCallback((id: string) => {
    setData((prev) => ({ ...prev, applications: prev.applications.filter((a) => a.id !== id) }));
  }, []);

  const addNote = useCallback((id: string, text: string) => {
    setData((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === id ? { ...a, notes: [{ id: uid(), text, date: todayISO() }, ...a.notes] } : a
      ),
    }));
  }, []);

  const addInterview = useCallback((id: string, round: Partial<Interview>) => {
    setData((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === id
          ? { ...a, interviews: [...a.interviews, { id: uid(), type: "", date: "", interviewer: "", outcome: "Scheduled", notes: "", ...round }] }
          : a
      ),
    }));
  }, []);

  const updateInterview = useCallback((appId: string, interviewId: string, patch: Partial<Interview>) => {
    setData((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === appId
          ? { ...a, interviews: a.interviews.map((iv) => (iv.id === interviewId ? { ...iv, ...patch } : iv)) }
          : a
      ),
    }));
  }, []);

  const deleteInterview = useCallback((appId: string, interviewId: string) => {
    setData((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === appId ? { ...a, interviews: a.interviews.filter((iv) => iv.id !== interviewId) } : a
      ),
    }));
  }, []);

  const addContact = useCallback((contact: Partial<Contact>) => {
    setData((prev) => ({ ...prev, contacts: [...prev.contacts, { id: uid(), ...contact } as Contact] }));
  }, []);

  const updateContact = useCallback((id: string, patch: Partial<Contact>) => {
    setData((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const deleteContact = useCallback((id: string) => {
    setData((prev) => ({ ...prev, contacts: prev.contacts.filter((c) => c.id !== id) }));
  }, []);

  const toggleSkill = useCallback((skill: string) => {
    setData((prev) => ({
      ...prev,
      userSkills: prev.userSkills.includes(skill)
        ? prev.userSkills.filter((s) => s !== skill)
        : [...prev.userSkills, skill],
    }));
  }, []);

  const setQuestionProgress = useCallback(
    (id: string, patch: { practiced?: boolean; confidence?: number }) => {
      setData((prev) => ({
        ...prev,
        questionProgress: { ...prev.questionProgress, [id]: { ...prev.questionProgress[id], ...patch } },
      }));
    },
    []
  );

  const toggleChecklistItem = useCallback((key: string) => {
    setData((prev) => ({
      ...prev,
      checklistProgress: { ...prev.checklistProgress, [key]: !prev.checklistProgress[key] },
    }));
  }, []);

  return {
    data,
    loaded,
    addApplication,
    updateApplication,
    deleteApplication,
    addNote,
    addInterview,
    updateInterview,
    deleteInterview,
    addContact,
    updateContact,
    deleteContact,
    toggleSkill,
    setQuestionProgress,
    toggleChecklistItem,
  };
}

export type TrackerApi = ReturnType<typeof useTrackerState>;
