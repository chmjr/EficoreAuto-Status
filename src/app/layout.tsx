import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Oficina Status",
  description: "Acompanhamento operacional de carros na oficina"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
