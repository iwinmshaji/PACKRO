import { JetBrains_Mono, Newsreader, Plus_Jakarta_Sans, Space_Grotesk, Unbounded } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const body = Space_Grotesk({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "600"] });
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"], style: ["normal", "italic"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-ui", subsets: ["latin"], weight: ["400", "500", "600"] });
const mono = JetBrains_Mono({ variable: "--font-jb", subsets: ["latin"], weight: ["400"] });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin"], weight: ["600", "800"] });

export const metadata = {
  title: "PACKO – Everything in its place.",
  description: "Personal packing and outfit organizer.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0e0a22",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${body.variable} ${newsreader.variable} ${unbounded.variable} ${jakarta.variable} ${mono.variable} antialiased`}>
      <head>
        {/* poster shows on the very first paint, video takes over as soon as it can play */}
        <link rel="preload" href="/bg-poster.jpg" as="image" fetchPriority="high" />
      </head>
      <body className="min-h-dvh">
        {/* Lives in the root layout so it never restarts while navigating */}
        <video
          className="bg-media"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/bg-poster.jpg"
          aria-hidden="true"
          tabIndex={-1}
        >
          <source src="/bg-mobile.mp4" type="video/mp4" media="(max-width: 768px)" />
          <source src="/bg-desktop.mp4" type="video/mp4" />
        </video>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: { background: "#11141c", color: "#eef0f5", border: "1px solid rgba(238,240,245,.1)", borderRadius: 10, fontSize: 14 },
            success: { iconTheme: { primary: "#4cc38a", secondary: "#11141c" } },
            error: { iconTheme: { primary: "#e5484d", secondary: "#11141c" } },
          }}
        />
      </body>
    </html>
  );
}
