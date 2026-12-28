"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useMemo, useState } from "react";
import { CheckCircle2, Clock3 } from "lucide-react";
import { Modal } from "@/components/Modal";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { shortDay, shortMoment } from "@/lib/drop-times";
import { dropWindowService } from "@/services/admin/dropWindow.service";
import { lagosToday } from "@/lib/lagos-time";
import { DropWindowResponse } from "@/types/admin";
import { DeliveryTimes } from "./DeliveryTimes";
import { windowLabel, windowStatus } from "./drop-window-labels";
import { EditDropWindowModal } from "./EditDropWindowModal";
import { WindowActions, type WindowAction } from "./WindowActions";

/** "from Mon 7 Dec, 9:00 AM until Mon 7 Dec, 5:00 PM" */
const orderPeriod = ({ ordersOpenAt, ordersCloseAt }: DropWindowResponse) => `from ${shortMoment(ordersOpenAt)} until ${shortMoment(ordersCloseAt)}`;

/** What the buttons call it. */
const STATUS_LABELS: Record<string, string> = { OPEN: "ACTIVE", SUSPENDED: "DEACTIVATED" };

/** The next drops first, then the past ones from new to old. */
function sortWindows(windows: DropWindowResponse[]): DropWindowResponse[] {
  const today = lagosToday();
  const isPast = ({ deliveryDate }: DropWindowResponse) => deliveryDate < today;
  return [...windows].sort((a, b) => {
    if (isPast(a) !== isPast(b)) return isPast(a) ? 1 : -1;
    const order = `${a.deliveryDate}${a.ordersCloseAt}`.localeCompare(`${b.deliveryDate}${b.ordersCloseAt}`);
    return isPast(a) ? -order : order;
  });
}

interface UpdateDropWindowTabProps {
  /** Shown when the admin comes from another tab, such as after creating a drop. */
  message?: string;
  onCreate: () => void;
}

