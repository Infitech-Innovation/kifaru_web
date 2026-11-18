import type { ReactNode } from "react";

export const metadata = { title: "Booking", robots: { index: false, follow: false } };

export default function BookingLayout({ children }: { children: ReactNode }) {
  return children;
}
