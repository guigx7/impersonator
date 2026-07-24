import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Impersonator — Todo mundo sabe. Menos alguém.",
  description: "Um jogo presencial de dedução social para um celular.",
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
