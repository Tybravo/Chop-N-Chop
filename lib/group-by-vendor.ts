import { vendorLabel } from "@/services/customer/menu.service";

/** Keeps the order in which vendors first appear. */
export function groupByVendor<T>(items: T[], vendorOf: (item: T) => string | null | undefined): { vendor: string; items: T[] }[] {
  const groups = new Map<string, T[]>();
  items.forEach((item) => {
    const vendor = vendorLabel(vendorOf(item));
    groups.set(vendor, [...(groups.get(vendor) ?? []), item]);
  });
  return [...groups].map(([vendor, group]) => ({ vendor, items: group }));
}
