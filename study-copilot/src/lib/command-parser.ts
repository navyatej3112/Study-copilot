export type ParsedCommand =
  | { type: "start"; focusMinutes: number }
  | { type: "break"; minutes: number }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "reset" }
  | { type: "add_task"; title: string }
  | { type: "open_playlist"; index: number }
  | { type: "invalid"; raw: string };

export function parseCommand(input: string): ParsedCommand {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return { type: "invalid", raw: input };

  // start 25 | start 50
  const startMatch = trimmed.match(/^start\s+(\d+)$/);
  if (startMatch) {
    const mins = Math.min(120, Math.max(1, parseInt(startMatch[1], 10)));
    return { type: "start", focusMinutes: mins };
  }

  // break 5
  const breakMatch = trimmed.match(/^break\s+(\d+)$/);
  if (breakMatch) {
    const mins = Math.min(60, Math.max(1, parseInt(breakMatch[1], 10)));
    return { type: "break", minutes: mins };
  }

  if (trimmed === "pause") return { type: "pause" };
  if (trimmed === "resume") return { type: "resume" };
  if (trimmed === "reset") return { type: "reset" };

  // add task <text>
  const addTaskMatch = trimmed.match(/^add\s+task\s+(.+)$/);
  if (addTaskMatch) {
    const title = addTaskMatch[1].trim();
    if (title) return { type: "add_task", title };
  }

  // open playlist 1 | open playlist 2 | open playlist 3
  const playlistMatch = trimmed.match(/^open\s+playlist\s+([123])$/);
  if (playlistMatch) {
    return { type: "open_playlist", index: parseInt(playlistMatch[1], 10) - 1 };
  }

  return { type: "invalid", raw: input };
}
