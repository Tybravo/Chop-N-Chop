import { StatusChip } from "@/components/rider/common/StatusChip";
import { canOrder, orderingNote, WINDOW_STATUS, windowLabel, type DeliveryWindow } from "@/lib/delivery-windows";

interface WindowOptionsProps {
  windows: DeliveryWindow[];
  selectedId?: string;
  disabled?: boolean;
  onSelect: (window: DeliveryWindow) => void;
}

/** Delivery windows to choose from, each with the time to order by and how much room it has. */
export function WindowOptions({ windows, selectedId, disabled, onSelect }: WindowOptionsProps) {
  return (
    <ul className="space-y-2">
      {windows.map((window) => {
        const isSelected = window.id === selectedId;
        const isOpen = canOrder(window);
        const { label, tone } = WINDOW_STATUS[window.status];
        return (
          <li key={window.id}>
            <label className={`flex items-center gap-3 rounded-2xl border p-3.5 transition-colors ${
              isSelected ? "border-[#FC6B31] bg-orange-50 dark:bg-orange-500/10" : "border-gray-200 bg-white dark:border-zinc-700 dark:bg-zinc-900"
            } ${isOpen ? "cursor-pointer hover:border-[#FC6B31]" : "opacity-60"}`}>
              <input
                type="radio"
                name="delivery-window"
                checked={isSelected}
                disabled={!isOpen || disabled}
                onChange={() => onSelect(window)}
                className="h-4 w-4 shrink-0 accent-[#FC6B31]"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-bold text-gray-900 dark:text-white">{windowLabel(window)}</span>
                <span className="block text-[12px] text-gray-500 dark:text-gray-400">{orderingNote(window)}</span>
              </span>
              <StatusChip label={label} tone={tone} />
            </label>
          </li>
        );
      })}
    </ul>
  );
}
