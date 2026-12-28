"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { CodeBoxes } from "@/components/customer/auth/CodeBoxes";
import { EmailCode } from "@/components/customer/auth/EmailCode";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { NO_CONNECTION, useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { authService } from "@/services/customer/auth.service";

type Step = "PIN" | "CODE" | "SAVE" | "DONE" | "DISMISSED";

/** Lets a guest keep their order in an account without leaving the page. `email` is the one of the order. */
export function AccountOffer({ email, onSignedIn }: { email: string; onSignedIn: () => void }) {
  const { data } = useLoad(useCallback(() => authService.check(email), [email]));
  const [step, setStep] = useState<Step>("PIN");
  const [pin, setPin] = useState("");
  const { busy, error, run } = useAction(NO_CONNECTION);

  if (!data || step === "DISMISSED") return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (data.hasPin) {
      if (!await run("signIn", () => authService.signInWithPin(email, pin))) return setPin("");
      setStep("DONE");
      onSignedIn();
    } else if (await run("send", () => authService.sendCode(email))) {
      setStep("CODE");
    }
  };

  const savePin = async () => {
    setStep("SAVE");
    if (await run("save", () => authService.createPin(pin))) setStep("DONE");
  };

  const text = {
    PIN: data.hasPin
      ? `${email} already has an account. Enter your PIN to see this order in it.`
      : `Choose a 4-digit PIN to keep your details and orders in an account for ${email}.`,
    CODE: `To protect your account, enter the 6-digit code we sent to ${email}.`,
    SAVE: "Your account is ready. We're saving your PIN.",
    DONE: "You're signed in, and this order is in your account.",
  }[step];

  return (
    <section className="w-full bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-[24px] p-6 mb-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)] text-center space-y-4">
      <div className="w-12 h-12 bg-orange-50 dark:bg-orange-500/10 rounded-2xl flex items-center justify-center mx-auto">
        <UserPlus className="w-6 h-6 text-[#FC6B31]" />
      </div>
      <h2 className="text-[17px] font-bold text-gray-900 dark:text-white leading-tight">
        {step === "DONE" ? "All set!" : data.hasPin ? "Welcome back!" : "Check out faster next time"}
      </h2>
      <p className="text-[13px] text-gray-500 dark:text-gray-400 leading-relaxed">{text}</p>

      {step === "PIN" && (
        <form onSubmit={submit} className="space-y-4">
          <Notice text={error} />
          <CodeBoxes label="4-digit PIN" length={4} value={pin} onChange={setPin} autoFocus={false} />
          <PrimaryButton type="submit" isBusy={!!busy} disabled={pin.length < 4} className="w-full">
            {data.hasPin ? "Sign in" : "Create Account"}
          </PrimaryButton>
          <button type="button" onClick={() => setStep("DISMISSED")} className="text-[13px] font-bold text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
            No thanks, I&apos;ll do this later
          </button>
        </form>
      )}
      {step === "CODE" && <EmailCode email={email} onSignedIn={() => { onSignedIn(); void savePin(); }} />}
      {step === "SAVE" && (
        <>
          <Notice text={error} />
          <PrimaryButton onClick={savePin} isBusy={!error} className="w-full">Try again</PrimaryButton>
        </>
      )}
      {step === "DONE" && <Link href="/customer/drops" className="block text-[14px] font-bold text-[#FC6B31]">View your orders</Link>}
    </section>
  );
}
