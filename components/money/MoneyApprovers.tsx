"use client";

import { useCallback, useState } from "react";
import { LoadState } from "@/components/rider/common/LoadState";
import { SelectField } from "@/components/rider/common/FormField";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { ROLE_NAMES } from "@/lib/money-labels";
import { staffService } from "@/services/admin/staff.service";
import { moneyApproverService } from "@/services/money.service";
import { StaffRole } from "@/types/money";

const ROLES = Object.keys(ROLE_NAMES) as StaffRole[];
const isRole = (value: string): value is StaffRole => (ROLES as string[]).includes(value);

/** Where a super admin lets other staff send refunds and payouts, and takes that back. */
export function MoneyApprovers() {
  const load = useCallback(async () => {
    const [approvers, staff] = await Promise.all([moneyApproverService.getAll(), staffService.getAdmins()]);
    return { approvers, staff: staff.filter(({ role, brand }) => isRole(role) && brand !== "DRIVE_THRU_AFIA") };
  }, []);
  const { data, error: loadError, reload } = useLoad(load);
  const [target, setTarget] = useState("");
  const { busy, error, setError, run } = useAction();

  if (!data) return <LoadState error={loadError} onRetry={reload} />;

  const roles = ROLES.filter((role) => !data.approvers.some((approver) => approver.role === role));
  const people = data.staff.filter(({ email }) => !data.approvers.some((approver) => approver.email === email));

  const assign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run("assign", () => moneyApproverService.assign(isRole(target) ? { role: target } : { userId: target }))) setTarget("");
    void reload();
  };
  const takeBack = async (id: string) => {
    await run(id, () => moneyApproverService.takeBack(id));
    void reload();
  };

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Who can approve</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Super admins and finance admins always can. You can let other staff send refunds and payouts of this app, and take it back at any time. A role includes everybody who gets it later.</p>
      </div>
      <Notice text={error || loadError} onClose={error ? () => setError("") : undefined} />
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-[#FC6B31]/30 p-5 space-y-5">
        {data.approvers.length > 0 && (
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {data.approvers.map(({ id, role, email }) => (
              <li key={id} className="py-3 first:pt-0 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-gray-900 dark:text-white break-all">{role ? `All ${ROLE_NAMES[role].toLowerCase()}` : email}</span>
                <PrimaryButton variant="outline" isBusy={busy === id} disabled={!!busy} onClick={() => takeBack(id)}>Take back</PrimaryButton>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={assign} className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1">
            <SelectField label="Let somebody else approve" value={target} onChange={setTarget} required>
              <option value="">Choose a role or a person</option>
              <optgroup label="Everybody with the role">{roles.map((role) => <option key={role} value={role}>{ROLE_NAMES[role]}</option>)}</optgroup>
              <optgroup label="One person">{people.map(({ id, email }) => <option key={id} value={id}>{email}</option>)}</optgroup>
            </SelectField>
          </div>
          <PrimaryButton type="submit" isBusy={busy === "assign"} disabled={!target || !!busy}>Give permission</PrimaryButton>
        </form>
      </div>
    </section>
  );
}
