import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kifaru Dashboard",
  description: "Guest profile dashboard for Kifaru stays and concierge bookings.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
