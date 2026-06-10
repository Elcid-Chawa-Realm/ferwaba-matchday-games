import { store } from "@/lib/store";

export default async function AnalyticsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const analytics = store.getAnalytics(eventId);

  return (
    <main className="safe-area court-lines min-h-screen py-6">
      <section className="mx-auto max-w-6xl">
        <h1 className="text-4xl font-black">Engagement Analytics</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(analytics).filter(([, value]) => typeof value === "number").map(([key, value]) => (
            <div key={key} className="rounded border border-white/10 bg-court-ink/85 p-5">
              <p className="text-sm capitalize text-white/55">{key.replace(/([A-Z])/g, " $1")}</p>
              <p className="mt-2 text-4xl font-black text-court-electric">{value as number}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
