"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { Play, Pause, SkipForward, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useTimerStore } from "@/store/timer-store";
import { createSession } from "@/actions/sessions";
import { useToast } from "@/hooks/use-toast";

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
};

type PomodoroTimerProps = {
  onSessionComplete?: () => void;
};

export function PomodoroTimer({ onSessionComplete }: PomodoroTimerProps) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();
  const prevPhaseRef = useRef<string>("idle");
  const prevStatusRef = useRef<string>("idle");

  const {
    phase,
    status,
    remainingSeconds,
    focusMinutes,
    breakMinutes,
    breakCount,
    startedAt,
    notes,
    sessionLabel,
    start,
    pause,
    resume,
    skip,
    reset,
    tick,
  } = useTimerStore();

  const handleSessionComplete = useCallback(async () => {
    if (!startedAt) return;
    const endedAt = new Date();
    const durationMs = endedAt.getTime() - startedAt;
    const focusMinutesActual = Math.round(durationMs / 60000);
    const result = await createSession({
      label: sessionLabel || "Focus Session",
      focusMinutes: focusMinutesActual,
      breakMinutes,
      startedAt: new Date(startedAt),
      endedAt,
      notes: notes || undefined,
      breakCount,
    });
    if (result.data) {
      toast({ title: "Session saved", description: "Your focus session has been recorded." });
    }
    onSessionComplete?.();
  }, [startedAt, sessionLabel, breakMinutes, notes, breakCount, onSessionComplete, toast]);

  useEffect(() => {
    if (status === "running") {
      intervalRef.current = setInterval(() => {
        tick();
      }, 1000);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [status, tick]);

  useEffect(() => {
    const justCompleted =
      prevPhaseRef.current === "focus" &&
      prevStatusRef.current === "running" &&
      phase === "idle" &&
      status === "idle";
    prevPhaseRef.current = phase;
    prevStatusRef.current = status;
    if (justCompleted) {
      handleSessionComplete();
      if (typeof window !== "undefined" && "Notification" in window) {
        if (Notification.permission === "granted") {
          new Notification("Study Copilot", { body: "Focus session complete! 🎉" });
        }
      }
    }
  }, [phase, status, handleSessionComplete]);

  const handleToggle = () => {
    if (status === "running") pause();
    else if (status === "paused") resume();
    else {
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
      }
      start();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === " " && !(e.target as HTMLElement).closest("input, textarea")) {
      e.preventDefault();
      handleToggle();
    }
  };

  const isFocusPhase = phase === "focus";
  const isBreakPhase = phase === "break";

  return (
    <Card
      className="w-full"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Pomodoro timer"
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            {isFocusPhase && "Focus"}
            {isBreakPhase && "Break"}
            {phase === "idle" && "Ready"}
          </span>
          {(phase === "focus" || phase === "break") && (
            <span className="text-xs text-muted-foreground">
              Breaks: {breakCount}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-5xl font-mono font-bold tabular-nums tracking-tight">
          {formatTime(remainingSeconds)}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={handleToggle}
            size="lg"
            aria-label={status === "running" ? "Pause" : status === "paused" ? "Resume" : "Start"}
          >
            {status === "running" ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5" />
            )}
            <span className="ml-2">
              {status === "running" ? "Pause" : status === "paused" ? "Resume" : "Start"}
            </span>
          </Button>
          {(phase === "focus" || phase === "break") && (
            <>
              <Button variant="outline" onClick={skip} size="lg" aria-label="Skip to next phase">
                <SkipForward className="h-5 w-5" />
                <span className="ml-2">Skip</span>
              </Button>
              <Button variant="outline" onClick={reset} size="lg" aria-label="Reset timer">
                <RotateCcw className="h-5 w-5" />
                <span className="ml-2">Reset</span>
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
