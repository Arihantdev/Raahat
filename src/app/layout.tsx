import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/components/LangProvider";
import { Header } from "@/components/Header";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"] });
const deva = Noto_Sans_Devanagari({ variable: "--font-deva", subsets: ["devanagari"] });

export const metadata: Metadata = {
  title: "Raahat — help for frozen bank accounts",
  description:
    "Free, private guidance for people whose bank account was frozen after a cyber-fraud complaint. Hindi and English.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0F2A43" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable} ${deva.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <LangProvider>
          <Header />
          <main className="flex-1">{children}</main>
        </LangProvider>
      </body>
    </html>
  );
}
