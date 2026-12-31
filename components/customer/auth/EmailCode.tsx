"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { CodeBoxes } from "@/components/customer/auth/CodeBoxes";
import { Notice } from "@/components/rider/common/Notice";
import { NO_CONNECTION, useAction } from "@/hooks/useAction";
import { authService } from "@/services/customer/auth.service";

/** The backend sends one code a minute. */
const PAUSE_SECONDS = 60;

/** Signs the customer in with the code that was emailed to them. */
export function EmailCode({ email, onSignedIn }: { email: string; onSignedIn: () => void }) {
  const [code, setCode] = useState("");
  const [sent, setSent] = useState("");
  const [wait, setWait] = useState(PAUSE_SECONDS);
  const { busy, error, run } = useAction(NO_CONNECTION);

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const signIn = async (otp: string) => {
    setSent("");
    if (await run("signIn", () => authService.signInWithCode(email, otp))) onSignedIn();
    else setCode("");
  };

  const resend = async () => {
    setSent("");
    setCode("");
    if (!await run("resend", () => authService.resendCode(email))) return;
    setSent(`We sent a new code to ${email}. Earlier codes don't work anymore.`);
    setWait(PAUSE_SECONDS);
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); void signIn(code); }} className="space-y-5 w-full">
      <Notice text={error} />
      <Notice text={sent} tone="success" />
      <CodeBoxes label="6-digit code from your email" length={6} value={code} onChange={setCode} onComplete={signIn} autoComplete="one-time-code" />
      <button disabled={!!busy || code.length < 6} type="submit" className="w-full py-3.5 px-4 bg-[#FC6B31] hover:bg-orange-600 text-white font-extrabold rounded-[18px] lg:rounded-[20px] shadow-lg shadow-orange-500/30 transition-all text-[15px] tracking-wide active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70">
        {busy === "signIn" ? <Loader2 className="w-5 h-5 animate-spin" aria-label="Please wait" /> : "Verify & Continue"}
      </button>
      <p className="text-center text-[14px] font-bold text-gray-500">
        Didn&apos;t receive it?{" "}
        {wait > 0 ? <span>You can ask for a new code in {wait}s.</span> : (
          <button type="button" onClick={resend} disabled={!!busy} className="text-[#FC6B31] hover:underline disabled:opacity-50">Resend Code</button>
        )}
      </p>
    </form>
  );
}
