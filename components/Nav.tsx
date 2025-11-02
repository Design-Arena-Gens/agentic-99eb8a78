"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Dashboard" },
  { href: "/trends", label: "Trends" },
  { href: "/generator", label: "Generator" },
  { href: "/scheduler", label: "Scheduler" },
  { href: "/settings", label: "Settings" },
  { href: "/logs", label: "Logs" },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-3 flex-wrap mb-6">
      {items.map((i) => {
        const active = pathname === i.href;
        return (
          <Link key={i.href} href={i.href} className={`px-3 py-2 rounded border ${active ? "bg-black text-white border-black" : "bg-white hover:bg-gray-50"}`}>
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
