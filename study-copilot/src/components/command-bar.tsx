"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Search, Mic } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { parseCommand, type ParsedCommand } from "@/lib/command-parser";
import { useTimerStore } from "@/store/timer-store";
import { useToast } from "@/hooks/use-toast";
import { createTask } from "@/actions/tasks";

// Web Speech API types - not in all browsers
type SpeechRecognitionInstance = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: (e: { results: { [key: number]: { [key: number]: { transcript: string } } } }) => void;
  onerror: () => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
};

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  }
}

type CommandBarProps = {
  onOpenPlaylist?: (index: number) => void;
};

export function CommandBar({ onOpenPlaylist }: CommandBarProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const {
    setPreset,
    start,
    pause,
    resume,
    reset,
    focusMinutesPreset,
    breakMinutesPreset,
  } = useTimerStore();

  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    const SpeechRecognitionAPI =
      typeof window !== "undefined" &&
      (window.SpeechRecognition ?? window.webkitSpeechRecognition);
    setVoiceSupported(!!SpeechRecognitionAPI);
    if (SpeechRecognitionAPI) {
      const rec = new SpeechRecognitionAPI();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";
      rec.onresult = (e: { results: { [key: number]: { [key: number]: { transcript: string } } } }) => {
        const transcript = e.results[0][0].transcript;
        handleSubmit(transcript);
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCommand = useCallback(
    async (cmd: ParsedCommand) => {
      if (cmd.type === "invalid") {
        toast({ title: "Invalid command", description: `Could not parse: "${cmd.raw}"`, variant: "destructive" });
        return;
      }
      if (cmd.type === "start") {
        setPreset(cmd.focusMinutes, breakMinutesPreset);
        start();
        toast({ title: "Timer started", description: `${cmd.focusMinutes} min focus` });
      } else if (cmd.type === "break") {
        useTimerStore.setState({ breakMinutes: cmd.minutes });
        toast({ title: "Break duration set", description: `${cmd.minutes} min` });
      } else if (cmd.type === "pause") {
        pause();
        toast({ title: "Timer paused" });
      } else if (cmd.type === "resume") {
        resume();
        toast({ title: "Timer resumed" });
      } else if (cmd.type === "reset") {
        reset();
        toast({ title: "Timer reset" });
      } else if (cmd.type === "add_task") {
        const res = await createTask({ title: cmd.title });
        if (res.error) {
          toast({ title: "Failed to add task", variant: "destructive" });
        } else {
          toast({ title: "Task added", description: cmd.title });
        }
      } else if (cmd.type === "open_playlist") {
        onOpenPlaylist?.(cmd.index);
      }
    },
    [breakMinutesPreset, start, pause, resume, reset, setPreset, onOpenPlaylist, toast]
  );

  const handleSubmit = useCallback(
    (text?: string) => {
      const input = text ?? value.trim();
      setValue("");
      if (!input) return;
      const cmd = parseCommand(input);
      handleCommand(cmd);
    },
    [value, handleCommand]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSubmit();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleVoice = () => {
    if (!voiceSupported || !recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  return (
    <TooltipProvider>
      <div className="flex gap-2 w-full">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Commands: start 25, add task ..., open playlist 1..."
            className="pl-9 pr-4"
            aria-label="Command input"
          />
        </div>
        {voiceSupported ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={isListening ? "default" : "outline"}
                size="icon"
                onClick={toggleVoice}
                aria-label={isListening ? "Stop listening" : "Start voice input"}
              >
                <Mic className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isListening ? "Listening..." : "Voice input (Ctrl+K to type)"}
            </TooltipContent>
          </Tooltip>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" disabled aria-label="Voice not supported">
                <Mic className="h-4 w-4 text-muted-foreground" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Voice not supported in this browser</TooltipContent>
          </Tooltip>
        )}
      </div>
    </TooltipProvider>
  );
}