export default function UpdateDropWindowTab({ message = "", onCreate }: UpdateDropWindowTabProps) {
  const { data, error, isLoading, reload } = useLoad(dropWindowService.getDropWindows, LIVE_MS);
  const windows = useMemo(() => sortWindows(data ?? []), [data]);
  const { busy, error: actionError, setError: setActionError, run } = useAction();
  const [done, setDone] = useState(message);
  const [open, setOpen] = useState<{ id: string; action: WindowAction } | null>(null);
  const openWindow = windows.find((w) => w.id === open?.id);

  /** `busy` is "<action>:<window id>", so only the tapped button shows that it's working. */
  const change = async (action: WindowAction, windowId: string, message: string, request: () => Promise<void>) => {
    setDone("");
    const isDone = await run(`${action}:${windowId}`, request);
    setOpen(null);
    if (isDone) setDone(message);
    await reload();
  };

  const handleAction = (w: DropWindowResponse, action: WindowAction) => {
    if (action === "deactivate") return change(action, w.id, "Deactivated. Customers can't order from it now. Paid orders are still delivered.", () => dropWindowService.deactivateWindow(w.id));
    if (action === "activate") return change(action, w.id, "Activated. Customers can order from it now.", () => dropWindowService.activateWindow(w.id));
    setActionError("");
    setOpen({ id: w.id, action });
  };

  const actionsOf = (w: DropWindowResponse) => (
    <WindowActions
      isOpen={windowStatus(w) === "OPEN"}
      busy={busy.endsWith(`:${w.id}`) ? busy.split(":")[0] : undefined}
      disabled={!!busy}
      onAction={(action) => handleAction(w, action)}
    />
  );

  const statusBadge = (status?: string) => {
    const s = (status || "N/A").toUpperCase();
    const palette =
      s === "OPEN" || s === "SCHEDULED"
        ? "bg-green-50 text-green-600 border-green-100 dark:bg-green-900/20 dark:border-green-800/30 dark:text-green-400"
        : s === "CLOSED" || s === "COMPLETED" || s === "SOLD_OUT"
          ? "bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400"
          : "bg-orange-50 text-[#FC6B31] border-orange-100 dark:bg-orange-900/20 dark:border-orange-800/30";
    return (
      <span
        className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-semibold border ${palette}`}
      >
        {STATUS_LABELS[s] ?? s}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="animate-pulse bg-white dark:bg-[#26292C] rounded-xl p-4 h-24" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Notice text={error} />
      <Notice text={actionError} onClose={() => setActionError("")} />
      <Notice text={done} tone="success" onClose={() => setDone("")} />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#26292C] rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-50 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
            <Clock3 className="w-5 h-5 text-[#FC6B31]" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{windows.length}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">All drops</p>
          </div>
        </div>
        <div className="bg-white dark:bg-[#26292C] rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {windows.filter((w) => windowStatus(w) === "OPEN").length}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Active drops</p>
          </div>
        </div>
      </div>

      {!data ? null : windows.length === 0 ? (
        <div className="bg-white dark:bg-[#26292C] rounded-xl border border-gray-100 dark:border-gray-800 p-12 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-orange-50 dark:bg-orange-900/20 rounded-full flex items-center justify-center mb-4">
            <Clock3 className="w-8 h-8 text-[#FC6B31]" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No drops yet</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-sm">
            Create the first one. Vendors can then add their meals to it.
          </p>
          <PrimaryButton className="mt-5" onClick={onCreate}>Create a drop</PrimaryButton>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block bg-white dark:bg-[#26292C] rounded-xl shadow-sm border border-[#FC6B31]/30 dark:border-[#FC6B31]/30 overflow-hidden transition-all duration-300 hover:border-[#FC6B31] hover:shadow-xl hover:-translate-y-1">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="text-gray-500 dark:text-gray-300 bg-gray-50 dark:bg-black/50 border-b border-gray-100 dark:border-gray-800">
                  <tr>
                    <th className="px-4 py-4 font-medium w-14">#</th>
                    <th className="px-4 py-4 font-medium">Meals</th>
                    <th className="px-4 py-4 font-medium">Delivery day</th>
                    <th className="px-4 py-4 font-medium">Orders</th>
                    <th className="px-4 py-4 font-medium text-center">Status</th>
                    <th className="px-4 py-4 font-medium text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {windows.map((w, idx) => (
                    <tr key={w.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-4 py-4 text-gray-400">{idx + 1}</td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center border border-gray-100 dark:border-gray-800">
                            <Clock3 className="w-5 h-5 text-[#FC6B31]" />
                          </div>
                          <span className="font-semibold text-gray-900 dark:text-white whitespace-normal">
                            {windowLabel(w)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-gray-700 dark:text-gray-300">{shortDay(w.deliveryDate)}</td>
                      <td className="px-4 py-4 text-gray-700 dark:text-gray-300">
                        <span className="block">Open {shortMoment(w.ordersOpenAt)}</span>
                        <span className="block">Close {shortMoment(w.ordersCloseAt)}</span>
                      </td>
                      <td className="px-4 py-4 text-center">{statusBadge(windowStatus(w))}</td>
                      <td className="px-4 py-4 text-right">
                        {actionsOf(w)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards View */}
          <div className="md:hidden space-y-4">
            {windows.map((w, idx) => (
              <div
                key={w.id}
                className="bg-white dark:bg-[#26292C] rounded-xl shadow-sm border border-[#FC6B31]/30 dark:border-[#FC6B31]/30 p-4 transition-all duration-300 hover:border-[#FC6B31] hover:shadow-xl hover:-translate-y-1"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-lg bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center border border-gray-100 dark:border-gray-800 shrink-0">
                    <Clock3 className="w-6 h-6 text-[#FC6B31]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900 dark:text-white truncate">
                      <span className="text-gray-400 text-sm mr-1">#{idx + 1}</span>
                      {windowLabel(w)}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{shortDay(w.deliveryDate)}</p>
                  </div>
                  {statusBadge(windowStatus(w))}
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Orders {orderPeriod(w)}
                </p>

                <div className="mt-3">{actionsOf(w)}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {openWindow && open?.action === "view" && (
        <Modal isOpen onClose={() => setOpen(null)} title={windowLabel(openWindow)}>
          <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
            For {shortDay(openWindow.deliveryDate)}. Orders {orderPeriod(openWindow)}.
          </p>
          <div className="space-y-6">{openWindow.dropMenus.map((menu) => <DeliveryTimes key={menu.id} menu={menu} />)}</div>
        </Modal>
      )}
      {openWindow && open?.action === "edit" && (
        <EditDropWindowModal
          window={openWindow}
          onClose={() => setOpen(null)}
          onSaved={() => {
            setOpen(null);
            setDone(windowStatus(openWindow) === "OPEN" ? "Drop saved." : "Drop saved. Activate it to take orders.");
            void reload();
          }}
        />
      )}
      {openWindow && open?.action === "delete" && (
        <Modal isOpen onClose={() => setOpen(null)} title="Delete this drop?">
          <p className="mb-5 text-sm text-gray-600 dark:text-gray-300">
            {windowLabel(openWindow)} on {shortDay(openWindow.deliveryDate)}, with its meals and delivery times. You can&apos;t undo this.
          </p>
          <div className="flex gap-3">
            <PrimaryButton variant="outline" className="flex-1" onClick={() => setOpen(null)}>Keep it</PrimaryButton>
            <PrimaryButton className="flex-1" isBusy={!!busy} onClick={() => change("delete", openWindow.id, "Drop deleted.", () => dropWindowService.deleteWindow(openWindow.id))}>Delete</PrimaryButton>
          </div>
        </Modal>
      )}
    </div>
  );
}
