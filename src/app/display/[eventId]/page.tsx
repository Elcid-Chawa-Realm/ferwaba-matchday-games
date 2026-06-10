import Link from "next/link";

export default async function DisplayMenuPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const links = ["qr", "leaderboard", "predictions", "trivia", "mvp", "sponsor"];
  return (
    <main className="flex min-h-screen items-center justify-center bg-court-night p-10">
      <section className="w-full max-w-5xl">
        <p className="text-xl font-black uppercase tracking-wide text-court-electric">Broadcast Displays</p>
        <h1 className="mt-4 text-6xl font-black">Okapi Screen Menu</h1>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {links.map((link) => (
            <Link key={link} href={`/display/${eventId}/${link}`} className="rounded border border-white/10 bg-white/[0.05] p-6 text-2xl font-black capitalize hover:border-court-electric/50">
              {link}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
