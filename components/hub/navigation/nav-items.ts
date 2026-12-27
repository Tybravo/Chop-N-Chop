import { Banknote, Bike, ClipboardCheck, Package } from "lucide-react";
import { NavItem } from "@/components/rider/navigation/nav-items";

/** In the order of the work. */
export const HUB_NAV_ITEMS: NavItem[] = [
  { name: "Receive meals", href: "/hub/receive", icon: ClipboardCheck },
  { name: "Pack orders", href: "/hub/pack", icon: Package },
  { name: "Batches", href: "/hub/batches", icon: Bike },
  { name: "Refunds", href: "/hub/refunds", icon: Banknote },
];
