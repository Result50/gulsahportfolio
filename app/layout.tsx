import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Selin Aydın — Mimar",
  description: "İstanbul merkezli bağımsız mimar. Konut, kültür ve kamusal ölçekte mekân tasarımı.",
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
