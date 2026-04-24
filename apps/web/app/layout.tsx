import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CTW RAG Workspace",
  description: "A lightweight chat-and-documents workspace for learning RAG.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
