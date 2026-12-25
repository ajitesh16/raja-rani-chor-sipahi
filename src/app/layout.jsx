import { Baloo_2, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SoundProvider } from "@/components/SoundProvider";
import { AnimatedBackdrop } from "@/components/AnimatedBackdrop";

const baloo = Baloo_2({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-baloo",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata = {
  title: "Raja Rani Chor Sipahi | Real-Time | Multiplayer Game | Indian Party Game",
  description:
    "Bring back the childhood fun! Gather 4 friends on phones or computers, hide your secret chit, and catch the Chor in real-time.",
  keywords: [
    "Raja Rani Chor Sipahi",
    "Raja Mantri Chor Sipahi",
    "Indian party game",
    "multiplayer browser game",
    "chit game online",
  ],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#2e1065",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${baloo.variable} ${jakarta.variable}`}>
      <body className="font-sans antialiased text-cream-100 min-h-[100dvh] relative overflow-x-hidden">
        <SoundProvider>
          <AnimatedBackdrop />
          <div className="relative z-10 min-h-[100dvh] flex flex-col">
            {children}
          </div>
        </SoundProvider>
      </body>
    </html>
  );
}
