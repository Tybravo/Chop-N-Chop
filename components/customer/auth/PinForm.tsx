"use client";

import { useState } from "react";
import { PinField } from "@/components/customer/auth/PinField";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { authService } from "@/services/customer/auth.service";

interface PinFormProps {
  /** Customers who sign in with Google or an emailed code may not have a PIN yet. */
  hasPin: boolean;
  cancelLabel: string;
  onCancel: () => void;
  onSaved: () => void;
}

export function PinForm({ hasPin, cancelLabel, onCancel, onSaved }: PinFormProps) {
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [repeatedPin, setRepeatedPin] = useState("");
  const { busy, error, setError, run } = useAction();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin !== repeatedPin) return setError("The two new PINs are not the same.");
    const save = () => (hasPin ? authService.changePin(currentPin, newPin) : authService.createPin(newPin));
    if (await run("save", save)) onSaved();
  };

  return (
    <form onSubmit={submit} className="space-y-3 w-full">
      <Notice text={error} />
      {hasPin && <PinField label="Current PIN" value={currentPin} onChange={setCurrentPin} />}
      <PinField label="New 4-digit PIN" value={newPin} onChange={setNewPin} />
      <PinField label="Repeat the new PIN" value={repeatedPin} onChange={setRepeatedPin} />
      <div className="flex gap-3 pt-1">
        <PrimaryButton variant="outline" onClick={onCancel} disabled={!!busy} className="flex-1">{cancelLabel}</PrimaryButton>
        <PrimaryButton type="submit" isBusy={!!busy} className="flex-1">Save PIN</PrimaryButton>
      </div>
    </form>
  );
}
