import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CapeStacks Billing",
  description: "CapeStacks client billing and website suspension system",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
