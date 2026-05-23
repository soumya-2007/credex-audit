import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["sans-serif"], // change subset if needed, latin is default
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "AI Spend Audit by Credex - Optimize Your AI Stack Costs",
    template: "%s | Credex AI Spend Audit"
  },
  description: "Find hidden savings in your AI stack in under 60 seconds. Audit spend on ChatGPT, Claude, Cursor, GitHub Copilot, Gemini, and API keys.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  openGraph: {
    title: "AI Spend Audit by Credex",
    description: "Find hidden savings in your AI stack in under 60 seconds. Audit spend on ChatGPT, Claude, Cursor, GitHub Copilot, Gemini, and API keys.",
    url: "/",
    siteName: "Credex AI Spend Audit",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Spend Audit by Credex",
    description: "Find hidden savings in your AI stack in under 60 seconds. Audit spend on ChatGPT, Claude, Cursor, GitHub Copilot, Gemini, and API keys.",
  }
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-50 relative">
        {/* Subtle grid background */}
        <div className="absolute inset-0 grid-bg pointer-events-none -z-10" />
        
        {/* Colorful glows */}
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] glow-purple opacity-40 blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] glow-blue opacity-30 blur-3xl pointer-events-none -z-10" />
        
        {children}
      </body>
    </html>
  );
}
