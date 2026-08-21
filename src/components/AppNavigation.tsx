"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function AppNavigation({
  isAdmin,
  isSignedIn,
}: {
  isAdmin: boolean;
  isSignedIn: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const links = [
    { href: "/", label: "Home" },
    { href: "/fantasy", label: "Fantasy" },
    { href: "/fantasy/leaderboard", label: "Fantasy leaderboard" },
    { href: "/display/event_demo2026", label: "Broadcast" },
    ...(isAdmin ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="border-b border-white/10 bg-court-night/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
        <Link href="/" className="mr-auto text-lg font-black">
          GameDay <span className="text-court-electric">Arena</span>
        </Link>
        <nav
          aria-label="Main navigation"
          className="flex flex-wrap items-center gap-1 text-sm font-bold"
        >
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href ||
                  pathname.startsWith(`${link.href}/`);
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
        {isSignedIn ? (
          <button
            type="button"
            onClick={signOut}
            className="rounded border border-white/10 px-3 py-2 text-sm font-bold text-white/70 hover:bg-white/10 hover:text-white"
          >
            Sign out
          </button>
        ) : (
          <Link
            href="/sign-in"
            className="rounded border border-white/10 px-3 py-2 text-sm font-bold text-white/70 hover:bg-white/10 hover:text-white"
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
