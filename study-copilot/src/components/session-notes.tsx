"use client";

import { useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useTimerStore } from "@/store/timer-store";

export function SessionNotes() {
  const { notes, setNotes, phase } = useTimerStore();

  return (
    <Card className="w-full">
      <CardHeader>
        <h2 className="text-lg font-semibold">Session Notes</h2>
        <p className="text-sm text-muted-foreground">
          Notes are saved with the session when it completes.
        </p>
      </CardHeader>
      <CardContent>
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Take notes during your focus session..."
          className="min-h-[120px] resize-y"
          disabled={phase === "idle"}
          aria-label="Session notes"
        />
      </CardContent>
    </Card>
  );
}
