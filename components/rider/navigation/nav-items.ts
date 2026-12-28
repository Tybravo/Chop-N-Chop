import { Bike, Home, Package, UserCircle, Wallet } from "lucide-react";

export interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
}

export const NAV_ITEMS: NavItem[] = [
  { name: "Home", href: "/rider/home", icon: Home },
  { name: "Batches", href: "/rider/batches", icon: Package },
  { name: "Deliveries", href: "/rider/deliveries", icon: Bike },
  { name: "Earnings", href: "/rider/earnings", icon: Wallet },
  { name: "Profile", href: "/rider/profile", icon: UserCircle },
];

export const isCurrent = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);
