import type { Metadata } from "next";
import { Plus_Jakarta_Sans as PlusJakartaSans } from "next/font/google";
import "./globals.css";

const font = PlusJakartaSans({
  subsets: ["latin"],
  display: "swap"
});

export const metadata: Metadata = {
  title: "Aurora Tasks | AI-Powered Planner for Women",
  description:
    "Aurora Tasks is an empowering AI-assisted planner helping women and girls balance wellness, career, and joy in their daily lives.",
  icons: {
    icon: "/favicon.svg"
  }
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={font.className}>{children}</body>
    </html>
  );
}
