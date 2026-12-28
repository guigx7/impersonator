import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { StageRoot } from "@/components/stage/stage-root";
import "./globals.css";

const display = localFont({ src: "./fonts/bagel-fat-one.woff2", weight: "400", variable: "--font-display" });
const body = localFont({ src: "./fonts/figtree.woff2", weight: "300 900", variable: "--font-body" });

export const metadata: Metadata = {
  title: "Impersonator: todo mundo sabe, menos alguém",
  description: "Um jogo presencial de dedução social para jogar com a turma em um só celular.",
  icons: { icon: [{ url: "/icon.png", type: "image/png", sizes: "256x256" }], shortcut: "/icon.png", apple: "/favicon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#4fd8bd",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable}`}>
      <body><StageRoot>{children}</StageRoot></body>
    </html>
  );
}
