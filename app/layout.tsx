import type { Metadata } from "next";
import "./globals.css";
import { Baskervville } from "next/font/google";
import { cn } from "@/lib/utils";
import Script from "next/script";
import QueryProvider from "@/lib/query-provider";
import { siteUrl } from "@/lib/seo";

const baskervville = Baskervville({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-baskervville",
});

export const metadata: Metadata = {
  ...(siteUrl && { metadataBase: new URL(siteUrl) }),
  title: { default: "Kifaru Impact Retreat | Purposeful Stays", template: "%s | Kifaru Impact Retreat" },
  description: "Discover Kifaru Impact Retreat, a collection of distinctive stays connecting people, places and purpose.",
  openGraph: {
    type: "website",
    siteName: "Kifaru Impact Retreat",
    title: "Kifaru Impact Retreat | Purposeful Stays",
    description: "Discover distinctive stays connecting people, places and purpose.",
    ...(siteUrl && { url: siteUrl, images: [new URL("/images/hero-bg.webp", siteUrl).toString()] }),
  },
  twitter: { card: "summary_large_image" },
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
