import type { Metadata } from "next";
import "./globals.css";
import { AppNavigation } from "@/components/AppNavigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isFantasyAdmin } from "@/lib/fantasy/admin";

export const metadata: Metadata = {
  title: "Digital Realm GameDay Arena",
  description: "Interactive FERWABA matchday fan engagement layer.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isAdmin = Boolean(user && (await isFantasyAdmin(user.id)));

  return (
    <html lang="en">
      <body>
        <AppNavigation isAdmin={isAdmin} isSignedIn={Boolean(user)} />
        {children}
      </body>
    </html>
  );
}
