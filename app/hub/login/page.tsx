"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { AuthCard } from "@/components/rider/common/AuthCard";
import { CodeField, TextField } from "@/components/rider/common/FormField";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useHubAuth } from "@/context/HubAuthContext";
import { useAction } from "@/hooks/useAction";
import { authService, pendingEmail } from "@/services/hub/auth.service";

export default function HubLoginPage() {
  const router = useRouter();
  const { work } = useHubAuth();
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const { busy, error, setError, run } = useAction();

  useEffect(() => {
    if (work) router.replace("/hub/receive");
  }, [work, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run("login", () => authService.login(email.trim(), pin))) {
      pendingEmail.set(email.trim());
      router.push("/hub/verify-otp");
    }
  };

  return (
    <AuthCard title="Hub Login" description="Sign in to receive meals and pack orders" back={{ href: "/", label: "Back to Home" }}>
      <form onSubmit={handleLogin} className="space-y-6">
        <Notice text={error} onClose={() => setError("")} />
        <TextField label="Email Address" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={setEmail} required />
        <CodeField label="PIN" icon={Lock} length={4} hidden placeholder="••••" autoComplete="current-password" value={pin} onChange={setPin} required />
        <PrimaryButton type="submit" isBusy={!!busy} disabled={pin.length !== 4} className="w-full">Continue</PrimaryButton>
      </form>
      <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">Your PIN is in the email that invited you to the team.</p>
    </AuthCard>
  );
}
