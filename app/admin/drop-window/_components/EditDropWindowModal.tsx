"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { dropWindowService } from "@/services/admin/dropWindow.service";
import { DROP_WINDOW_TYPES, DropWindowResponse } from "@/types/admin";
import { WINDOW_LABELS } from "./drop-window-labels";

const FIELD = "w-full p-3 bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FC6B31] dark:text-white dark:[color-scheme:dark]";
const LABEL = "block text-sm font-medium text-gray-700 dark:text-gray-300";

interface EditDropWindowModalProps {
  window: DropWindowResponse;
  onClose: () => void;
  onSaved: () => void;
}

export function EditDropWindowModal({ window: dropWindow, onClose, onSaved }: EditDropWindowModalProps) {
  const [date, setDate] = useState(dropWindow.activeDate);
  const [start, setStart] = useState(dropWindow.startTime.slice(0, 5));
  const [end, setEnd] = useState(dropWindow.endTime.slice(0, 5));
  const [meals, setMeals] = useState(() => DROP_WINDOW_TYPES.filter((type) => dropWindow.dropMenus.some((menu) => menu.category === type)));
  const { busy, error, setError, run } = useAction();

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (meals.length === 0) return setError("Choose at least one meal window.");
    if (end <= start) return setError("Ordering has to end after it starts.");
    const isSaved = await run("save", () => dropWindowService.updateWindow(dropWindow.id, {
      activeDate: date, mealWindows: meals, startTime: `${start}:00`, endTime: `${end}:00`,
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
        <label className={LABEL}>Date
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={`${FIELD} mt-2`} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={LABEL}>Orders from
            <input type="time" required value={start} onChange={(e) => setStart(e.target.value)} className={`${FIELD} mt-2`} />
          </label>
          <label className={LABEL}>Orders until
            <input type="time" required value={end} onChange={(e) => setEnd(e.target.value)} className={`${FIELD} mt-2`} />
          </label>
        </div>
        <Notice text={error} onClose={() => setError("")} />
        <PrimaryButton type="submit" className="w-full" isBusy={!!busy}>Save changes</PrimaryButton>
      </form>
    </Modal>
  );
}
