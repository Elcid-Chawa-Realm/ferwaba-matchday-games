import Link from "next/link";

export default function NewEventPage() {
  return (
    <main className="safe-area min-h-screen py-6">
      <section className="mx-auto max-w-2xl rounded border border-white/10 bg-white/[0.04] p-5">
        <h1 className="text-4xl font-black">Create Event</h1>
        <p className="mt-3 text-white/65">The demo build includes the FERWABA GameDay Demo event. Supabase-backed creation is ready to wire through `/api/admin/events`.</p>
        <div className="mt-6 grid gap-3">
          {["Title", "Venue", "Home team", "Away team", "Sponsor"].map((label) => (
            <label key={label} className="text-sm text-white/65">
              {label}
              <input className="mt-2 w-full rounded border border-white/10 bg-court-night px-4 py-3" placeholder={label} />
            </label>
          ))}
        </div>
        <Link href="/admin" className="mt-6 inline-block rounded bg-court-electric px-5 py-3 font-black text-court-night">Back to Dashboard</Link>
      </section>
    </main>
  );
}
