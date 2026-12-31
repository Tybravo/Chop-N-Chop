"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, History, Landmark, MessageCircleWarning, Wallet } from "lucide-react";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { PageTitle } from "@/components/rider/common/PageTitle";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { BankAccountModal } from "@/components/rider/earnings/BankAccountModal";
import { MIN_WITHDRAWAL, WithdrawModal } from "@/components/rider/earnings/WithdrawModal";
import { ReportModal } from "@/components/rider/support/ReportModal";
import { useRiderAuth } from "@/context/RiderAuthContext";
import { useLoad } from "@/hooks/useLoad";
import { batchNumber, dayAndTime, EARNING_STATUS, naira, WITHDRAWAL_STATUS } from "@/lib/rider-labels";
import { earningsService } from "@/services/rider/earnings.service";

const loadMoney = async () => {
  const earnings = await earningsService.getEarnings();
  return { ...earnings, withdrawals: earnings.totalLifetimeEarnings > 0 ? await earningsService.getWithdrawals() : [] };
};

type Dialog = { name: "withdraw" } | { name: "bank"; thenWithdraw: boolean } | { name: "concern"; batchId?: string };

export default function RiderEarningsPage() {
  const { rider, refresh } = useRiderAuth();
  const { data, error, reload } = useLoad(loadMoney, LIVE_MS);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [success, setSuccess] = useState("");
  if (!data || !rider) return <LoadState error={error} onRetry={reload} />;

  const open = (next: Dialog) => { setSuccess(""); setDialog(next); };
  const finish = (message: string) => { setDialog(null); setSuccess(message); };

  const handleBankSaved = async (accountName: string, thenWithdraw: boolean) => {
    await refresh();
    if (thenWithdraw) setDialog({ name: "withdraw" });
    else finish(`Saved. Withdrawals now go to ${accountName}.`);
  };

  return (
    <div className="space-y-6">
      <PageTitle title="Earnings">
        <PrimaryButton variant="outline" onClick={() => open({ name: "concern" })}><MessageCircleWarning className="w-4 h-4" /> Raise a concern</PrimaryButton>
      </PageTitle>
      <Notice text={error} />
      <Notice tone="success" text={success} onClose={() => setSuccess("")} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="admin-card p-6 !bg-[#FC6B31] text-white border-none">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-white/90 text-sm font-medium">Available balance</p>
              <p className="text-3xl font-bold mt-2">{naira(data.availableBalance)}</p>
            </div>
            <div className="p-3 bg-white/20 rounded-xl"><Wallet className="w-6 h-6" /></div>
          </div>
          <button
            type="button"
            disabled={data.availableBalance < MIN_WITHDRAWAL}
            onClick={() => open(rider.bankAccountEnding ? { name: "withdraw" } : { name: "bank", thenWithdraw: true })}
            className="w-full mt-6 py-2.5 bg-white text-[#c2410c] rounded-lg font-bold hover:bg-gray-50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            Request withdrawal <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="admin-card p-6 flex flex-col justify-between gap-4">
          <div>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total earnings</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{naira(data.totalLifetimeEarnings)}</p>
          </div>
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm">
            <span className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
              <Landmark className="w-4 h-4 shrink-0" />
              {rider.bankAccountEnding ? `${rider.bankName}, ending in ${rider.bankAccountEnding}` : "No bank account yet"}
            </span>
            <button type="button" onClick={() => open({ name: "bank", thenWithdraw: false })} className="font-medium text-[#FC6B31] hover:text-[#e35014]">
              {rider.bankAccountEnding ? "Change" : "Add"}
            </button>
          </div>
        </div>
      </div>

      {data.withdrawals.length > 0 && (
        <section className="admin-card overflow-hidden">
          <h2 className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
            <Landmark className="w-5 h-5 text-gray-500" /> Withdrawals
          </h2>
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {data.withdrawals.map((withdrawal) => (
              <li key={withdrawal.id} className="px-6 py-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white">{naira(Math.abs(withdrawal.amount))}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{dayAndTime(withdrawal.createdAt)}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Reference {withdrawal.referenceId}</p>
                </div>
                <StatusChip {...WITHDRAWAL_STATUS[withdrawal.type]} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="admin-card overflow-hidden">
        <h2 className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
          <History className="w-5 h-5 text-gray-500" /> Earned per batch
        </h2>
        {data.recentHistory.length === 0 && <p className="p-6 text-center text-sm text-gray-500 dark:text-gray-400">You&apos;ll see each finished batch here.</p>}
        <ul className="divide-y divide-gray-100 dark:divide-gray-800">
          {data.recentHistory.map((earning) => (
            <li key={earning.id} className="px-6 py-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{naira(earning.amount)}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{earning.batchId ? `Batch ${batchNumber(earning.batchId)}` : earning.description}, {dayAndTime(earning.createdAt)}</p>
                <button type="button" onClick={() => open({ name: "concern", batchId: earning.batchId ?? undefined })} className="mt-1 text-xs font-medium text-[#FC6B31] hover:text-[#e35014]">Is this wrong?</button>
              </div>
              <StatusChip {...EARNING_STATUS[earning.status]} />
            </li>
          ))}
        </ul>
      </section>

      <p className="text-sm text-gray-500 dark:text-gray-400">
        Already raised something? <Link href="/rider/help" className="font-medium text-[#FC6B31] hover:text-[#e35014]">See your reports</Link>
      </p>

      {dialog?.name === "withdraw" && (
        <WithdrawModal
          rider={rider}
          balance={data.availableBalance}
          onClose={() => setDialog(null)}
          onChangeAccount={() => setDialog({ name: "bank", thenWithdraw: true })}
          onRequested={(amount) => { finish(`We have your request for ${naira(amount)}. You can follow it below.`); void reload(); }}
          onFailed={reload}
        />
      )}
      {dialog?.name === "bank" && (
        <BankAccountModal onClose={() => setDialog(null)} onSaved={(name) => handleBankSaved(name, dialog.thenWithdraw)} />
      )}
      {dialog?.name === "concern" && (
        <ReportModal batchId={dialog.batchId} about="My earnings" onClose={() => setDialog(null)} onReported={() => finish("Operations have your concern. You can follow it under Help.")} />
      )}
    </div>
  );
}
