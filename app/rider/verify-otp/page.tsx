"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound, Mail } from "lucide-react";
import { AuthCard } from "@/components/rider/common/AuthCard";
import { CodeField, TextField } from "@/components/rider/common/FormField";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useRiderAuth } from "@/context/RiderAuthContext";
import { useAction } from "@/hooks/useAction";
import { useMounted } from "@/hooks/useMounted";
import { authService, pendingEmail } from "@/services/rider/auth.service";

function VerifyForm() {
  const { login } = useRiderAuth();
  const [email, setEmail] = useState(pendingEmail.get);
  const [knowsEmail] = useState(!!email);
  const [otp, setOtp] = useState("");
  const { busy, error, setError, run } = useAction();

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    void run("verify", async () => {
      const { token, refreshToken } = await authService.verifyOtp(email.trim(), otp);
      pendingEmail.clear();
      await login(token, refreshToken);
    });
  };

  return (
    <form onSubmit={handleVerify} className="space-y-6">
      <Notice text={error} onClose={() => setError("")} />
      {knowsEmail
        ? <p className="text-sm text-center text-gray-600 dark:text-gray-400">Sent to <span className="font-medium text-gray-900 dark:text-white">{email}</span></p>
        : <TextField label="Email Address" icon={Mail} type="email" value={email} onChange={setEmail} required />}
      <CodeField label="6-digit code" icon={KeyRound} length={6} autoComplete="one-time-code" value={otp} onChange={setOtp} autoFocus required />
      <PrimaryButton type="submit" isBusy={!!busy} disabled={otp.length !== 6} className="w-full">Verify</PrimaryButton>
      <p className="text-center text-sm text-gray-600 dark:text-gray-400">
        No code? Check your spam folder. After 10 minutes you can{" "}
        <Link href="/rider/login" className="font-medium text-[#FC6B31] hover:text-[#e35014]">log in again</Link> for a new one.
      </p>
    </form>
  );
}

export default function RiderVerifyOtpPage() {
  const isMounted = useMounted();
  return (
    <AuthCard title="Enter your code" description="We've emailed you a code to confirm it's you." back={{ href: "/rider/login", label: "Back to Login" }}>
      {isMounted && <VerifyForm />}
    </AuthCard>
  );
}
