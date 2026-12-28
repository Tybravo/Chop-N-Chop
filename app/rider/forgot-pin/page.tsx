"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail } from "lucide-react";
import { AuthCard } from "@/components/rider/common/AuthCard";
import { TextField } from "@/components/rider/common/FormField";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { authService, pendingEmail } from "@/services/rider/auth.service";

export default function RiderForgotPinPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const { busy, error, setError, run } = useAction();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run("recover", () => authService.initiateRecovery(email.trim()))) {
      pendingEmail.set(email.trim());
      router.push("/rider/reset-pin");
    }
  };

  return (
    <AuthCard title="Forgot PIN?" description="Enter your email address to receive a 6-digit recovery code." back={{ href: "/rider/login", label: "Back to Login" }}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <Notice text={error} onClose={() => setError("")} />
        <TextField label="Email Address" icon={Mail} type="email" autoComplete="email" placeholder="rider@example.com" value={email} onChange={setEmail} required />
        <PrimaryButton type="submit" isBusy={!!busy} className="w-full">Send Recovery Code</PrimaryButton>
      </form>
    </AuthCard>
  );
}
