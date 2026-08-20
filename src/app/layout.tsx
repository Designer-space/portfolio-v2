import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vinay Maurya — Software Developer | Full-Stack Engineer",
  description:
    "Immersive 3D developer portfolio of Vinay Maurya — Software Developer specializing in MERN stack, React, Next.js, Node.js, and scalable web applications.",
  keywords: [
    "Vinay Maurya",
    "Software Developer",
    "Full-Stack Developer",
    "React",
    "Next.js",
    "Node.js",
    "MERN Stack",
    "Portfolio",
  ],
  openGraph: {
    title: "Vinay Maurya — Software Developer",
    description: "Building scalable, accessible and high-performance digital experiences.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0c",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
