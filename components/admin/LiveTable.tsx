"use client";

import { useCallback, useState } from "react";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useLoad } from "@/hooks/useLoad";
import { LIVE_MS } from "@/hooks/useRefresh";
import type { Page } from "@/types/admin";

export interface Column<T> {
  header: string;
  cell: (row: T) => React.ReactNode;
  align?: "right" | "center";
}

const ALIGN = { left: "text-left", right: "text-right", center: "text-center" };
const alignOf = <T,>({ align }: Column<T>) => ALIGN[align ?? "left"];

export function TableRows<T extends { id: string }>({ rows, columns }: { rows: T[]; columns: Column<T>[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm whitespace-nowrap">
        <thead className="text-gray-500 dark:text-gray-300 bg-gray-50/50 dark:bg-gray-800/50">
          <tr>{columns.map((column) => <th key={column.header} className={`px-6 py-4 font-normal ${alignOf(column)}`}>{column.header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-gray-50 dark:divide-gray-800 text-gray-700 dark:text-white font-medium">
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
              {columns.map((column) => <td key={column.header} className={`px-6 py-4 ${alignOf(column)}`}>{column.cell(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface LiveTableProps<T> {
  title: string;
  icon: React.ElementType;
  /** What the rows are, such as "orders". */
  noun: string;
  /** Has to be stable. */
  load: (page: number) => Promise<Page<T>>;
  columns: Column<T>[];
}

/** An admin page with one list that keeps itself up to date. */
export function LiveTable<T extends { id: string }>({ title, icon: Icon, noun, load, columns }: LiveTableProps<T>) {
  const [page, setPage] = useState(0);
  const loadPage = useCallback(() => load(page), [load, page]);
  const { data, error, reload } = useLoad(loadPage, LIVE_MS);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{title}</h1>
        {data && (
          <span className="flex items-center gap-2 px-3 py-1 bg-orange-50 text-[#c9480f] rounded-full text-sm font-medium border border-orange-100">
            <Icon className="w-4 h-4" aria-hidden="true" /> {data.totalElements.toLocaleString()} {data.totalElements === 1 ? noun.replace(/s$/, "") : noun}
          </span>
        )}
      </div>
      {!data ? <LoadState error={error} onRetry={reload} /> : (
        <>
          <Notice text={error && "Couldn't get the latest changes. We'll keep trying."} />
          <div className="admin-card shadow-sm overflow-hidden">
            {data.content.length === 0
              ? <p className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">No {noun} yet.</p>
              : <TableRows rows={data.content} columns={columns} />}
          </div>
          {data.totalPages > 1 && (
            <div className="flex items-center justify-between gap-4 text-sm text-gray-600 dark:text-gray-300">
              <PrimaryButton variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Newer</PrimaryButton>
              <span>Page {page + 1} of {data.totalPages}</span>
              <PrimaryButton variant="outline" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>Older</PrimaryButton>
            </div>
          )}
        </>
      )}
    </div>
  );
}
