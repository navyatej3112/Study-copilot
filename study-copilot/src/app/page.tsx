import { getTasks } from "@/actions/tasks";

export const dynamic = "force-dynamic";
import { getPlaylists } from "@/actions/playlists";
import { Nav } from "@/components/nav";
import { Dashboard } from "@/components/dashboard";

export default async function HomePage() {
  const [tasks, playlists] = await Promise.all([getTasks(), getPlaylists()]);

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="container mx-auto p-4 md:p-6">
        <Dashboard tasks={tasks} playlists={playlists} />
      </main>
    </div>
  );
}
