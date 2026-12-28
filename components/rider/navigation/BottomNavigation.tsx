"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isCurrent, NavItem } from "./nav-items";

export function BottomNavigation({ label, items }: { label: string; items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label={label} className="lg:hidden shrink-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 pb-safe">
      <div className="flex justify-around items-center h-16">
        {items.map(({ name, href, icon: Icon }) => (
          <Link
            key={name}
            href={href}
            aria-current={isCurrent(pathname, href) ? "page" : undefined}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isCurrent(pathname, href) ? "text-[#FC6B31]" : "text-gray-500 dark:text-gray-400"}`}
          >
            <Icon className="w-6 h-6" />
            <span className="text-[11px] font-medium">{name}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
