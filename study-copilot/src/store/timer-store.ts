import { create } from "zustand";
import { persist } from "zustand/middleware";

export type TimerPhase = "focus" | "break" | "idle";
export type TimerStatus = "running" | "paused" | "idle";

export interface TimerState {
  phase: TimerPhase;
  status: TimerStatus;
  focusMinutes: number;
  breakMinutes: number;
  remainingSeconds: number;
  breakCount: number;
  startedAt: number | null;
  sessionLabel: string;
  notes: string;
  focusMinutesPreset: number;
  breakMinutesPreset: number;
}

interface TimerActions {
  setPreset: (focus: number, breakMin: number) => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  skip: () => void;
  reset: () => void;
  tick: () => void;
  setNotes: (notes: string) => void;
  setSessionLabel: (label: string) => void;
}

const PRESET_25_5 = { focus: 25, break: 5 };
const PRESET_50_10 = { focus: 50, break: 10 };

const initialState: TimerState = {
  phase: "idle",
  status: "idle",
  focusMinutes: 25,
  breakMinutes: 5,
  remainingSeconds: 25 * 60,
  breakCount: 0,
  startedAt: null,
  sessionLabel: "",
  notes: "",
  focusMinutesPreset: 25,
  breakMinutesPreset: 5,
};

export const useTimerStore = create<TimerState & TimerActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      setPreset: (focus, breakMin) => {
        set({
          focusMinutes: focus,
          breakMinutes: breakMin,
          focusMinutesPreset: focus,
          breakMinutesPreset: breakMin,
          remainingSeconds: focus * 60,
          phase: "idle",
          status: "idle",
        });
      },

      start: () => {
        const state = get();
        if (state.status === "running") return;
        set({
          phase: "focus",
          status: "running",
          remainingSeconds: state.focusMinutes * 60,
          startedAt: Date.now(),
          breakCount: 0,
        });
      },

      pause: () => {
        set({ status: "paused" });
      },

      resume: () => {
        set({ status: "running" });
      },

      skip: () => {
        const state = get();
        if (state.phase === "focus") {
          set({
            phase: "break",
            remainingSeconds: state.breakMinutes * 60,
            breakCount: state.breakCount + 1,
          });
        } else if (state.phase === "break") {
          set({
            phase: "focus",
            remainingSeconds: state.focusMinutes * 60,
          });
        }
      },

      reset: () => {
        const state = get();
        set({
          phase: "idle",
          status: "idle",
          remainingSeconds: state.focusMinutes * 60,
          breakCount: 0,
          startedAt: null,
        });
      },

      tick: () => {
        const state = get();
        if (state.status !== "running") return;
        const next = state.remainingSeconds - 1;
        if (next <= 0) {
          if (state.phase === "focus") {
            set({
              phase: "break",
              remainingSeconds: state.breakMinutes * 60,
              breakCount: state.breakCount + 1,
            });
          } else {
            set({
              phase: "idle",
              status: "idle",
              remainingSeconds: state.focusMinutes * 60,
              startedAt: null,
            });
          }
        } else {
          set({ remainingSeconds: next });
        }
      },

      setNotes: (notes) => set({ notes }),
      setSessionLabel: (label) => set({ sessionLabel: label }),
    }),
    {
      name: "study-copilot-timer",
      partialize: (s) => ({
        focusMinutes: s.focusMinutes,
        breakMinutes: s.breakMinutes,
        focusMinutesPreset: s.focusMinutesPreset,
        breakMinutesPreset: s.breakMinutesPreset,
        phase: s.phase,
        status: s.status,
        remainingSeconds: s.remainingSeconds,
        breakCount: s.breakCount,
        startedAt: s.startedAt,
        sessionLabel: s.sessionLabel,
        notes: s.notes,
      }),
    }
  )
);

export const presets = [
  { label: "25 / 5", focus: PRESET_25_5.focus, break: PRESET_25_5.break },
  { label: "50 / 10", focus: PRESET_50_10.focus, break: PRESET_50_10.break },
];
