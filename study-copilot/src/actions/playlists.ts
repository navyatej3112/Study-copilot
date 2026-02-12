"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { playlistSchema } from "@/lib/validations";

export type CreatePlaylistInput = { label: string; url: string };
export type UpdatePlaylistInput = { label?: string; url?: string };

export async function createPlaylist(input: CreatePlaylistInput) {
  const parsed = playlistSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }
  const count = await prisma.playlist.count();
  if (count >= 3) {
    return { error: { url: ["Maximum 3 playlists allowed"] } };
  }
  const playlist = await prisma.playlist.create({
    data: {
      label: parsed.data.label,
      url: parsed.data.url,
      order: count,
    },
  });
  revalidatePath("/");
  revalidatePath("/settings");
  return { data: playlist };
}

export async function updatePlaylist(id: string, input: UpdatePlaylistInput) {
  const parsed = playlistSchema.partial().safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }
  const playlist = await prisma.playlist.update({
    where: { id },
    data: parsed.data,
  });
  revalidatePath("/");
  revalidatePath("/settings");
  return { data: playlist };
}

export async function deletePlaylist(id: string) {
  await prisma.playlist.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/settings");
  return { success: true };
}

export async function getPlaylists() {
  return prisma.playlist.findMany({ orderBy: { order: "asc" } });
}
