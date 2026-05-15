import { Anek_Bangla } from "next/font/google";
import "./globals.css";
import PublicShell from "@/components/site/PublicShell";

const anekBangla = Anek_Bangla({
  variable: "--font-anek-bangla",
  subsets: ["bengali", "latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "এনায়েত করিম বিরিয়ানি হাউস",
    template: "%s | এনায়েত করিম বিরিয়ানি হাউস",
  },
  description: "সাশ্রয়ী দামে ঘরোয়া স্বাদের বিরিয়ানি ও খাবার। প্রতিদিন সীমিত পরিমাণে নির্দিষ্ট লোকেশনে বিক্রি করা হয়।",
  keywords: [
    "বিরিয়ানি",
    "ঢাকার বিরিয়ানি",
    "ঘরোয়া খাবার",
    "সাশ্রয়ী খাবার",
    "এনায়েত করিম",
  ],
  openGraph: {
    type: "website",
    locale: "bn_BD",
    url: siteUrl,
    title: "এনায়েত করিম বিরিয়ানি হাউস",
    description: "সাশ্রয়ী দামে ঘরোয়া স্বাদের বিরিয়ানি ও খাবার।",
    siteName: "এনায়েত করিম বিরিয়ানি হাউস",
    images: [
      {
        url: "https://res.cloudinary.com/dcm8kxru1/image/upload/v1778136722/hero/jysh9vs8ljlj7qsvazpy.png",
        width: 1200,
        height: 630,
        alt: "এনায়েত করিম বিরিয়ানি হাউস",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "এনায়েত করিম বিরিয়ানি হাউস",
    description: "সাশ্রয়ী দামে ঘরোয়া স্বাদের বিরিয়ানি ও খাবার।",
    images: ["https://res.cloudinary.com/dcm8kxru1/image/upload/v1778136722/hero/jysh9vs8ljlj7qsvazpy.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn" className={`${anekBangla.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <PublicShell>{children}</PublicShell>
      </body>
    </html>
  );
}
