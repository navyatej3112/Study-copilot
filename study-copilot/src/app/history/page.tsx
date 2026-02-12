import { getSessions } from "@/actions/sessions";

export const dynamic = "force-dynamic";
import { Nav } from "@/components/nav";
import { SessionHistory } from "@/components/session-history";

export default async function HistoryPage() {
  const sessions = await getSessions();

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="container mx-auto p-4 md:p-6">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">Session History</h1>
          <p className="text-muted-foreground">
            View past focus sessions and their notes.
          </p>
        </header>
        <SessionHistory sessions={sessions} />
      </main>
    </div>
  );
}
