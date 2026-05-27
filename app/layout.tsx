import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import "../style.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata = {
  title: "EventSphere AI | Enterprise Event Operations Suite",
  description: "Next-generation AI-powered event management and logistics platform.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} dark`}>
      <body className="bg-[#030303] text-gray-100 antialiased selection:bg-purple-500/30">
        {children}
      </body>
    </html>
  );
}
