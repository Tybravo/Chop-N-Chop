"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { addDays, addHours, daysBetween, mealName, shortMoment } from "@/lib/drop-times";
import { formatTime, lagosToday } from "@/lib/lagos-time";
import { ConfigureDropWindowRequest, DROP_WINDOW_TYPES, DropWindowType, NewDeliveryTime } from "@/types/admin";
import { arrivalOf, HOURS_TO_COOK, problemOf, usualTimes } from "./drop-window-labels";

const FIELD = "mt-1.5 block w-full p-3 bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#FC6B31] dark:text-white dark:[color-scheme:dark]";
const LABEL = "block text-sm font-medium text-gray-700 dark:text-gray-300";
const HINT = "text-xs text-gray-500 dark:text-gray-400";

const chip = (isChosen: boolean) => `min-h-[44px] px-4 rounded-full border text-sm font-medium transition-colors ${isChosen
  ? "bg-[#FC6B31] text-white border-[#FC6B31]"
  : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-700 hover:border-[#FC6B31]"}`;

/** A drop for tomorrow with the usual times. */
export const newDrop = (): ConfigureDropWindowRequest => {
  const deliveryDate = lagosToday(1);
  return { meals: [], deliveryDate, ...usualTimes(deliveryDate), deliveryTimes: [] };
};

interface DropFormProps {
  initial: ConfigureDropWindowRequest;
  isNew?: boolean;
  /** Errors are shown in the form. */
  onSave: (drop: ConfigureDropWindowRequest) => Promise<void>;
  onSaved: () => void;
}

