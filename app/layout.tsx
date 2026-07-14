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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Instrument+Serif:ital@0;1&family=Space+Grotesk:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
