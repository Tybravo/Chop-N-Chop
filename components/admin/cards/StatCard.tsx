interface StatCardProps {
  title: string;
  value: React.ReactNode;
  /** A line below, such as how it was yesterday. */
  note?: string;
  emoji: string;
}

export function StatCard({ title, value, note, emoji }: StatCardProps) {
  return (
    <div className="admin-card p-6 shadow-sm relative overflow-hidden">
      <h2 className="text-gray-600 dark:text-gray-300 font-medium mb-2">{title}</h2>
      <p className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{value}</p>
      <p className="text-sm text-gray-600 dark:text-gray-300 min-h-5">{note}</p>
      <div aria-hidden="true" className="absolute -bottom-4 -right-4 w-28 h-28 opacity-20 dark:opacity-10 flex items-center justify-center text-6xl grayscale">{emoji}</div>
    </div>
  );
}
