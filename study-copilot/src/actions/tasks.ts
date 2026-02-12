"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { createTaskSchema, updateTaskSchema } from "@/lib/validations";
import type { TaskStatus, TaskPriority } from "@prisma/client";

export type CreateTaskInput = {
  title: string;
  status?: "TODO" | "DOING" | "DONE";
  priority?: "LOW" | "MEDIUM" | "HIGH";
};

export type UpdateTaskInput = {
  title?: string;
  status?: "TODO" | "DOING" | "DONE";
  priority?: "LOW" | "MEDIUM" | "HIGH";
};

export async function createTask(input: CreateTaskInput) {
  const parsed = createTaskSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }
  const task = await prisma.task.create({
    data: {
      title: parsed.data.title,
      status: parsed.data.status as TaskStatus,
      priority: parsed.data.priority as TaskPriority,
    },
  });
  revalidatePath("/");
  return { data: task };
}

export async function updateTask(id: string, input: UpdateTaskInput) {
  const parsed = updateTaskSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }
  const task = await prisma.task.update({
    where: { id },
    data: parsed.data as { title?: string; status?: TaskStatus; priority?: TaskPriority },
  });
  revalidatePath("/");
  return { data: task };
}

export async function deleteTask(id: string) {
  await prisma.task.delete({ where: { id } });
  revalidatePath("/");
  return { success: true };
}

export async function getTasks(filters?: {
  status?: TaskStatus;
  priority?: TaskPriority;
}) {
  const where: { status?: TaskStatus; priority?: TaskPriority } = {};
  if (filters?.status) where.status = filters.status;
  if (filters?.priority) where.priority = filters.priority;

  return prisma.task.findMany({
    where: Object.keys(where).length ? where : undefined,
    orderBy: [{ createdAt: "desc" }],
  });
}
