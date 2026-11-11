import type { Metadata } from "next";
import "./globals.css";
import { Baskervville } from "next/font/google";
import { cn } from "@/lib/utils";
import Script from "next/script";
import QueryProvider from "@/lib/query-provider";

const baskervville = Baskervville({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-baskervville",
});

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
    <html lang="en" className={cn("h-full antialiased", "font-sans", baskervville.variable)}>
      <body className="min-h-full">
        <QueryProvider>
          {children}
          <Script
            src="https://bot.infi-saas.com/static/kifaru-widget.js"
            data-tenant="kifaru"
            data-secret="kifaru_secret_123"
            data-backend="https://bot.infi-saas.com/webchat"
            strategy="lazyOnload"
          />
        </QueryProvider>
      </body>
    </html>
  );
}
