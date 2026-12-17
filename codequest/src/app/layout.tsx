import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CodeQuest — تعلم البرمجة باللعب",
  description: "منصة تفاعلية لتعلم اللغات البرمجية من خلال ألعاب ومستويات قصيرة مع مساعد ذكي",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
