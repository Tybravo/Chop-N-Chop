"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { isCurrent, NavItem } from "@/components/rider/navigation/nav-items";

interface PortalSidebarProps {
  label: string;
  items: NavItem[];
  onLogout: () => void;
}

export function PortalSidebar({ label, items, onLogout }: PortalSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-64 h-full bg-[#26292C] text-white shrink-0 font-sans">
      <nav aria-label={label} className="flex-1 overflow-y-auto py-6">
        <ul className="space-y-1">
          {items.map(({ name, href, icon: Icon }) => {
            const isActive = isCurrent(pathname, href);
            return (
              <li key={name}>
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center px-6 py-3 transition-colors ${isActive ? "bg-[#FC6B31] text-white rounded-r-3xl mr-4" : "text-gray-300 hover:bg-[#34393d]"}`}
                >
                  <Icon className="w-5 h-5 shrink-0 mr-4" />
                  <span className="font-medium">{name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <button onClick={onLogout} className="flex items-center px-6 py-4 text-gray-300 hover:bg-[#34393d] border-t border-gray-700/50 transition-colors">
        <LogOut className="w-5 h-5 shrink-0 mr-4" />
        <span className="font-medium">Logout</span>
      </button>
    </aside>
  );
}
