"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Start" },
  { href: "/games/slots", label: "Slots" },
  { href: "/games/roulette", label: "Roulette" },
  { href: "/vip-lounge", label: "VIP" },
  { href: "/profile", label: "Profil" },
  { href: "/leaderboard", label: "Leaderboard" }
];

export default function AppNav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-wrap gap-2">
      {links.map((link) => (
        <Link key={link.href} href={link.href} className={`pill ${pathname === link.href ? "pill-active" : ""}`}>
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
