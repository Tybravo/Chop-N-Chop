"use client";

import { useId, useState } from "react";
import { Navigation, Phone } from "lucide-react";
import { SelectField } from "@/components/rider/common/FormField";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { directionsTo, FAILURE_REASONS, STOP_STATUS, stopDestination } from "@/lib/rider-labels";
import { deliveryService } from "@/services/rider/delivery.service";
import { DeliveryStop, FailureReason, RiderBatch } from "@/types/rider";

interface StopCardProps {
  stop: DeliveryStop;
  batch: RiderBatch;
  isOpen: boolean;
  onOpen: () => void;
  busy: string;
  act: (name: string, action: () => Promise<void>) => Promise<boolean>;
}

const NOTES_LIMIT = 180;
const CODE_LENGTH = 6;
const TEXTAREA = "block w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-[#FC6B31] focus:border-[#FC6B31] bg-white dark:bg-gray-800 text-gray-900 dark:text-white";
const LINK = "flex items-center justify-center gap-2 py-3 px-4 border border-gray-300 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:border-[#FC6B31] transition-colors";

export function StopCard({ stop, batch, isOpen, onOpen, busy, act }: StopCardProps) {
  const isFinished = !!stop.finishedAt;
  return (
    <li className={`admin-card p-6 space-y-5 ${isFinished ? "opacity-70" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-3">
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#FC6B31] text-white text-sm font-bold shrink-0">{stop.sequence}</span>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">{stop.address}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Order {stop.reference}{stop.packages ? `, ${stop.packages} ${stop.packages === 1 ? "package" : "packages"}` : ""}
            </p>
          </div>
        </div>
        <StatusChip {...STOP_STATUS[stop.status]} />
      </div>
      {isFinished
        ? stop.failureReason && <p className="text-sm text-gray-600 dark:text-gray-300">{FAILURE_REASONS[stop.failureReason]}{stop.failureNotes ? `: ${stop.failureNotes}` : ""}</p>
        : isOpen
          ? <StopActions stop={stop} batch={batch} busy={busy} act={act} />
          : <PrimaryButton variant="outline" className="w-full" onClick={onOpen}>Open this stop</PrimaryButton>}
    </li>
  );
}

function StopActions({ stop, batch, busy, act }: Pick<StopCardProps, "stop" | "batch" | "busy" | "act">) {
  const codeId = useId();
  const [code, setCode] = useState("");
  const [isReporting, setIsReporting] = useState(false);
  const hasArrived = stop.status === "ARRIVED";

  const confirm = (e: React.FormEvent) => {
    e.preventDefault();
    void act("deliver", () => deliveryService.confirmDelivery(stop.orderId, code));
  };

  return (
    <div className="space-y-4">
      {stop.customerName && <p className="text-sm text-gray-700 dark:text-gray-300">Customer: <span className="font-medium">{stop.customerName}</span></p>}
      <div className="grid grid-cols-2 gap-3">
        <a href={directionsTo(stopDestination(stop, batch))} target="_blank" rel="noopener noreferrer" className={LINK}><Navigation className="w-4 h-4" /> Directions</a>
        {stop.phone && <a href={`tel:${stop.phone}`} className={LINK}><Phone className="w-4 h-4" /> Call</a>}
      </div>

      {isReporting ? (
        <FailureForm stop={stop} busy={busy} act={act} onCancel={() => setIsReporting(false)} />
      ) : (
        <>
          {hasArrived ? (
            <form onSubmit={confirm} className="space-y-3">
              <label htmlFor={codeId} className="block text-sm font-medium text-gray-700 dark:text-gray-300">Ask the customer for their delivery code</label>
              <input
                id={codeId}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LENGTH))}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="A1B2C3"
                className={`${TEXTAREA} text-center text-xl font-bold tracking-[0.4em]`}
              />
              <PrimaryButton type="submit" className="w-full" disabled={code.length !== CODE_LENGTH} isBusy={busy === "deliver"}>Confirm delivery</PrimaryButton>
            </form>
          ) : (
            <PrimaryButton className="w-full" isBusy={busy === "arrive"} onClick={() => act("arrive", () => deliveryService.arriveAtCustomer(stop.orderId))}>I&apos;ve arrived</PrimaryButton>
          )}
          <button type="button" onClick={() => setIsReporting(true)} className="w-full py-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-red-600 transition-colors">
            I can&apos;t deliver this order
          </button>
        </>
      )}
    </div>
  );
}

function FailureForm({ stop, busy, act, onCancel }: Pick<StopCardProps, "stop" | "busy" | "act"> & { onCancel: () => void }) {
  const notesId = useId();
  const [reason, setReason] = useState<FailureReason | "">("");
  const [notes, setNotes] = useState("");
  const [returnedToHub, setReturnedToHub] = useState(true);
  const needsNotes = reason === "OTHER";
  const hasPackage = reason !== "MISSING_PACKAGE";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reason) void act("fail", () => deliveryService.reportFailure(stop.orderId, { reason, notes: notes.trim(), returnedToHub: hasPackage && returnedToHub }));
  };

  return (
    <form onSubmit={submit} className="space-y-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50">
      <SelectField label="What went wrong?" value={reason} onChange={(value) => setReason(value as FailureReason)} required>
        <option value="">Choose a reason...</option>
        {(Object.keys(FAILURE_REASONS) as FailureReason[])
          // Nobody can be found missing from a door that wasn't reached
          .filter((key) => key !== "CUSTOMER_UNAVAILABLE" || stop.status === "ARRIVED")
          .map((key) => <option key={key} value={key}>{FAILURE_REASONS[key]}</option>)}
      </SelectField>
      {stop.status !== "ARRIVED" && <p className="text-xs text-gray-500 dark:text-gray-400">Customer not there? Tap &quot;I&apos;ve arrived&quot; first, then report it.</p>}
      <div>
        <label htmlFor={notesId} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Notes{needsNotes ? "" : " (optional)"}</label>
        <textarea id={notesId} rows={2} maxLength={NOTES_LIMIT} value={notes} onChange={(e) => setNotes(e.target.value)} required={needsNotes} className={TEXTAREA} />
      </div>
      {hasPackage && (
        <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
          <input type="checkbox" checked={returnedToHub} onChange={(e) => setReturnedToHub(e.target.checked)} className="h-4 w-4 accent-[#FC6B31]" />
          I&apos;m taking the package back to the hub
        </label>
      )}
      <p className="text-xs text-gray-500 dark:text-gray-400">This ends the stop. You can&apos;t change it afterwards.</p>
      <div className="grid grid-cols-2 gap-3">
        <PrimaryButton variant="outline" onClick={onCancel} disabled={busy === "fail"}>Back</PrimaryButton>
        <PrimaryButton type="submit" disabled={!reason || (needsNotes && !notes.trim())} isBusy={busy === "fail"}>End this stop</PrimaryButton>
      </div>
    </form>
  );
}
