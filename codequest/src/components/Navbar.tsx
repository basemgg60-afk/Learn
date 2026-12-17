"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "الرئيسية" },
  { href: "/dashboard", label: "لوحة التحكم" },
  { href: "/achievements", label: "الإنجازات" },
  { href: "/ask-kodo", label: "اسأل كودو" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="h-14 sm:h-16 border-b border-border bg-black/90 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto h-full px-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-lemon flex items-center justify-center font-cairo font-bold text-black text-sm shadow-[0_0_12px_rgba(212,255,0,0.35)]">
            CQ
          </div>
          <span className="font-cairo font-bold text-lg text-text-primary group-hover:text-lemon transition-colors duration-hover hidden xs:inline">
            CodeQuest
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-0.5">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "px-3.5 py-2 rounded-btn text-sm font-medium transition-colors duration-hover",
                pathname === link.href
                  ? "text-lemon bg-lemon/10"
                  : "text-text-secondary hover:text-lemon"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <Link href="/auth" className="btn btn-primary text-sm px-4 py-2">
          ابدأ مجاناً
        </Link>
      </div>
    </header>
  );
}
