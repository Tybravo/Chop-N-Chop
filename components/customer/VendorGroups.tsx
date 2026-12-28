import { ChefHat } from "lucide-react";
import { groupByVendor } from "@/lib/group-by-vendor";

interface VendorGroupsProps<T> {
  items: T[];
  vendorOf: (item: T) => string | null | undefined;
  children: (item: T) => React.ReactNode;
  /** Shown next to the vendor's name. */
  noteOf?: (items: T[]) => React.ReactNode;
}

/** Meals under the name of the vendor who cooks them. `children` renders one meal as a list item. */
export function VendorGroups<T>({ items, vendorOf, children, noteOf }: VendorGroupsProps<T>) {
  return (
    <div className="space-y-5">
      {groupByVendor(items, vendorOf).map((group) => (
        <section key={group.vendor}>
          <h3 className="mb-2 flex items-center gap-2 text-[14px] font-bold text-gray-900 dark:text-white">
            <ChefHat className="h-4 w-4 shrink-0 text-[#FC6B31]" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">{group.vendor}</span>
            {noteOf?.(group.items)}
          </h3>
          <ul className="space-y-3">{group.items.map(children)}</ul>
        </section>
      ))}
    </div>
  );
}
