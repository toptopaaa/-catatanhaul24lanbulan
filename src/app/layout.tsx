import "./globals.css";
import { Amiri, Inter, Lora } from "next/font/google";

const lora = Lora({ subsets: ["latin"], variable: "--font-lora" });
const amiri = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-amiri" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata = {
  title: "Catatan Haul 24",
  description: "Catat sebelum lupa, bagikan biar berkah.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${lora.variable} ${amiri.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
