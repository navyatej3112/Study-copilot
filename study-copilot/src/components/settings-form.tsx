"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPlaylist, deletePlaylist } from "@/actions/playlists";
import { useToast } from "@/hooks/use-toast";
import { useTimerStore } from "@/store/timer-store";
import { Trash2 } from "lucide-react";
import type { Playlist } from "@prisma/client";

const playlistSchema = z.object({
  label: z.string().min(1, "Label is required").max(100),
  url: z.string().url("Must be a valid URL"),
});

type PlaylistFormValues = z.infer<typeof playlistSchema>;

type SettingsFormProps = {
  playlists: Playlist[];
};

export function SettingsForm({ playlists }: SettingsFormProps) {
  const { toast } = useToast();
  const { setPreset, focusMinutesPreset, breakMinutesPreset } = useTimerStore();

  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);

  useEffect(() => {
    setFocusMinutes(focusMinutesPreset);
    setBreakMinutes(breakMinutesPreset);
  }, [focusMinutesPreset, breakMinutesPreset]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PlaylistFormValues>({
    resolver: zodResolver(playlistSchema),
    defaultValues: { label: "", url: "" },
  });

  const onPlaylistSubmit = async (values: PlaylistFormValues) => {
    const res = await createPlaylist(values);
    if (res.error) {
      toast({
        title: "Failed to add playlist",
        description: Object.values(res.error).flat().join(", "),
        variant: "destructive",
      });
    } else {
      toast({ title: "Playlist added" });
      reset();
    }
  };

  const handleDeletePlaylist = async (id: string) => {
    await deletePlaylist(id);
    toast({ title: "Playlist removed" });
  };

  const handlePresetSave = () => {
    setPreset(focusMinutes, breakMinutes);
    toast({ title: "Timer preset saved" });
  };

  return (
    <div className="mt-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Focus Music Links</CardTitle>
          <p className="text-sm text-muted-foreground">
            Add up to 3 Apple Music playlist URLs. Use &quot;Open Focus Playlist&quot; during a session.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit(onPlaylistSubmit)} className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="label">Label</Label>
              <Input
                id="label"
                placeholder="e.g. Focus Mix"
                {...register("label")}
              />
              {errors.label && (
                <p className="text-sm text-destructive">{errors.label.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="url">Apple Music URL</Label>
              <Input
                id="url"
                type="url"
                placeholder="https://music.apple.com/..."
                {...register("url")}
              />
              {errors.url && (
                <p className="text-sm text-destructive">{errors.url.message}</p>
              )}
            </div>
            <Button
              type="submit"
              disabled={playlists.length >= 3}
              aria-label="Add playlist"
            >
              Add Playlist
            </Button>
          </form>

          {playlists.length > 0 && (
            <ul className="space-y-2 pt-4 border-t">
              {playlists.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-md bg-muted/50"
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate">{p.label}</p>
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline truncate block"
                    >
                      {p.url}
                    </a>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeletePlaylist(p.id)}
                    aria-label={`Remove playlist ${p.label}`}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Timer Presets</CardTitle>
          <p className="text-sm text-muted-foreground">
            Set default focus and break durations. Use presets 25/5 or 50/10 via command bar.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="focusMinutes">Focus minutes</Label>
              <Input
                id="focusMinutes"
                type="number"
                min={1}
                max={120}
                value={focusMinutes}
                onChange={(e) => setFocusMinutes(parseInt(e.target.value, 10) || 25)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="breakMinutes">Break minutes</Label>
              <Input
                id="breakMinutes"
                type="number"
                min={0}
                max={60}
                value={breakMinutes}
                onChange={(e) => setBreakMinutes(parseInt(e.target.value, 10) || 5)}
              />
            </div>
          </div>
          <Button onClick={handlePresetSave}>Save Preset</Button>
        </CardContent>
      </Card>
    </div>
  );
}
