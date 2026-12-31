interface CodeBoxesProps {
  label: string;
  length: number;
  value: string;
  onChange: (value: string) => void;
  /** Called as soon as the last digit is typed. */
  onComplete?: (value: string) => void;
  isHidden?: boolean;
  autoComplete?: string;
  autoFocus?: boolean;
}

/** One box per digit, over a single field so that pasting and emailed codes work. */
export function CodeBoxes({ label, length, value, onChange, onComplete, isHidden, autoComplete = "off", autoFocus = true }: CodeBoxesProps) {
  return (
    <div className="relative">
      <div className="flex gap-2 sm:gap-2.5 justify-center items-center" aria-hidden="true">
        {Array.from({ length }, (_, i) => {
          const look = i === value.length
            ? "bg-white border-[#FC6B31] shadow-[0_0_0_4px_rgba(252,107,49,0.1)]"
            : i < value.length ? "bg-white border-gray-900 shadow-sm" : "bg-gray-50/50 border-gray-200";
          return (
            <div key={i} className={`flex-1 max-w-14 h-14 rounded-[16px] border-2 flex items-center justify-center text-2xl font-black text-gray-900 transition-all duration-200 ${look}`}>
              {isHidden && value[i] ? "•" : value[i]}
            </div>
          );
        })}
      </div>
      <input
        type="text"
        inputMode="numeric"
        aria-label={label}
        autoComplete={autoComplete}
        maxLength={length}
        required
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, length);
          onChange(digits);
          if (digits.length === length) onComplete?.(digits);
        }}
        className="absolute inset-0 w-full h-full opacity-0 cursor-text"
      />
    </div>
  );
}
