"use client";

import { useCallback, useMemo, useState } from "react";
import { CommandBar } from "@/components/command-bar";
import { PomodoroTimer } from "@/components/pomodoro-timer";
import { TaskPanel } from "@/components/task-panel";
import { SessionNotes } from "@/components/session-notes";
import { FocusPlaylistButton } from "@/components/focus-playlist-button";
import type { Task } from "@prisma/client";
import type { Playlist } from "@prisma/client";

type DashboardProps = {
  tasks: Task[];
  playlists: Playlist[];
};

export function Dashboard({ tasks, playlists }: DashboardProps) {
  const playlistIndex = 0;

  const handleOpenPlaylist = useCallback((index: number) => {
    if (playlists[index]) {
      window.open(playlists[index].url, "_blank", "noopener,noreferrer");
    }
  }, [playlists]);

  const todoCount = useMemo(() => tasks.filter((t) => t.status === "TODO").length, [tasks]);
  const doneCount = useMemo(() => tasks.filter((t) => t.status === "DONE").length, [tasks]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Run focus sessions, manage tasks, and take notes.
        </p>
      </header>

      <section className="space-y-2">
        <label className="text-sm font-medium text-muted-foreground">
          Command bar (Ctrl+K to focus)
        </label>
        <CommandBar onOpenPlaylist={handleOpenPlaylist} />
      </section>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-4">
          <PomodoroTimer />
          {playlists.length > 0 && (
            <FocusPlaylistButton playlists={playlists} playlistIndex={playlistIndex} />
          )}
        </div>
        <div>
          <TaskPanel tasks={tasks} />
        </div>
        <div>
          <SessionNotes />
        </div>
      </div>

      <section className="rounded-lg border bg-card p-4">
        <h2 className="text-sm font-medium text-muted-foreground mb-2">Quick stats</h2>
        <div className="flex gap-6">
          <div>
            <span className="text-2xl font-bold">{todoCount}</span>
            <span className="ml-2 text-muted-foreground">To do</span>
          </div>
          <div>
            <span className="text-2xl font-bold">{doneCount}</span>
            <span className="ml-2 text-muted-foreground">Done</span>
          </div>
        </div>
      </section>
    </div>
  );
}
