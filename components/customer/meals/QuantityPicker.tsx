import { Minus, Plus } from "lucide-react";

const BUTTON = "flex h-11 w-11 items-center justify-center rounded-full text-[#FC6B31] disabled:text-gray-300 dark:disabled:text-zinc-600";

interface QuantityPickerProps {
  name: string;
  quantity: number;
  least?: number;
  most: number;
  onChange: (quantity: number) => void;
}

export function QuantityPicker({ name, quantity, least = 1, most, onChange }: QuantityPickerProps) {
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className="flex shrink-0 items-center rounded-full bg-gray-100 px-1 dark:bg-zinc-800">
      <button type="button" aria-label="One less" disabled={quantity <= least} onClick={() => onChange(quantity - 1)} className={BUTTON}>
        <Minus className="h-4 w-4" strokeWidth={2.5} />
      </button>
      <span aria-live="polite" className="min-w-6 text-center text-[15px] font-bold tabular-nums text-gray-900 dark:text-white">{quantity}</span>
      <button type="button" aria-label="One more" disabled={quantity >= most} onClick={() => onChange(quantity + 1)} className={BUTTON}>
        <Plus className="h-4 w-4" strokeWidth={2.5} />
      </button>
    </div>
  );
}
