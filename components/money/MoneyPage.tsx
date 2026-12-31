"use client";

import { LoadState } from "@/components/rider/common/LoadState";
import { PageTitle } from "@/components/rider/common/PageTitle";
import { useLoad } from "@/hooks/useLoad";
import { type MoneyService } from "@/services/money.service";
import { Approvals } from "./Approvals";
import { RefundChecks } from "./RefundChecks";

interface MoneyPageProps {
  service: MoneyService;
  /** Staff at a hub check that hub's orders only. */
  hubId?: string;
  children?: React.ReactNode;
}

/** People who may send money can approve; everybody else on the staff can only check refunds. */
export function MoneyPage({ service, hubId, children }: MoneyPageProps) {
  const { data: mayApprove, error, reload } = useLoad(service.mayApprove);

  if (mayApprove === null) return <LoadState error={error} onRetry={reload} />;
  return (
    <div className="space-y-8">
      <PageTitle title={mayApprove ? "Payouts and refunds" : "Refund checks"} />
      {mayApprove ? <Approvals service={service} /> : <RefundChecks service={service} hubId={hubId} />}
      {children}
    </div>
  );
}
