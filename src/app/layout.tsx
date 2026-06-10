import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Digital Realm GameDay Arena",
  description: "Interactive FERWABA matchday fan engagement layer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
