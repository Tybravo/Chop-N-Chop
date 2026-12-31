"use client";

import { useState } from "react";
import Link from "next/link";
import { Camera, LifeBuoy, LogOut } from "lucide-react";
import { SafeAvatar } from "@/components/SafeAvatar";
import { CodeField, SelectField, TextField } from "@/components/rider/common/FormField";
import { Notice } from "@/components/rider/common/Notice";
import { PageTitle } from "@/components/rider/common/PageTitle";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { StatusChip } from "@/components/rider/common/StatusChip";
import { useRiderAuth } from "@/context/RiderAuthContext";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { RIDER_STATUS, VEHICLES } from "@/lib/rider-labels";
import { zoneService } from "@/services/customer/zone.service";
import { authService } from "@/services/rider/auth.service";
import { profileService } from "@/services/rider/profile.service";
import { RiderProfile } from "@/types/rider";

export default function RiderProfilePage() {
  const { rider, logout } = useRiderAuth();
  if (!rider) return null;
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageTitle title="Profile"><StatusChip {...RIDER_STATUS[rider.status]} /></PageTitle>
      <Identity rider={rider} />
      <Area rider={rider} />
      <Details rider={rider} />
      <ChangePin />
      <Link href="/rider/help" className="admin-card p-6 flex items-center gap-3 font-medium text-gray-900 dark:text-white"><LifeBuoy className="w-5 h-5 text-[#FC6B31]" /> Help and your reports</Link>
      <PrimaryButton variant="outline" className="w-full lg:hidden" onClick={logout}><LogOut className="w-4 h-4" /> Logout</PrimaryButton>
    </div>
  );
}

function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="admin-card p-6 space-y-5 scroll-mt-4">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h2>
      {children}
    </section>
  );
}

/** Runs a change, says how it went and reloads the profile. */
function useSave(savedText: string) {
  const { refresh } = useRiderAuth();
  const { busy, error, setError, run } = useAction();
  const [isSaved, setIsSaved] = useState(false);
  const save = async (action: () => Promise<unknown>) => {
    setIsSaved(false);
    const isDone = await run("save", action);
    setIsSaved(isDone);
    await refresh();
    return isDone;
  };
  const notice = (
    <>
      <Notice text={error} onClose={() => setError("")} />
      {isSaved && <Notice tone="success" text={savedText} onClose={() => setIsSaved(false)} />}
    </>
  );
  return { save, setError, notice, isBusy: !!busy };
}

function Identity({ rider }: { rider: RiderProfile }) {
  const { save, notice, isBusy } = useSave("Your picture has been changed.");
  const handlePicture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) void save(() => profileService.uploadPicture(file));
  };
  return (
    <section className="admin-card p-6 space-y-5">
      <div className="flex items-center gap-4">
        <label className="relative w-20 h-20 rounded-full shrink-0 cursor-pointer focus-within:ring-2 focus-within:ring-[#FC6B31]">
          <SafeAvatar src={rider.profilePictureUrl || "/avatar-placeholder.svg"} alt="Your picture" fill sizes="80px" className="object-cover rounded-full" />
          <span className="absolute bottom-0 right-0 p-1.5 rounded-full bg-[#FC6B31] text-white"><Camera className="w-4 h-4" /></span>
          <input type="file" aria-label="Change your picture" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={handlePicture} disabled={isBusy} />
        </label>
        <div className="min-w-0">
          <p className="text-lg font-semibold text-gray-900 dark:text-white">{rider.firstName} {rider.lastName}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{rider.email}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">{rider.phoneNumber}, {VEHICLES[rider.vehicleType]}</p>
          {isBusy && <p role="status" className="text-sm text-[#FC6B31]">Uploading...</p>}
        </div>
      </div>
      {rider.status === "UNVERIFIED" && (
        <Link href="/rider/verification" className="inline-block text-sm font-medium text-[#FC6B31] hover:text-[#e35014]">Verify your account</Link>
      )}
      {notice}
    </section>
  );
}

