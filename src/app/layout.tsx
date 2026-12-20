import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JEE Mains Prep Pro — Practice, Custom Mock Tests & Analytics",
  description:
    "Full-stack JEE Main preparation platform with customizable practice, NTA-style mock tests, step-by-step solutions, analytics reports, and 173 PYQ papers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased bg-[#F7F5FA] text-[#14141F] font-sans">
        {children}
      </body>
    </html>
  );
}