/** The steps of a drop in the order they happen. */
export function DropForm({ initial, isNew = false, onSave, onSaved }: DropFormProps) {
  const [drop, setDrop] = useState(initial);
  const { busy, error, setError, run } = useAction();
  const change = (part: Partial<ConfigureDropWindowRequest>) => {
    setError("");
    setDrop((current) => ({ ...current, ...part }));
  };

  /** A new drop gets the usual times of that day. An existing one keeps its own, as many days ahead as before. */
  const changeDate = (deliveryDate: string) => {
    if (!deliveryDate || !drop.deliveryDate) return change({ deliveryDate });
    if (isNew) return change({ deliveryDate, ...usualTimes(deliveryDate) });
    const move = (moment: string) => moment && `${addDays(moment.slice(0, 10), daysBetween(drop.deliveryDate, deliveryDate))}${moment.slice(10)}`;
    change({ deliveryDate, ordersOpenAt: move(drop.ordersOpenAt), ordersCloseAt: move(drop.ordersCloseAt) });
  };

  const toggleMeal = (meal: DropWindowType) =>
    change({ meals: drop.meals.includes(meal) ? drop.meals.filter((other) => other !== meal) : [...drop.meals, meal] });

  const times = drop.deliveryTimes ?? [];
  const changeTime = (index: number, part: Partial<NewDeliveryTime>) =>
    change({ deliveryTimes: times.map((time, other) => (other === index ? { ...time, ...part } : time)) });
  const addTime = () => {
    const start = times.at(-1)?.endTime || (drop.ordersCloseAt ? addHours(arrivalOf(drop), 1).slice(11) : "12:00");
    change({ deliveryTimes: [...times, { startTime: start, endTime: addHours(`${drop.deliveryDate || lagosToday()}T${start}`, 2).slice(11), maxOrders: 0 }] });
  };

  const problem = problemOf(drop, isNew);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (problem) return setError(problem);
    if (await run("save", () => onSave({ ...drop, vendorsArriveBy: drop.vendorsArriveBy || undefined }))) onSaved();
  };

  const days = [{ label: "Today", date: lagosToday() }, { label: "Tomorrow", date: lagosToday(1) }];

  return (
    <form onSubmit={save} noValidate className="space-y-6">
      <fieldset>
        <legend className={LABEL}>Meals</legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {DROP_WINDOW_TYPES.map((meal) => (
            <button key={meal} type="button" aria-pressed={drop.meals.includes(meal)} onClick={() => toggleMeal(meal)} className={chip(drop.meals.includes(meal))}>
              {mealName(meal)}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label className={LABEL}>Delivery day
          <input type="date" value={drop.deliveryDate} min={isNew ? lagosToday() : undefined} onChange={(e) => changeDate(e.target.value)} className={FIELD} />
        </label>
        {isNew && (
          <div className="mt-2 flex gap-2">
            {days.map(({ label, date }) => (
              <button key={label} type="button" aria-pressed={drop.deliveryDate === date} onClick={() => changeDate(date)} className={chip(drop.deliveryDate === date)}>{label}</button>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={LABEL}>Orders open
          <input type="datetime-local" value={drop.ordersOpenAt.slice(0, 16)} onChange={(e) => change({ ordersOpenAt: e.target.value })} className={FIELD} />
        </label>
        <label className={LABEL}>Orders close
          <input type="datetime-local" value={drop.ordersCloseAt.slice(0, 16)} onChange={(e) => change({ ordersCloseAt: e.target.value })} className={FIELD} />
        </label>
      </div>

      <div>
        <label className={LABEL}>Vendors at the hub by, on the delivery day
          <input type="time" value={drop.vendorsArriveBy ?? ""} onChange={(e) => change({ vendorsArriveBy: e.target.value })} className={FIELD} />
        </label>
        <p className={`${HINT} mt-1.5`}>At least {HOURS_TO_COOK} hours after orders close. If orders close on the delivery day, you can leave this empty for exactly {HOURS_TO_COOK} hours.</p>
      </div>

      {isNew && (
        <fieldset className="space-y-3">
          <legend className={LABEL}>Delivery times</legend>
          <p className={HINT}>Customers choose one at checkout. Without any they can order, but not choose a time. You can also add them later.</p>
          {times.map((time, index) => (
            <div key={index} className="flex items-end gap-2">
              <div className={`grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3 ${HINT}`}>
                <label>From<input type="time" value={time.startTime} onChange={(e) => changeTime(index, { startTime: e.target.value })} className={FIELD} /></label>
                <label>Until<input type="time" value={time.endTime} onChange={(e) => changeTime(index, { endTime: e.target.value })} className={FIELD} /></label>
                <label className="col-span-2 sm:col-span-1">Most orders per meal<input type="number" min={1} value={time.maxOrders || ""} placeholder="e.g. 50" onChange={(e) => changeTime(index, { maxOrders: Number(e.target.value) })} className={FIELD} /></label>
              </div>
              <button type="button" aria-label={`Remove delivery time ${index + 1}`} onClick={() => change({ deliveryTimes: times.filter((_, other) => other !== index) })} className="p-3 mb-0.5 text-gray-500 hover:text-red-600">
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
          <button type="button" onClick={addTime} className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#c9480f] dark:text-orange-400 hover:underline">
            <Plus className="w-4 h-4" /> Add a delivery time
          </button>
        </fieldset>
      )}

      {!problem && <Summary drop={drop} />}
      <Notice text={error} onClose={() => setError("")} />
      <PrimaryButton type="submit" isBusy={!!busy} className="w-full">{isNew ? "Create drop" : "Save changes"}</PrimaryButton>
    </form>
  );
}

/** What will happen, so a wrong day stands out before the drop is saved. */
function Summary({ drop }: { drop: ConfigureDropWindowRequest }) {
  const times = [...(drop.deliveryTimes ?? [])].sort((a, b) => a.startTime.localeCompare(b.startTime));
  const steps = [
    ["Customers order", `${shortMoment(drop.ordersOpenAt)} until ${shortMoment(drop.ordersCloseAt)}`],
    ["Vendors at the hub", shortMoment(arrivalOf(drop))],
    ["Riders deliver", times.length > 0 ? times.map((time) => `${shortMoment(`${drop.deliveryDate}T${time.startTime}`)} - ${formatTime(time.endTime)}`).join("; ") : "After that"],
  ];
  return (
    <dl className="rounded-lg bg-orange-50 dark:bg-orange-900/20 p-4 space-y-1.5 text-sm text-gray-900 dark:text-white">
      {steps.map(([label, text]) => (
        <div key={label} className="sm:flex sm:gap-3">
          <dt className="sm:w-40 shrink-0 text-gray-600 dark:text-gray-300">{label}</dt>
          <dd className="font-medium">{text}</dd>
        </div>
      ))}
    </dl>
  );
}