function Area({ rider }: { rider: RiderProfile }) {
  const { data: zones, reload } = useLoad(zoneService.getAllZones);
  const { save, notice, isBusy } = useSave("Your area has been changed.");
  const [zoneId, setZoneId] = useState(rider.zoneId ?? "");
  const active = zones?.filter((zone) => zone.status === "ACTIVE") ?? [];
  const isOnDelivery = rider.status === "ON_DELIVERY";

  return (
    <Section title="Delivery area" id="area">
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {isOnDelivery ? "You can change your area once your batch is finished." : "You're offered the batches of this area."}
      </p>
      <SelectField label="Area" value={zoneId} onChange={setZoneId} disabled={isOnDelivery}>
        <option value="">Choose an area...</option>
        {active.map((zone) => <option key={zone.id} value={zone.id}>{zone.name}</option>)}
      </SelectField>
      {zones && active.length === 0 && (
        <p className="text-sm text-gray-600 dark:text-gray-300">
          We couldn&apos;t load any areas. <button type="button" onClick={reload} className="font-medium text-[#FC6B31]">Try again</button>
        </p>
      )}
      {notice}
      <PrimaryButton disabled={isOnDelivery || !zoneId || zoneId === rider.zoneId} isBusy={isBusy} onClick={() => save(() => profileService.chooseZone(zoneId))}>Save area</PrimaryButton>
    </Section>
  );
}

function Details({ rider }: { rider: RiderProfile }) {
  const { save, notice, isBusy } = useSave("Your details have been saved.");
  const [form, setForm] = useState({
    firstName: rider.firstName,
    lastName: rider.lastName,
    vehiclePlateNumber: rider.vehiclePlateNumber ?? "",
    driversLicense: rider.driversLicense ?? "",
  });
  const set = (field: keyof typeof form) => (value: string) => setForm((prev) => ({ ...prev, [field]: value }));
  return (
    <Section title="Your details">
      <form onSubmit={(e) => { e.preventDefault(); void save(() => profileService.update(form)); }} className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-5">
          <TextField label="First Name" value={form.firstName} onChange={set("firstName")} required />
          <TextField label="Last Name" value={form.lastName} onChange={set("lastName")} required />
          {rider.vehicleType !== "BICYCLE" && (
            <>
              <TextField label="Plate number" value={form.vehiclePlateNumber} onChange={set("vehiclePlateNumber")} />
              <TextField label="Driver's licence number" value={form.driversLicense} onChange={set("driversLicense")} />
            </>
          )}
        </div>
        {notice}
        <PrimaryButton type="submit" isBusy={isBusy}>Save details</PrimaryButton>
      </form>
    </Section>
  );
}

const NO_PINS = { oldPin: "", newPin: "", confirmPin: "" };

function ChangePin() {
  const { save, setError, notice, isBusy } = useSave("Your PIN has been changed.");
  const [pins, setPins] = useState(NO_PINS);
  const set = (field: keyof typeof NO_PINS) => (value: string) => setPins((prev) => ({ ...prev, [field]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pins.newPin.length !== 4) return setError("PIN must be exactly 4 digits.");
    if (pins.newPin !== pins.confirmPin) return setError("PINs do not match.");
    if (await save(() => authService.changePin({ oldPin: pins.oldPin, newPin: pins.newPin }))) setPins(NO_PINS);
  };

  return (
    <Section title="Change PIN">
      <form onSubmit={submit} className="space-y-5">
        <div className="grid sm:grid-cols-3 gap-5">
          <CodeField label="Current PIN" length={4} hidden autoComplete="current-password" value={pins.oldPin} onChange={set("oldPin")} required />
          <CodeField label="New PIN" length={4} hidden autoComplete="new-password" value={pins.newPin} onChange={set("newPin")} required />
          <CodeField label="Confirm new PIN" length={4} hidden autoComplete="new-password" value={pins.confirmPin} onChange={set("confirmPin")} required />
        </div>
        {notice}
        <PrimaryButton type="submit" isBusy={isBusy}>Change PIN</PrimaryButton>
      </form>
    </Section>
  );
}
