"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { CodeBoxes } from "@/components/customer/auth/CodeBoxes";
import { Notice } from "@/components/rider/common/Notice";
import { NO_CONNECTION, useAction } from "@/hooks/useAction";
import { authService } from "@/services/customer/auth.service";

const TYPING_PAUSE_MS = 600;

/** Offers to sign in when the typed email belongs to an account with a PIN. Shows nothing otherwise. */
export function WelcomeBack({ email, onSignedIn }: { email: string; onSignedIn: () => void }) {
  const [knownEmail, setKnownEmail] = useState("");
  const [pin, setPin] = useState("");
  const { busy, error, run } = useAction(NO_CONNECTION);

  useEffect(() => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return;
    const timer = setTimeout(() => {
      authService.check(email)
        .then(({ hasPin }) => { if (hasPin) setKnownEmail(email); })
        .catch(() => {}); // The order also works as a guest
    }, TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [email]);

  if (knownEmail !== email) return null;

  const signIn = async (typedPin: string) => {
    if (await run("signIn", () => authService.signInWithPin(email, typedPin))) onSignedIn();
    else setPin("");
  };

  return (
    <div className="rounded-2xl border border-orange-100 dark:border-zinc-700 bg-orange-50/60 dark:bg-zinc-800/50 p-4 space-y-3 text-center">
      <p className="text-[13px] text-gray-600 dark:text-gray-300">
        <strong className="block text-[15px] text-gray-900 dark:text-white">Welcome back!</strong>
        Enter your PIN for a faster checkout, or simply continue as a guest.
      </p>
      <Notice text={error} />
      <CodeBoxes label="4-digit PIN" length={4} value={pin} onChange={setPin} onComplete={signIn} isHidden autoFocus={false} />
      {busy && <Loader2 className="w-5 h-5 mx-auto animate-spin text-[#FC6B31]" aria-label="Signing in" />}
    </div>
  );
}
