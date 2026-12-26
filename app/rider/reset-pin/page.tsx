"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound, Lock, Mail } from "lucide-react";
import { AuthCard } from "@/components/rider/common/AuthCard";
import { CodeField, TextField } from "@/components/rider/common/FormField";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { useMounted } from "@/hooks/useMounted";
import { authService, pendingEmail } from "@/services/rider/auth.service";

function ResetForm() {
  const [email, setEmail] = useState(pendingEmail.get);
  const [otp, setOtp] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [isDone, setIsDone] = useState(false);
  const { busy, error, setError, run } = useAction();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin !== confirmPin) return setError("PINs do not match.");
    if (await run("reset", () => authService.resetPin({ email: email.trim(), otp, newPin: pin }))) {
      pendingEmail.clear();
      setIsDone(true);
    }
  };

  if (isDone) {
    return (
      <div className="space-y-6 text-center">
        <Notice tone="success" text="Your PIN has been changed. You can now log in with it." />
        <Link href="/rider/login" className="inline-block font-medium text-[#FC6B31] hover:text-[#e35014]">Go to Login</Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleReset} className="space-y-6">
      <Notice text={error} onClose={() => setError("")} />
      <TextField label="Email Address" icon={Mail} type="email" value={email} onChange={setEmail} required />
      <CodeField label="6-digit code" icon={KeyRound} length={6} autoComplete="one-time-code" value={otp} onChange={setOtp} required />
      <CodeField label="New PIN" icon={Lock} length={4} hidden autoComplete="new-password" value={pin} onChange={setPin} required />
      <CodeField label="Confirm New PIN" icon={Lock} length={4} hidden autoComplete="new-password" value={confirmPin} onChange={setConfirmPin} required />
      <PrimaryButton type="submit" isBusy={!!busy} disabled={otp.length !== 6 || pin.length !== 4} className="w-full">Reset PIN</PrimaryButton>
    </form>
  );
}

export default function RiderResetPinPage() {
  const isMounted = useMounted();
  return (
    <AuthCard title="Reset PIN" description="If the email belongs to a rider, a code is on its way." back={{ href: "/rider/forgot-pin", label: "Back" }}>
      {isMounted && <ResetForm />}
    </AuthCard>
  );
}
