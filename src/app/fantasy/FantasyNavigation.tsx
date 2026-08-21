"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href: "/fantasy", label: "Overview" },
  { href: "/fantasy/play", label: "Build team" },
  { href: "/fantasy/leaderboard", label: "Leaderboard" },
  { href: "/fantasy/admin", label: "Admin" },
];

export default function FantasyNavigation({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="border-b border-white/10 bg-court-night/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-4">
        <Link href="/" className="mr-auto text-lg font-black">
          GameDay <span className="text-court-electric">Fantasy</span>
        </Link>
        <nav
          aria-label="Fantasy navigation"
          className="flex flex-wrap items-center gap-1 text-sm font-bold"
        >
          {links
            .filter((link) => link.href !== "/fantasy/admin" || isAdmin)
            .map((link) => {
              const active =
                pathname === link.href ||
                (link.href !== "/fantasy" &&
                  pathname.startsWith(`${link.href}/`));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded px-3 py-2 ${active ? "bg-court-electric text-court-night" : "text-white/70 hover:bg-white/10 hover:text-white"}`}
                >
                  {link.label}
                </Link>
              );
            })}
        </nav>
        <button
          type="button"
          onClick={signOut}
          className="rounded border border-white/10 px-3 py-2 text-sm font-bold text-white/70 hover:bg-white/10 hover:text-white"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
