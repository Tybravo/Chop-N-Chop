"use client";

import { useState } from "react";
import { Clock, ShieldCheck } from "lucide-react";
import { FileField } from "@/components/rider/common/FileField";
import { CodeField, SelectField, TextField } from "@/components/rider/common/FormField";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { EmptyState, PageTitle } from "@/components/rider/common/PageTitle";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useVendorAuth } from "@/context/VendorAuthContext";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { kycService, type Bank, type VerificationDetails } from "@/services/vendor/kyc.service";

const ACCOUNT_DIGITS = 10;

export default function VendorVerificationPage() {
  const { user } = useVendorAuth();
  if (!user?.vendorStatus || !user.kycStatus) return <LoadState error="" onRetry={() => {}} />;
  if (user.kycStatus === "APPROVED") {
    return <EmptyState icon={ShieldCheck} title="Your business is verified" text="There is nothing left to do here." />;
  }
  if (user.kycStatus === "PENDING_REVIEW") {
    return <EmptyState icon={Clock} title="We're reviewing your documents" text="We'll email you as soon as it's done." />;
  }
  if (user.vendorStatus !== "APPROVED") {
    return <EmptyState icon={Clock} title="Not yet" text="You can send your documents once your vendor application is approved." />;
  }
  return <Verification isRejected={user.kycStatus === "REJECTED"} />;
}

function Verification({ isRejected }: { isRejected: boolean }) {
  const { data, error, reload } = useLoad(kycService.getForm);
  if (!data) return <LoadState error={error} onRetry={reload} />;
  return <VerificationForm details={data.details} banks={data.banks} isRejected={isRejected} />;
}

function VerificationForm({ details: { kyc, banking }, banks, isRejected }: { details: VerificationDetails; banks: Bank[]; isRejected: boolean }) {
  const { updateUser } = useVendorAuth();
  const { busy, error, setError, run } = useAction();
  const [form, setForm] = useState({
    cacRegistrationNumber: kyc?.cacRegistrationNumber ?? "",
    identityDocumentUrl: kyc?.identityDocumentUrl ?? "",
    addressProofUrl: kyc?.addressProofUrl ?? "",
    bankCode: banking?.bankCode ?? "",
    accountNumber: banking?.accountNumber ?? "",
  });
  const set = (field: keyof typeof form) => (value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const bankName = banks.find((bank) => bank.code === form.bankCode)?.name;
    if (!bankName) return setError("Please choose your bank.");
    if (form.accountNumber.length !== ACCOUNT_DIGITS) return setError(`The account number has ${ACCOUNT_DIGITS} digits.`);
    if (!form.identityDocumentUrl || !form.addressProofUrl) return setError("Please upload both documents.");
    const isSent = await run("submit", async () => {
      const accountName = await kycService.findAccountName(form.accountNumber, form.bankCode);
      await kycService.submit({ ...form, bankName, accountName });
    });
    if (isSent) updateUser({ kycStatus: "PENDING_REVIEW" });
  };

  return (
    <form onSubmit={submit} className="max-w-2xl mx-auto space-y-6">
      <PageTitle title="Verify your business" />
      {isRejected && <Notice text="We couldn't accept what you sent. Please check it, change what is wrong and send it again." />}
      <section className="admin-card p-6 space-y-5">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Your business</h2>
        <TextField label="CAC registration number" value={form.cacRegistrationNumber} onChange={set("cacRegistrationNumber")} required />
        <FileField label="Identity document" hint="NIN slip, voter's card, passport or driver's licence" url={form.identityDocumentUrl} upload={kycService.uploadDocument} onUploaded={set("identityDocumentUrl")} />
        <FileField label="Proof of address" hint="Utility bill or bank statement from the last 3 months" url={form.addressProofUrl} upload={kycService.uploadDocument} onUploaded={set("addressProofUrl")} />
      </section>
      <section className="admin-card p-6 space-y-5">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Bank account for your payouts</h2>
        <SelectField label="Bank" value={form.bankCode} onChange={set("bankCode")} required>
          <option value="">Choose your bank...</option>
          {banks.map((bank) => <option key={bank.code} value={bank.code}>{bank.name}</option>)}
        </SelectField>
        <CodeField label="Account number" length={ACCOUNT_DIGITS} autoComplete="off" value={form.accountNumber} onChange={set("accountNumber")} required />
      </section>
      <Notice text={error} onClose={() => setError("")} />
      <PrimaryButton type="submit" className="w-full" isBusy={!!busy}>Send for review</PrimaryButton>
    </form>
  );
}
