export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
      {children}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, children }: { icon: React.ElementType; title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="admin-card p-8 text-center space-y-3">
      <Icon className="w-10 h-10 mx-auto text-gray-400" />
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto">{text}</p>
      {children}
    </div>
  );
}
