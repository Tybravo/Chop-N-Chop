export function EmptyMenu({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-[20px] border border-dashed border-gray-200 bg-gray-50 px-4 py-10 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
      <p className="text-[15px] font-bold text-gray-900 dark:text-white">{title}</p>
      {text && <p className="text-[13px] text-gray-500 dark:text-gray-400">{text}</p>}
      {children}
    </div>
  );
}
