import { Tone } from "@/lib/rider-labels";

const TONES: Record<Tone, string> = {
  green: "bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300",
  yellow: "bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-300",
  red: "bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300",
  blue: "bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300",
  gray: "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300",
};

export function StatusChip({ label, tone }: { label: string; tone: Tone }) {
  return <span className={`inline-flex items-center px-3 py-1 border rounded-full text-xs font-medium whitespace-nowrap ${TONES[tone]}`}>{label}</span>;
}
