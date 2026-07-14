import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gülşah Seran — Mimar",
  description: "İstanbul merkezli mimar. Aydınlatma stratejileri, iç mekân ve mekânsal ürün tasarımı.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
