import { getPlaylists } from "@/actions/playlists";

export const dynamic = "force-dynamic";
import { Nav } from "@/components/nav";
import { SettingsForm } from "@/components/settings-form";

export default async function SettingsPage() {
  const playlists = await getPlaylists();

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="container mx-auto p-4 md:p-6 max-w-2xl">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Configure playlists and timer presets.
          </p>
        </header>
        <SettingsForm playlists={playlists} />
      </main>
    </div>
  );
}
