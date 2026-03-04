import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DocFill AI",
  description: "AI-powered document filling — upload a source doc and a template, let Claude do the rest.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
