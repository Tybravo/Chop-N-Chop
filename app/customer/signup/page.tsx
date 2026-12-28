"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Mail, Phone, User } from "lucide-react";
import { EmailCode } from "@/components/customer/auth/EmailCode";
import { PinField } from "@/components/customer/auth/PinField";
import { Notice } from "@/components/rider/common/Notice";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { NO_CONNECTION, useAction } from "@/hooks/useAction";
import { useMounted } from "@/hooks/useMounted";
import { formatPhone, isPhone } from "@/lib/phone";
import { authService } from "@/services/customer/auth.service";
import { getLastGuestEmail } from "@/services/customer/checkout.service";

type Step = "DETAILS" | "CODE" | "SAVE";

const TITLES: Record<Step, string> = { DETAILS: "Create Your Account", CODE: "Verify Email", SAVE: "Almost done" };

function SignupForm() {
  const router = useRouter();
  const { busy, error, setError, run } = useAction(NO_CONNECTION);
  const [step, setStep] = useState<Step>("DETAILS");
  const [form, setForm] = useState(() => ({ fullName: "", email: getLastGuestEmail(), phone: "", pin: "" }));
  const email = form.email.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) return setError("Please enter your name.");
    if (!isPhone(form.phone)) return setError("Please enter a Nigerian mobile number, for example 0803 123 4567.");
    const isSent = await run("start", async () => {
      if ((await authService.check(email)).hasPin) throw new Error("You already have an account with this email. Please log in.");
      await authService.sendCode(email);
    });
    if (isSent) setStep("CODE");
  };

  const saveDetails = async () => {
    setStep("SAVE");
    if (await run("save", () => authService.saveSignUpDetails(form))) router.push("/customer/home");
  };

  return (
    <div className="h-[100dvh] w-full bg-[#FFFBF7] flex items-center justify-center p-4 lg:p-8 overflow-hidden selection:bg-[#FC6B31] selection:text-white animate-in fade-in slide-in-from-bottom-2 duration-300 ease-out">
      <div className="w-full max-w-5xl h-full lg:h-auto lg:max-h-[720px] bg-white rounded-[28px] lg:rounded-[40px] shadow-sm lg:shadow-[0_20px_50px_rgba(0,0,0,0.06)] flex flex-col lg:flex-row border border-orange-100/60 overflow-hidden relative">
        
        {/* LEFT PANEL */}
        <div className="w-full lg:w-1/2 px-6 py-5 lg:p-12 flex flex-col h-full justify-between overflow-y-auto">
          
          {/* Header Title (35px) */}
          <div className="text-center shrink-0 pt-1">
            <h2 className="font-black text-gray-900 tracking-tight text-[35px] leading-tight">{TITLES[step]}</h2>
          </div>

          {/* Mobile Illustration & Subtext (16px) */}
          <div className="w-full flex flex-col items-center lg:hidden shrink-0 my-1">
            <div className="flex min-h-[150px] max-h-[210px] w-full justify-center items-center overflow-hidden mb-2">
              <Image src="/food_pack.png" alt="ChopnChop Food Pack" className="max-h-full w-auto max-w-[340px] object-contain drop-shadow-lg transform scale-115" width={340} height={210} />
            </div>
            <p className="text-gray-500 font-medium text-center text-[16px]">Join ChopnChop and get your favorite meals fast.</p>
          </div>

          {/* Desktop-only Subtext (16px) */}
          <div className="hidden lg:block text-center shrink-0">
            <p className="text-gray-500 font-medium text-[16px]">Join ChopnChop and get your favorite meals fast.</p>
          </div>

          {/* Form Fields */}
          <div className="w-full max-w-sm mx-auto shrink-0 space-y-2.5">
            {step === "DETAILS" && (
              <>
                <Notice text={error} />
                <form onSubmit={handleSubmit} className="space-y-2.5 w-full">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                      <User className="w-5 h-5" />
                    </div>
                    <input
                      type="text" required autoComplete="name" aria-label="Full Name" placeholder="Full Name"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      className="w-full pl-[48px] pr-4 py-2.5 lg:py-3.5 bg-white border border-gray-200 rounded-[18px] lg:rounded-[20px] text-[14px] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#FC6B31] focus:ring-1 focus:ring-[#FC6B31] transition-all shadow-sm"
                    />
                  </div>

                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                      <Mail className="w-5 h-5" />
                    </div>
                    <input
                      type="email" required autoComplete="email" aria-label="Email Address" placeholder="Email Address"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full pl-[48px] pr-4 py-2.5 lg:py-3.5 bg-white border border-gray-200 rounded-[18px] lg:rounded-[20px] text-[14px] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#FC6B31] focus:ring-1 focus:ring-[#FC6B31] transition-all shadow-sm"
                    />
                  </div>

                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                      <Phone className="w-5 h-5" />
                    </div>
                    <input
                      type="tel" required autoComplete="tel-national" aria-label="Phone Number" placeholder="Phone Number"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: formatPhone(e.target.value) })}
                      className="w-full pl-[48px] pr-4 py-2.5 lg:py-3.5 bg-white border border-gray-200 rounded-[18px] lg:rounded-[20px] text-[14px] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#FC6B31] focus:ring-1 focus:ring-[#FC6B31] transition-all shadow-sm"
                    />
                  </div>

                  <PinField label="4-Digit PIN" value={form.pin} onChange={(pin) => setForm({ ...form, pin })} />

                  <div className="pt-1">
                    <button type="submit" disabled={!!busy} className="w-full flex justify-center disabled:opacity-70 py-3.5 px-4 bg-[#FC6B31] hover:bg-orange-600 text-white font-extrabold rounded-[18px] lg:rounded-[20px] shadow-lg shadow-orange-500/30 transition-all text-[15px] tracking-wide active:scale-[0.98]">
                      {busy ? <Loader2 className="w-5 h-5 animate-spin" aria-label="Please wait" /> : "Sign Up"}
                    </button>
                  </div>
                </form>

                <div className="text-center pt-2">
                  <p className="text-gray-500 font-medium text-[16px]">
                    Already have an account? <Link href="/customer/login" className="font-extrabold text-[#FC6B31] hover:underline">Log In</Link>
                  </p>
                </div>
              </>
            )}

            {step === "CODE" && (
              <>
                <p className="text-center text-gray-500 font-medium text-[15px]">We sent a 6-digit code to {email}</p>
                <EmailCode email={email} onSignedIn={saveDetails} />
                <button type="button" onClick={() => setStep("DETAILS")} className="block mx-auto text-[14px] font-bold text-gray-500 hover:text-gray-800">
                  Change my details
                </button>
              </>
            )}

            {step === "SAVE" && (
              <>
                <Notice text={error && `Your account is ready, but we couldn't save your details. ${error}`} />
                <PrimaryButton onClick={saveDetails} isBusy={!error} className="w-full">Try again</PrimaryButton>
                {error && <Link href="/customer/home" className="block text-center text-[14px] font-bold text-gray-500">Continue without them</Link>}
              </>
            )}
          </div>

          <div className="shrink-0 h-1" />
        </div>

        {/* RIGHT PANEL: Desktop Ambient Illustration */}
        <div className="hidden lg:flex lg:w-1/2 bg-[#FDF7F2] p-8 items-center justify-center relative overflow-hidden border-l border-orange-100/50">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-50/50 to-amber-50/30 pointer-events-none" />
          <Image src="/food_pack.png" alt="ChopnChop Food Pack" className="w-full h-full max-h-[500px] object-contain relative z-10 drop-shadow-xl transform hover:scale-105 transition-transform duration-700" width={500} height={500} />
        </div>

      </div>
    </div>
  );
}

/** Waits for the browser, because a guest's email comes from its storage. */
export default function SignupPage() {
  return useMounted() ? <SignupForm /> : null;
}
