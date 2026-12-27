"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Jobs" },
  { href: "/sheets", label: "Job sheets" },
  { href: "/startups", label: "Startups" },
];

export function Header() {
  const path = usePathname();
  return (
    <header className="header wrap">
      <Link href="/" className="brand">ChillReach</Link>
      <nav aria-label="Main">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}>{l.label}</Link>
        ))}
      </nav>
    </header>
  );
}
