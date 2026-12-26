"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { CodeField, SelectField } from "@/components/rider/common/FormField";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { earningsService } from "@/services/rider/earnings.service";

/** `onSaved` gets the account holder's name, so that the rider can check it. */
export function BankAccountModal({ onClose, onSaved }: { onClose: () => void; onSaved: (accountName: string) => void }) {
  const { data: banks, error: loadError, reload } = useLoad(earningsService.getBanks);
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [pin, setPin] = useState("");
  const { busy, error, setError, run } = useAction();

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const bankName = banks?.find((bank) => bank.code === bankCode)?.name;
    if (!bankName) return;
    void run("save", async () => onSaved(await earningsService.saveBankAccount({ bankName, bankCode, accountNumber, pin })));
  };

  return (
    <Modal isOpen onClose={onClose} title="Your bank account">
      {!banks ? <LoadState error={loadError} onRetry={reload} /> : (
        <form onSubmit={save} className="space-y-5">
          <p className="text-sm text-gray-500 dark:text-gray-400">Withdrawals are sent to this account. It should be in your own name.</p>
          <SelectField label="Bank" value={bankCode} onChange={setBankCode} required>
            <option value="">Choose your bank...</option>
            {banks.map((bank) => <option key={bank.code} value={bank.code}>{bank.name}</option>)}
          </SelectField>
          <CodeField label="Account number" length={10} autoComplete="off" value={accountNumber} onChange={setAccountNumber} required />
          <CodeField label="Your PIN" length={4} hidden autoComplete="current-password" value={pin} onChange={setPin} required />
          <Notice text={error} onClose={() => setError("")} />
          <PrimaryButton type="submit" className="w-full" isBusy={!!busy} disabled={!bankCode || accountNumber.length !== 10 || pin.length !== 4}>Check and save</PrimaryButton>
        </form>
      )}
    </Modal>
  );
}
