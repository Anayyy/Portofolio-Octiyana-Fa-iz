import type { Metadata, Viewport } from "next";
import { DM_Mono, DM_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

const sans = DM_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-heading", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-code", display: "swap" });

export const metadata: Metadata = {
  title: "Octiyana Fa'iz — UNO Portfolio",
  description: "Portofolio interaktif bergaya kartu UNO milik Octiyana Fa'iz Surya Permana, mahasiswa Informatika Universitas Nasional.",
};

export const viewport: Viewport = { themeColor: "#E52521" };

const themeScript = `(() => {
  try {
    const stored = localStorage.getItem("octiyana-play-theme");
    const theme = stored === "light" || stored === "dark" ? stored : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch {}
})()`;


export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head><body className={`${sans.variable} ${display.variable} ${mono.variable}`}>{children}</body></html>;
}
