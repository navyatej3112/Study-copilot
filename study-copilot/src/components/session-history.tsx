"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Session } from "@prisma/client";

const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(d));

const formatDuration = (start: Date, end: Date) => {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const mins = Math.round(ms / 60000);
  return `${mins} min`;
};

type SessionHistoryProps = {
  sessions: Session[];
};

export function SessionHistory({ sessions }: SessionHistoryProps) {
  if (sessions.length === 0) {
    return (
      <Card className="mt-6">
        <CardContent className="py-12 text-center text-muted-foreground">
          No sessions yet. Complete a focus session to see it here.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      {sessions.map((session) => (
        <Card key={session.id}>
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold">
                {session.label || "Focus Session"}
              </h2>
              <Badge variant="secondary">
                {formatDuration(session.startedAt, session.endedAt)}
              </Badge>
              {session.breakCount > 0 && (
                <Badge variant="outline">{session.breakCount} breaks</Badge>
              )}
              <span className="text-sm text-muted-foreground ml-auto">
                {formatDate(session.startedAt)}
              </span>
            </div>
          </CardHeader>
          {session.notes && (
            <CardContent>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {session.notes}
              </p>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}
