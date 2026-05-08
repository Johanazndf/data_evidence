import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VeriShield - Digital Evidence Integrity Platform",
  description: "AI-Powered Digital Evidence Integrity Platform for Cyber Forensics",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="gradient-animated">
        {children}
      </body>
    </html>
  );
}
