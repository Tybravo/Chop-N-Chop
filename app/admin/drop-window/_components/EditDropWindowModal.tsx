"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { dropWindowService } from "@/services/admin/dropWindow.service";
import { DROP_WINDOW_TYPES, DropWindowResponse } from "@/types/admin";
import { addDays, ARRIVAL_HINT, daysBetween, WINDOW_LABELS } from "./drop-window-labels";

const FIELD = "w-full p-3 bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FC6B31] dark:text-white dark:[color-scheme:dark]";
const LABEL = "block text-sm font-medium text-gray-700 dark:text-gray-300";

interface EditDropWindowModalProps {
  window: DropWindowResponse;
  onClose: () => void;
  onSaved: () => void;
}

/** When vendors have to be at the hub, or "" if that's simply two hours after ordering closes. */
function chosenArrival({ activeDate, ordersUntil, endTime, dropMenus }: DropWindowResponse): string {
  const deadline = dropMenus[0]?.vendorDropoffDeadline;
  if (!deadline?.startsWith(activeDate)) return "";
  const hoursAfterClosing = (Date.parse(deadline) - Date.parse(`${ordersUntil ?? activeDate}T${endTime}`)) / 3_600_000;
  return hoursAfterClosing === 2 ? "" : deadline.slice(11, 16);
}

export function EditDropWindowModal({ window: dropWindow, onClose, onSaved }: EditDropWindowModalProps) {
  const [date, setDate] = useState(dropWindow.activeDate);
  const [ordersFrom, setOrdersFrom] = useState(dropWindow.ordersFrom ?? dropWindow.activeDate);
  const [ordersUntil, setOrdersUntil] = useState(dropWindow.ordersUntil ?? dropWindow.activeDate);
  const [arrival, setArrival] = useState(() => chosenArrival(dropWindow));
  const [start, setStart] = useState(dropWindow.startTime.slice(0, 5));
  const [end, setEnd] = useState(dropWindow.endTime.slice(0, 5));
  const [meals, setMeals] = useState(() => DROP_WINDOW_TYPES.filter((type) => dropWindow.dropMenus.some((menu) => menu.category === type)));
  const { busy, error, setError, run } = useAction();

  /** Ordering stays as many days ahead as before. */
  const changeDate = (next: string) => {
    if (next && date && ordersFrom) setOrdersFrom(addDays(ordersFrom, daysBetween(date, next)));
    if (next && date && ordersUntil) setOrdersUntil(addDays(ordersUntil, daysBetween(date, next)));
    setDate(next);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (meals.length === 0) return setError("Choose at least one meal window.");
    if (`${ordersUntil}T${end}` <= `${ordersFrom}T${start}`) return setError("Ordering has to close after it opens.");
    const isSaved = await run("save", () => dropWindowService.updateWindow(dropWindow.id, {
      activeDate: date, ordersFrom, ordersUntil, mealWindows: meals, startTime: `${start}:00`, endTime: `${end}:00`,
      vendorsArriveBy: arrival ? `${arrival}:00` : undefined,
    }));
    if (isSaved) onSaved();
  };

  return (
    <Modal isOpen onClose={onClose} title="Edit drop window">
      <form onSubmit={save} className="space-y-5">
        <fieldset>
          <legend className={`${LABEL} mb-2`}>Meals</legend>
          <div className="flex flex-wrap gap-2">
            {DROP_WINDOW_TYPES.map((type) => {
              const isChosen = meals.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={isChosen}
                  onClick={() => setMeals(isChosen ? meals.filter((meal) => meal !== type) : [...meals, type])}
                  className={`min-h-[44px] px-4 rounded-full border text-sm font-medium transition-colors ${isChosen ? "bg-[#FC6B31] text-white border-[#FC6B31]" : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-700"}`}
                >
                  {WINDOW_LABELS[type]}
                </button>
              );
            })}
          </div>
        </fieldset>
        <label className={LABEL}>Drop date
          <input type="date" required value={date} onChange={(e) => changeDate(e.target.value)} className={`${FIELD} mt-2`} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={LABEL}>Orders open on
            <input type="date" required max={date} value={ordersFrom} onChange={(e) => setOrdersFrom(e.target.value)} className={`${FIELD} mt-2`} />
          </label>
          <label className={LABEL}>at
            <input type="time" required value={start} onChange={(e) => setStart(e.target.value)} className={`${FIELD} mt-2`} />
          </label>
          <label className={LABEL}>Orders close on
            <input type="date" required min={ordersFrom} max={date} value={ordersUntil} onChange={(e) => setOrdersUntil(e.target.value)} className={`${FIELD} mt-2`} />
          </label>
          <label className={LABEL}>at
            <input type="time" required value={end} onChange={(e) => setEnd(e.target.value)} className={`${FIELD} mt-2`} />
          </label>
        </div>
        <label className={LABEL}>Vendors at the hub by, on the drop date
          <input type="time" required={ordersUntil < date} value={arrival} onChange={(e) => setArrival(e.target.value)} className={`${FIELD} mt-2`} />
        </label>
        <p className="text-xs text-gray-500 dark:text-gray-400">{ARRIVAL_HINT}</p>
        <Notice text={error} onClose={() => setError("")} />
        <PrimaryButton type="submit" className="w-full" isBusy={!!busy}>Save changes</PrimaryButton>
      </form>
    </Modal>
  );
}
