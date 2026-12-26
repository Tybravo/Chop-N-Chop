"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { CodeField, TextField } from "@/components/rider/common/FormField";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { naira } from "@/lib/rider-labels";
import { earningsService } from "@/services/rider/earnings.service";
import { RiderProfile } from "@/types/rider";

export const MIN_WITHDRAWAL = 100;

interface WithdrawModalProps {
  rider: RiderProfile;
  balance: number;
  onClose: () => void;
  onChangeAccount: () => void;
  onRequested: (amount: number) => void;
  /** The request may have been saved although its answer got lost. */
  onFailed: () => void;
}

export function WithdrawModal({ rider, balance, onClose, onChangeAccount, onRequested, onFailed }: WithdrawModalProps) {
  const [amount, setAmount] = useState(String(balance));
  const [pin, setPin] = useState("");
  const { busy, error, setError, run } = useAction();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount);
    if (!(value >= MIN_WITHDRAWAL)) return setError(`The smallest amount is ${naira(MIN_WITHDRAWAL)}.`);
    if (value > balance) return setError(`You have ${naira(balance)} available.`);
    if (await run("withdraw", () => earningsService.requestWithdrawal(value, pin))) return onRequested(value);
    setPin("");
    onFailed();
  };

  return (
    <Modal isOpen onClose={onClose} title="Request withdrawal">
      <form onSubmit={submit} className="space-y-5">
        <div className="flex items-start justify-between gap-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 text-sm">
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">{rider.bankAccountName}</p>
            <p className="text-gray-500 dark:text-gray-400">{rider.bankName}, account ending in {rider.bankAccountEnding}</p>
          </div>
          <button type="button" onClick={onChangeAccount} className="font-medium text-[#FC6B31] hover:text-[#e35014]">Change</button>
        </div>
        <TextField label={`Amount in ₦ (${naira(balance)} available)`} inputMode="decimal" value={amount} onChange={(value) => /^\d*(\.\d{0,2})?$/.test(value) && setAmount(value)} required />
        <CodeField label="Your PIN" length={4} hidden autoComplete="current-password" value={pin} onChange={setPin} required />
        <Notice text={error} onClose={() => setError("")} />
        <PrimaryButton type="submit" className="w-full" isBusy={!!busy} disabled={!amount || pin.length !== 4}>Request withdrawal</PrimaryButton>
        <p className="text-xs text-gray-500 dark:text-gray-400">ChopnChop sends it with the next payout. You can&apos;t cancel a request here.</p>
      </form>
    </Modal>
  );
}
