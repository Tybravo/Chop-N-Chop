import { Bike, Home, Package, UserCircle, Wallet } from "lucide-react";

export const NAV_ITEMS = [
  { name: "Home", href: "/rider/home", icon: Home },
  { name: "Batches", href: "/rider/batches", icon: Package },
  { name: "Deliveries", href: "/rider/deliveries", icon: Bike },
  { name: "Earnings", href: "/rider/earnings", icon: Wallet },
  { name: "Profile", href: "/rider/profile", icon: UserCircle },
];

export const isCurrent = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);
