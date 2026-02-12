"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { createSessionSchema } from "@/lib/validations";

export type CreateSessionInput = {
  label?: string;
  focusMinutes: number;
  breakMinutes: number;
  startedAt: Date;
  endedAt: Date;
  notes?: string;
  breakCount?: number;
};

export async function createSession(input: CreateSessionInput) {
  const parsed = createSessionSchema.safeParse({
    ...input,
    startedAt: new Date(input.startedAt),
    endedAt: new Date(input.endedAt),
  });
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }
  const session = await prisma.session.create({
    data: parsed.data,
  });
  revalidatePath("/");
  revalidatePath("/history");
  return { data: session };
}

export async function getSessions(limit = 50) {
  return prisma.session.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getSessionById(id: string) {
  return prisma.session.findUnique({ where: { id } });
}
