import { Loader2 } from "lucide-react";

interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isBusy?: boolean;
  variant?: "primary" | "outline";
}

export function PrimaryButton({ isBusy, variant = "primary", disabled, className = "", children, ...button }: PrimaryButtonProps) {
  const look = variant === "primary"
    ? "text-white bg-[#FC6B31] hover:bg-[#e35014] border-transparent"
    : "text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 hover:border-[#FC6B31]";
  return (
    <button
      type="button"
      disabled={disabled || isBusy}
      className={`flex items-center justify-center gap-2 py-3 px-4 border rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FC6B31] transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${look} ${className}`}
      {...button}
    >
      {isBusy ? <Loader2 className="w-5 h-5 animate-spin" aria-label="Please wait" /> : children}
    </button>
  );
}
