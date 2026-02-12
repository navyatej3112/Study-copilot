"use client";

import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Playlist } from "@prisma/client";

type FocusPlaylistButtonProps = {
  playlists: Playlist[];
  playlistIndex?: number;
};

export function FocusPlaylistButton({ playlists, playlistIndex = 0 }: FocusPlaylistButtonProps) {
  const playlist = playlists[playlistIndex];
  if (!playlist) return null;

  return (
    <Button
      variant="outline"
      onClick={() => window.open(playlist.url, "_blank", "noopener,noreferrer")}
      aria-label={`Open focus playlist: ${playlist.label}`}
    >
      <ExternalLink className="h-4 w-4 mr-2" />
      Open Focus Playlist
    </Button>
  );
}
