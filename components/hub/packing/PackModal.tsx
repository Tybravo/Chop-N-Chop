"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { CodeField } from "@/components/rider/common/FormField";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { hubService } from "@/services/hub/hub.service";
import { PackingOrder } from "@/types/hub";

const MAX_PACKAGES = 50;

interface PackModalProps {
  order: PackingOrder;
  onClose: () => void;
  onPacked: (message: string) => void;
  /** The order may have been packed although the answer got lost. */
  onFailed: () => void;
}

export function PackModal({ order, onClose, onPacked, onFailed }: PackModalProps) {
  const [packages, setPackages] = useState("");
  const { busy, error, setError, run } = useAction();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(packages);
    if (amount < 1 || amount > MAX_PACKAGES) return setError(`An order has between 1 and ${MAX_PACKAGES} packages.`);
    if (!(await run("pack", () => hubService.pack(order.orderId, amount)))) return onFailed();
    onPacked(`${order.reference} is packed.`);
  };

  return (
    <Modal isOpen onClose={onClose} title={`Pack ${order.reference}`}>
      <form onSubmit={submit} className="space-y-5">
        <ul className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 text-sm text-gray-700 dark:text-gray-300 space-y-1">
          {order.items.map((item) => <li key={item.itemId}><span className="font-semibold">{item.quantity} ×</span> {item.name}</li>)}
        </ul>
        <CodeField label="How many packages is it?" length={2} value={packages} onChange={setPackages} autoFocus required />
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Write <span className="font-bold text-gray-900 dark:text-white">{order.reference}</span>{" "}
          on every package. The rider has to count the same number, and you can&apos;t change it later.
        </p>
        <Notice text={error} onClose={() => setError("")} />
        <PrimaryButton type="submit" className="w-full" isBusy={!!busy} disabled={!packages}>Order is packed</PrimaryButton>
      </form>
    </Modal>
  );
}
