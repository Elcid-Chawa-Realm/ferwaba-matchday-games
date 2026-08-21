import Link from 'next/link';

export function FantasyGameCard() {
  return (
    <Link href="/fantasy" className="block rounded-2xl border p-5 transition hover:-translate-y-0.5">
      <div className="text-3xl">🏀</div>
      <h3 className="mt-3 text-xl font-bold">RBL Finals Fantasy</h3>
      <p className="mt-1 text-sm opacity-70">Build your Fantasy Five and climb the Finals leaderboard.</p>
    </Link>
  );
}
