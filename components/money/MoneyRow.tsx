import { naira } from "@/lib/order-labels";

interface MoneyRowProps {
  amount: number;
  title: string;
  lines: (string | null | false)[];
  /** Left of the row, for example a checkbox. */
  leading?: React.ReactNode;
  /** Chips and buttons. */
  children?: React.ReactNode;
}

export function MoneyRow({ amount, title, lines, leading, children }: MoneyRowProps) {
  return (
    <li className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="flex items-start gap-3 flex-1 min-w-0">
        {leading}
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 dark:text-white">{naira(amount)} <span className="font-normal text-gray-500 dark:text-gray-400">·</span> {title}</p>
          {lines.filter(Boolean).map((line) => <p key={String(line)} className="text-sm text-gray-500 dark:text-gray-400 break-words">{line}</p>)}
        </div>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2 shrink-0">{children}</div>}
    </li>
  );
}

// Without the hover animation of admin-card, which moves checkboxes and buttons away from the pointer
const CARD = "bg-white dark:bg-gray-900 rounded-2xl border border-[#FC6B31]/30";

export function MoneySection({ title, text, count, action, children }: { title: string; text: string; count: number; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{title} ({count})</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{text}</p>
        </div>
        {count > 0 && action}
      </div>
      {count > 0
        ? <ul className={`${CARD} divide-y divide-gray-100 dark:divide-gray-800`}>{children}</ul>
        : <p className={`${CARD} p-5 text-sm text-gray-500 dark:text-gray-400`}>Nothing is waiting here.</p>}
    </section>
  );
}
