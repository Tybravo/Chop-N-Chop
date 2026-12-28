"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useCallback, useState } from "react";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useLoad } from "@/hooks/useLoad";
import { advice, orderNumber, REFUND_STATE, whyNotReceived } from "@/lib/money-labels";
import { naira } from "@/lib/order-labels";
import { dayAndTime, WITHDRAWAL_STATUS } from "@/lib/rider-labels";
import { type MoneyService } from "@/services/money.service";
import { Decision, DecisionModal } from "./DecisionModal";
import { MoneyRow, MoneySection } from "./MoneyRow";

/** Paystack takes at most this many in one go. */
const MOST_AT_ONCE = 100;

/** Everything that waits for somebody who may send money. */
export function Approvals({ service }: { service: MoneyService }) {
  const load = useCallback(async () => {
    const [payouts, refunds, orders, held] = await Promise.all([
      service.getPayouts(), service.getWaitingRefunds(), service.getCandidates(), service.getHeldPayouts(),
    ]);
    return { payouts, refunds, orders, held };
  }, [service]);
  const { data, error, reload } = useLoad(load, LIVE_MS);
  const [chosen, setChosen] = useState<string[]>([]);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [success, setSuccess] = useState("");
  const [problem, setProblem] = useState("");

  if (!data) return <LoadState error={error} onRetry={reload} />;

  const waiting = data.payouts.filter(({ status }) => status === "WITHDRAWAL_REQUESTED");
  const onTheWay = data.payouts.filter(({ status }) => status === "WITHDRAWAL_PROCESSING");
  // Only what is on the screen can be approved
  const selected = waiting.filter(({ id }) => chosen.includes(id));
  const payable = waiting.filter(({ accountNumber }) => accountNumber).slice(0, MOST_AT_ONCE);
  const total = naira(selected.reduce((sum, { amount }) => sum + amount, 0));

  const ask = (next: Decision) => { setSuccess(""); setProblem(""); setDecision(next); };
  const toggle = (id: string) => setChosen((ids) => ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]);

  const approve = async () => {
    const result = await service.approvePayouts(selected.map(({ id }) => id));
    setChosen([]);
    if (result.sent > 0) setSuccess(`${result.sent} ${result.sent === 1 ? "payout is" : "payouts are"} on the way to the bank.`);
    setProblem(result.problems.join(" "));
  };

  return (
    <div className="space-y-8">
      <Notice text={error} />
      <Notice text={success} tone="success" onClose={() => setSuccess("")} />
      <Notice text={problem} onClose={() => setProblem("")} />

      <MoneySection
        title="Payouts to approve" text="Withdrawals that vendors and riders asked for." count={waiting.length}
        action={(
          <div className="flex flex-wrap gap-2">
            <PrimaryButton variant="outline" onClick={() => setChosen(selected.length > 0 ? [] : payable.map(({ id }) => id))} disabled={payable.length === 0}>
              {selected.length > 0 ? "Choose none" : payable.length === MOST_AT_ONCE ? `Choose the first ${MOST_AT_ONCE}` : "Choose all"}
            </PrimaryButton>
            <PrimaryButton
              disabled={selected.length === 0 || selected.length > MOST_AT_ONCE}
              onClick={() => ask({ title: "Send payouts", text: `${total} goes to ${selected.length === 1 ? selected[0].ownerName : `${selected.length} accounts`} now. This can't be undone.`, confirm: `Send ${total}`, action: approve })}
            >
              {selected.length === 0 ? "Choose payouts" : selected.length > MOST_AT_ONCE ? `At most ${MOST_AT_ONCE} at once` : `Send ${total}`}
            </PrimaryButton>
          </div>
        )}
      >
        {waiting.map((payout) => (
          <MoneyRow
            key={payout.id} amount={payout.amount} title={payout.ownerName}
            lines={[
              payout.accountNumber ? `${payout.bankName ?? "Bank"} ${payout.accountNumber}, ${payout.accountName}` : "No bank account yet",
              `${payout.ownerRole === "RIDER" ? "Rider" : "Vendor"}, asked ${dayAndTime(payout.requestedAt)}`,
            ]}
            leading={<input type="checkbox" aria-label={`Choose the payout of ${payout.ownerName}`} checked={chosen.includes(payout.id)} disabled={!payout.accountNumber} onChange={() => toggle(payout.id)} className="mt-1 w-5 h-5 accent-[#FC6B31] shrink-0" />}
          >
            <PrimaryButton
              variant="outline"
              onClick={() => ask({ title: "Decline payout", text: `${naira(payout.amount)} goes back into the wallet of ${payout.ownerName}. They can read your reason.`, noteLabel: "Reason", confirm: "Decline", action: (reason) => service.declinePayout(payout.id, reason), done: `Declined. The money is back in the wallet of ${payout.ownerName}.` })}
            >
              Decline
            </PrimaryButton>
          </MoneyRow>
        ))}
      </MoneySection>

      {onTheWay.length > 0 && (
        <MoneySection title="On the way to the bank" text="Paystack tells us when they have arrived." count={onTheWay.length}>
          {onTheWay.map((payout) => (
            <MoneyRow key={payout.id} amount={payout.amount} title={payout.ownerName} lines={[`${payout.bankName ?? "Bank"} ${payout.accountNumber ?? ""}`]}>
              <StatusChip {...WITHDRAWAL_STATUS[payout.status]} />
            </MoneyRow>
          ))}
        </MoneySection>
      )}

      <MoneySection title="Refunds to send" text="Refunds that need approval or didn't reach the customer." count={data.refunds.length}>
        {data.refunds.map((refund) => (
          <MoneyRow key={refund.id} amount={refund.amount} title={orderNumber(refund.orderId)} lines={[refund.details, dayAndTime(refund.createdAt)]}>
            <StatusChip {...REFUND_STATE[refund.type]} />
            <PrimaryButton
              variant="outline"
              onClick={() => ask({ title: "Settled outside the app", text: `Only if the customer already has the ${naira(refund.amount)}. Nothing is sent.`, noteLabel: "How was it settled?", confirm: "Mark as settled", action: (note) => service.markRefundSolved(refund.id, note), done: "Marked as settled." })}
            >
              Already settled
            </PrimaryButton>
            {refund.type !== "NEEDS_ATTENTION" && (
              <PrimaryButton onClick={() => ask({ title: "Send refund", text: `${naira(refund.amount)} goes back to the customer of ${orderNumber(refund.orderId)}.`, confirm: "Send refund", action: () => service.sendRefund(refund.id), done: "The refund is on its way to the customer." })}>
                Send refund
              </PrimaryButton>
            )}
          </MoneyRow>
        ))}
      </MoneySection>

      <MoneySection title="Orders that weren't received" text="Hub staff look into these and recommend a refund or not." count={data.orders.length}>
        {data.orders.map((order) => (
          <MoneyRow
            key={order.orderId} amount={order.amount} title={orderNumber(order.orderId)}
            lines={[whyNotReceived(order.status), order.reviewNote && `“${order.reviewNote}”${order.reviewedBy ? ` (${order.reviewedBy})` : ""}`]}
          >
            <StatusChip {...advice(order)} />
            <PrimaryButton onClick={() => ask({ title: "Refund order", text: `${naira(order.amount)} goes back to the customer of ${orderNumber(order.orderId)}. The vendor keeps their share.`, noteLabel: "Reason", confirm: "Refund", action: (reason) => service.refundOrder(order.orderId, reason), done: "The refund is on its way to the customer." })}>
              Refund
            </PrimaryButton>
          </MoneyRow>
        ))}
      </MoneySection>

      {data.held.length > 0 && (
        <MoneySection title="Vendor shares on hold" text="The delivery failed and the vendor had reached the hub late." count={data.held.length}>
          {data.held.map((share) => (
            <MoneyRow key={share.id} amount={share.amount} title={orderNumber(share.orderId)} lines={[`${share.minutesLate} minutes late`]}>
              <PrimaryButton variant="outline" onClick={() => ask({ title: "Keep the share", text: `The vendor doesn't get ${naira(share.amount)}.`, noteLabel: "Reason", confirm: "Don't pay", action: (reason) => service.decideHeldPayout(share, false, reason), done: "The vendor isn't paid for this order." })}>Don&apos;t pay</PrimaryButton>
              <PrimaryButton onClick={() => ask({ title: "Pay the vendor", text: `${naira(share.amount)} goes into the vendor's wallet.`, noteLabel: "Reason", confirm: "Pay", action: (reason) => service.decideHeldPayout(share, true, reason), done: "The money is in the vendor's wallet." })}>Pay vendor</PrimaryButton>
            </MoneyRow>
          ))}
        </MoneySection>
      )}

      {decision && (
        <DecisionModal
          key={decision.title} decision={decision} onClose={() => setDecision(null)} onFailed={reload}
          onDone={(message) => { setDecision(null); if (message) setSuccess(message); void reload(); }}
        />
      )}
    </div>
  );
}
