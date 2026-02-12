import { z } from "zod";

export const taskStatusSchema = z.enum(["TODO", "DOING", "DONE"]);
export const taskPrioritySchema = z.enum(["LOW", "MEDIUM", "HIGH"]);

export const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(500),
  status: taskStatusSchema.optional().default("TODO"),
  priority: taskPrioritySchema.optional().default("MEDIUM"),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
});

export const createSessionSchema = z.object({
  label: z.string().max(200).optional(),
  focusMinutes: z.number().int().min(1).max(120),
  breakMinutes: z.number().int().min(0).max(60),
  startedAt: z.date(),
  endedAt: z.date(),
  notes: z.string().max(10000).optional(),
  breakCount: z.number().int().min(0).optional().default(0),
});

export const playlistSchema = z.object({
  label: z.string().min(1, "Label is required").max(100),
  url: z.string().url("Must be a valid URL"),
});

export const appleMusicUrlRegex =
  /^https?:\/\/(music\.apple\.com|www\.apple\.com\/music)/i;
