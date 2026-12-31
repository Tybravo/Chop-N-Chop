"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { useCallback, useState } from "react";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useLoad } from "@/hooks/useLoad";
import { advice, orderNumber, whyNotReceived } from "@/lib/money-labels";
import { type MoneyService } from "@/services/money.service";
import { RefundCandidate } from "@/types/money";
import { Decision, DecisionModal } from "./DecisionModal";
import { MoneyRow, MoneySection } from "./MoneyRow";

/** Staff say what happened to an order. Somebody with the permission sends the money. */
export function RefundChecks({ service, hubId }: { service: MoneyService; hubId?: string }) {
  const load = useCallback(() => service.getCandidates(hubId), [service, hubId]);
  const { data, error, reload } = useLoad(load, LIVE_MS);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [success, setSuccess] = useState("");

  if (!data) return <LoadState error={error} onRetry={reload} />;

  const ask = ({ orderId }: RefundCandidate, recommended: boolean) => {
    setSuccess("");
    setDecision({
      title: recommended ? "Recommend a refund" : "Advise against a refund",
      text: `${orderNumber(orderId)}. This doesn't send any money; whoever approves refunds sees your note.`,
      noteLabel: "What did you find out?",
      confirm: "Save",
      action: (note) => service.recommend(orderId, recommended, note),
      done: "Saved. Whoever approves refunds can see it now.",
    });
  };

  return (
    <div className="space-y-6">
      <Notice text={error} />
      <Notice text={success} tone="success" onClose={() => setSuccess("")} />
      <MoneySection title="Orders that weren't received" text="Find out what happened and say whether the customer should get their money back." count={data.length}>
        {data.map((order) => (
          <MoneyRow key={order.orderId} amount={order.amount} title={orderNumber(order.orderId)} lines={[whyNotReceived(order.status), order.reviewNote && `“${order.reviewNote}”`]}>
            <StatusChip {...advice(order)} />
            <PrimaryButton variant="outline" onClick={() => ask(order, false)}>No refund</PrimaryButton>
            <PrimaryButton onClick={() => ask(order, true)}>Recommend refund</PrimaryButton>
          </MoneyRow>
        ))}
      </MoneySection>
      {decision && (
        <DecisionModal
          decision={decision} onClose={() => setDecision(null)} onFailed={reload}
          onDone={(message) => { setDecision(null); if (message) setSuccess(message); void reload(); }}
        />
      )}
    </div>
  );
}
