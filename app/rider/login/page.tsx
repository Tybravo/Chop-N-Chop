"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { AuthCard } from "@/components/rider/common/AuthCard";
import { CodeField, TextField } from "@/components/rider/common/FormField";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useRiderAuth } from "@/context/RiderAuthContext";
import { useAction } from "@/hooks/useAction";
import { authService, pendingEmail } from "@/services/rider/auth.service";

export default function RiderLoginPage() {
  const router = useRouter();
  const { rider } = useRiderAuth();
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const { busy, error, setError, run } = useAction();

  useEffect(() => {
    if (rider) router.replace("/rider/home");
  }, [rider, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run("login", () => authService.login(email.trim(), pin))) {
      pendingEmail.set(email.trim());
      router.push("/rider/verify-otp");
    }
  };

  return (
    <AuthCard title="Login as a Rider" description="Sign in to see your batches and deliveries" back={{ href: "/rider", label: "Back to Home" }}>
      <form onSubmit={handleLogin} className="space-y-6">
        <Notice text={error} onClose={() => setError("")} />
        <TextField label="Email Address" icon={Mail} type="email" autoComplete="email" placeholder="rider@example.com" value={email} onChange={setEmail} required />
        <CodeField
          label="PIN" icon={Lock} length={4} hidden placeholder="••••" autoComplete="current-password" value={pin} onChange={setPin} required
          aside={<Link href="/rider/forgot-pin" className="text-sm font-medium text-[#FC6B31] hover:text-[#e35014]">Forgot PIN?</Link>}
        />
        <PrimaryButton type="submit" isBusy={!!busy} disabled={pin.length !== 4} className="w-full">Continue</PrimaryButton>
      </form>
      <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
        Not a rider yet?{" "}
        <Link href="/rider/register" className="font-medium text-[#FC6B31] hover:text-[#e35014]">Become a Rider</Link>
      </p>
    </AuthCard>
  );
}
