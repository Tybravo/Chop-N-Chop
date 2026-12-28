"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bike, Lock, Mail, Phone, User } from "lucide-react";
import { AuthCard } from "@/components/rider/common/AuthCard";
import { CodeField, SelectField, TextField } from "@/components/rider/common/FormField";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { VEHICLES } from "@/lib/rider-labels";
import { toInternationalPhone } from "@/services/customer/checkout.service";
import { authService, pendingEmail } from "@/services/rider/auth.service";
import { VehicleType } from "@/types/rider";

const EMPTY = { firstName: "", lastName: "", email: "", phone: "", vehicleType: "", pin: "", confirmPin: "" };

export default function RiderRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const { busy, error, setError, run } = useAction();
  const set = (field: keyof typeof EMPTY) => (value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^0?[789]\d{9}$/.test(form.phone.replace(/\s/g, ""))) return setError("Please enter a valid Nigerian phone number, for example 0803 123 4567.");
    if (form.pin.length !== 4) return setError("PIN must be exactly 4 digits.");
    if (form.pin !== form.confirmPin) return setError("PINs do not match.");

    const email = form.email.trim();
    const isRegistered = await run("register", () => authService.register({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email,
      phoneNumber: toInternationalPhone(form.phone),
      pin: form.pin,
      vehicleType: form.vehicleType as VehicleType,
    }));
    if (isRegistered) {
      pendingEmail.set(email);
      router.push("/rider/verify-otp");
    }
  };

  return (
    <AuthCard title="Become a Rider" description="Deliver planned batches in your own area." back={{ href: "/", label: "Back to Home" }}>
      <form onSubmit={handleRegister} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <TextField label="First Name" icon={User} autoComplete="given-name" value={form.firstName} onChange={set("firstName")} required />
          <TextField label="Last Name" icon={User} autoComplete="family-name" value={form.lastName} onChange={set("lastName")} required />
        </div>
        <TextField label="Email Address" icon={Mail} type="email" autoComplete="email" value={form.email} onChange={set("email")} required />
        <TextField label="Phone Number" icon={Phone} type="tel" autoComplete="tel" placeholder="0803 123 4567" value={form.phone} onChange={set("phone")} required />
        <SelectField label="Vehicle" icon={Bike} value={form.vehicleType} onChange={set("vehicleType")} required>
          <option value="">Select vehicle...</option>
          {Object.entries(VEHICLES).map(([type, label]) => <option key={type} value={type}>{label}</option>)}
        </SelectField>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <CodeField label="PIN (4 digits)" icon={Lock} length={4} hidden autoComplete="new-password" value={form.pin} onChange={set("pin")} required />
          <CodeField label="Confirm PIN" icon={Lock} length={4} hidden autoComplete="new-password" value={form.confirmPin} onChange={set("confirmPin")} required />
        </div>
        <Notice text={error} onClose={() => setError("")} />
        <PrimaryButton type="submit" isBusy={!!busy} className="w-full">Apply as Rider</PrimaryButton>
      </form>
      <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
        Already a rider?{" "}
        <Link href="/rider/login" className="font-medium text-[#FC6B31] hover:text-[#e35014]">Login</Link>
      </p>
    </AuthCard>
  );
}
