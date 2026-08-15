import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BlueSky Brandmark — Live AI Seminar",
  description: "Register for the live, hands-on AI seminar.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}