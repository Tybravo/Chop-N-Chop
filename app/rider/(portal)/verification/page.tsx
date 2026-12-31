"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { FileField } from "@/components/rider/common/FileField";
import { TextField } from "@/components/rider/common/FormField";
import { Notice } from "@/components/rider/common/Notice";
import { EmptyState, PageTitle } from "@/components/rider/common/PageTitle";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useRiderAuth } from "@/context/RiderAuthContext";
import { useAction } from "@/hooks/useAction";
import { profileService } from "@/services/rider/profile.service";
import { RiderProfile } from "@/types/rider";

export default function RiderVerificationPage() {
  const { rider } = useRiderAuth();
  if (!rider) return null;
  if (rider.status === "UNVERIFIED") return <VerificationForm rider={rider} />;
  return (
    <EmptyState
      icon={ShieldCheck}
      title={rider.status === "PENDING_APPROVAL" ? "We're reviewing your documents" : "Nothing to do here"}
      text={rider.status === "PENDING_APPROVAL" ? "We'll email you as soon as it's done." : "Your documents have already been reviewed."}
    >
      <Link href="/rider/home" className="inline-block text-sm font-medium text-[#FC6B31] hover:text-[#e35014]">Go to Home</Link>
    </EmptyState>
  );
}

function VerificationForm({ rider }: { rider: RiderProfile }) {
  const { refresh } = useRiderAuth();
  const { busy, error, setError, run } = useAction();
  const [form, setForm] = useState({
    contactAddress: rider.contactAddress ?? "",
    nextOfKinName: rider.nextOfKinName ?? "",
    nextOfKinPhone: rider.nextOfKinPhone ?? "",
    vehiclePlateNumber: rider.vehiclePlateNumber ?? "",
    driversLicense: rider.driversLicense ?? "",
    identityDocumentUrl: rider.identityDocumentUrl ?? "",
    addressProofUrl: rider.addressProofUrl ?? "",
  });
  const set = (field: keyof typeof form) => (value: string) => setForm((prev) => ({ ...prev, [field]: value }));
  const hasMotor = rider.vehicleType !== "BICYCLE";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.identityDocumentUrl || !form.addressProofUrl) return setError("Please upload both documents.");
    const { vehiclePlateNumber, driversLicense, ...rest } = form;
    await run("submit", () => profileService.submitKyc(hasMotor ? { ...rest, vehiclePlateNumber, driversLicense } : rest));
    await refresh();
  };

  return (
    <form onSubmit={submit} className="max-w-2xl mx-auto space-y-6">
      <PageTitle title="Verify your account" />
      <section className="admin-card p-6 space-y-5">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">About you</h2>
        <TextField label="Home address" autoComplete="street-address" value={form.contactAddress} onChange={set("contactAddress")} required />
        <div className="grid sm:grid-cols-2 gap-5">
          <TextField label="Next of kin" value={form.nextOfKinName} onChange={set("nextOfKinName")} required />
          <TextField label="Next of kin's phone" type="tel" value={form.nextOfKinPhone} onChange={set("nextOfKinPhone")} required />
        </div>
        {hasMotor && (
          <div className="grid sm:grid-cols-2 gap-5">
            <TextField label="Plate number" value={form.vehiclePlateNumber} onChange={set("vehiclePlateNumber")} required />
            <TextField label="Driver's licence number" value={form.driversLicense} onChange={set("driversLicense")} required />
          </div>
        )}
      </section>
      <section className="admin-card p-6 space-y-5">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Documents</h2>
        <FileField label="Identity document" hint="NIN slip, voter's card, passport or driver's licence" url={form.identityDocumentUrl} upload={profileService.uploadDocument} onUploaded={set("identityDocumentUrl")} />
        <FileField label="Proof of address" hint="Utility bill or bank statement from the last 3 months" url={form.addressProofUrl} upload={profileService.uploadDocument} onUploaded={set("addressProofUrl")} />
      </section>
      <Notice text={error} onClose={() => setError("")} />
      <PrimaryButton type="submit" className="w-full" isBusy={!!busy}>Send for review</PrimaryButton>
    </form>
  );
}
