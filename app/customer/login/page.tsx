"use client";

import { useState, useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Mail, ArrowRight, ArrowLeft, Loader2, Sparkles, EyeOff, Eye } from "lucide-react";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { CodeBoxes } from "@/components/customer/auth/CodeBoxes";
import { EmailCode } from "@/components/customer/auth/EmailCode";
import { PinForm } from "@/components/customer/auth/PinForm";
import { Notice } from "@/components/rider/common/Notice";
import { NO_CONNECTION, useAction } from "@/hooks/useAction";
import { useMounted } from "@/hooks/useMounted";
import { authService } from "@/services/customer/auth.service";
import { useCartStore } from "@/store/useCartStore";

type AuthStep = "EMAIL" | "PIN" | "OTP" | "NEW_PIN";

const TITLES: Record<AuthStep, string> = { EMAIL: "Welcome", PIN: "Enter PIN", OTP: "Verify Email", NEW_PIN: "Create a PIN" };

/** Google refuses the button without it, so then there is none. */
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

function LoginContent() {
  const router = useRouter();
  const clearCart = useCartStore((state) => state.clearCart);
  const { busy, error, setError, run } = useAction(NO_CONNECTION);

  const [step, setStep] = useState<AuthStep>("EMAIL");
  const [typedEmail, setTypedEmail] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const email = typedEmail.trim();

  const googleWrapperRef = useRef<HTMLDivElement>(null);
  const [googleBtnWidth, setGoogleBtnWidth] = useState<number>(384);

  // Popup sign-in is unreliable in the installed app, so it uses a redirect there
  const isStandalonePwa = useMounted() && (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true);

  const goHome = () => {
    clearCart();
    router.push("/customer/home");
  };

  const backToEmail = () => {
    setStep("EMAIL");
    setPin("");
    setError("");
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let hasPin = false;
    const isReady = await run("email", async () => {
      ({ hasPin } = await authService.check(email));
      if (!hasPin) await authService.sendCode(email);
    });
    if (isReady) setStep(hasPin ? "PIN" : "OTP");
  };

  const handlePinSubmit = async (typedPin: string) => {
    if (await run("pin", () => authService.signInWithPin(email, typedPin))) goHome();
    else setPin("");
  };

  const handleGoogle = async (idToken: string) => {
    if (await run("google", () => authService.signInWithGoogle(idToken))) goHome();
  };

  useLayoutEffect(() => {
    const updateWidth = () => {
      if (googleWrapperRef.current) {
        const measured = googleWrapperRef.current.offsetWidth;
        const capped = Math.min(measured > 0 ? measured : 384, 384);
        setGoogleBtnWidth(capped);
      }
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  return (
    <div className="h-[100dvh] w-full bg-[#FFFBF7] flex items-center justify-center p-4 lg:p-8 overflow-hidden selection:bg-[#FC6B31] selection:text-white animate-in fade-in slide-in-from-bottom-2 duration-300 ease-out">
      <div className="w-full max-w-5xl h-full lg:h-auto lg:max-h-[720px] bg-white rounded-[28px] lg:rounded-[40px] shadow-sm lg:shadow-[0_20px_50px_rgba(0,0,0,0.06)] flex flex-col lg:flex-row border border-orange-100/60 overflow-hidden relative">
        
        {/* LEFT PANEL */}
        <div className="w-full lg:w-1/2 px-6 py-5 lg:p-12 flex flex-col h-full justify-between overflow-y-auto relative">
          
          {(step === "PIN" || step === "OTP") && (
            <button
              type="button"
              onClick={backToEmail}
              className="absolute top-6 left-6 lg:top-8 lg:left-8 p-2 rounded-full bg-gray-50 text-gray-500 hover:bg-gray-100 transition-colors z-20"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          <div className="text-center shrink-0 pt-8 lg:pt-4">
            <h1 className="font-black text-gray-900 tracking-tight text-[32px] lg:text-[35px] leading-tight">{TITLES[step]}</h1>
          </div>

          <div className="w-full flex flex-col items-center lg:hidden shrink-0 my-2">
            <div className="relative h-[190px] w-full overflow-hidden mb-2">
              <Image 
                src={step === "EMAIL" ? "/CNC-bowl%20of%20jolof%20rice%20chicken%20plantain.png" : "/food_pack.png"} 
                alt="ChopnChop Illustration" 
                fill
                priority
                sizes="(max-width: 1024px) 340px, 100vw"
                className="object-contain drop-shadow-md transition-all duration-300" 
              />
            </div>
          </div>

          <div className="text-center shrink-0 mb-6 lg:mb-8">
            <p className="text-gray-500 font-medium text-[15px] lg:text-[16px] px-4">
              {step === "EMAIL" && "Enter your email to log in or create a new account."}
              {step === "PIN" && `Welcome back! Enter your 4-digit PIN for ${email}`}
              {step === "OTP" && `We sent a 6-digit code to ${email}`}
              {step === "NEW_PIN" && "You're signed in. With a PIN you don't need a code from your email the next time."}
            </p>
          </div>

          <div className="w-full max-w-sm mx-auto shrink-0 space-y-4">
            
            <Notice text={error} />

            {/* STEP 1: EMAIL & GOOGLE */}
            {step === "EMAIL" && (
              <form onSubmit={handleEmailSubmit} className="space-y-4 w-full animate-in slide-in-from-right-4 duration-300">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    type="email" required autoComplete="email" aria-label="Email Address" placeholder="Email Address"
                    value={typedEmail}
                    onChange={(e) => setTypedEmail(e.target.value)}
                    className="w-full pl-[48px] pr-4 py-3.5 bg-white border border-gray-200 rounded-[18px] lg:rounded-[20px] text-[15px] font-medium text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#FC6B31] focus:ring-1 focus:ring-[#FC6B31] transition-all shadow-sm"
                  />
                </div>

                <button disabled={!!busy} type="submit" className="w-full py-3.5 px-4 bg-[#FC6B31] hover:bg-orange-600 text-white font-extrabold rounded-[18px] lg:rounded-[20px] shadow-lg shadow-orange-500/30 transition-all text-[15px] tracking-wide active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70">
                  {busy === "email" ? <Loader2 className="w-5 h-5 animate-spin" aria-label="Please wait" /> : <>Continue <ArrowRight className="w-4 h-4" /></>}
                </button>

                {GOOGLE_CLIENT_ID && (
                  <div className="pt-4 flex flex-col gap-3">
                    <div className="relative flex items-center py-2">
                      <div className="flex-grow border-t border-gray-100"></div>
                      <span className="flex-shrink-0 mx-4 text-gray-400 text-xs font-bold uppercase tracking-wider">Or</span>
                      <div className="flex-grow border-t border-gray-100"></div>
                    </div>
                    <div ref={googleWrapperRef} className="w-full flex justify-center hover:opacity-90 transition-opacity">
                      <GoogleLogin
                        onSuccess={(credentialResponse) => {
                          if (credentialResponse.credential) void handleGoogle(credentialResponse.credential);
                        }}
                        onError={() => setError("Google login failed. Please try again.")}
                        shape="pill"
                        size="large"
                        width={googleBtnWidth}
                        logo_alignment="center"
                        text="continue_with"
                        ux_mode={isStandalonePwa ? "redirect" : "popup"}
                      />
                    </div>
                  </div>
                )}

                <p className="text-center text-[14px] font-medium text-gray-500">
                  New here? <Link href="/customer/signup" className="font-extrabold text-[#FC6B31] hover:underline">Create an account</Link>
                </p>
              </form>
            )}

           {/* STEP 2A: PIN */}
            {step === "PIN" && (
              <form onSubmit={(e) => { e.preventDefault(); void handlePinSubmit(pin); }} className="space-y-6 w-full animate-in slide-in-from-right-4 duration-300">
                <div className="space-y-4">
                  <CodeBoxes label="4-digit PIN" length={4} value={pin} onChange={setPin} onComplete={handlePinSubmit} isHidden={!showPin} />

                  <div className="flex justify-center">
                    <button 
                      type="button" 
                      onClick={() => setShowPin(!showPin)} 
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors py-1 px-3 rounded-full bg-gray-50 dark:bg-zinc-800 border border-gray-100 dark:border-zinc-700"
                    >
                      {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{showPin ? "Hide PIN" : "Show PIN"}</span>
                    </button>
                  </div>
                </div>

                <div className="flex justify-center pt-1">
                  <button type="button" onClick={() => router.push("/customer/forgot-pin")} className="text-[13px] font-extrabold text-[#FC6B31] hover:underline">
                    Forgot PIN?
                  </button>
                </div>

                <button disabled={!!busy || pin.length !== 4} type="submit" className="w-full py-3.5 px-4 bg-[#FC6B31] hover:bg-orange-600 text-white font-extrabold rounded-[18px] lg:rounded-[20px] shadow-lg shadow-orange-500/30 transition-all text-[15px] tracking-wide active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70">
                  {busy === "pin" ? <Loader2 className="w-5 h-5 animate-spin" aria-label="Please wait" /> : "Secure Log In"}
                </button>
              </form>
            )}
            
            {/* STEP 2B: CODE FROM THE EMAIL */}
            {step === "OTP" && <EmailCode email={email} onSignedIn={() => { clearCart(); setStep("NEW_PIN"); }} />}

            {/* STEP 3: ONLY FOR CUSTOMERS WITHOUT A PIN */}
            {step === "NEW_PIN" && <PinForm hasPin={false} cancelLabel="Not now" onCancel={goHome} onSaved={goHome} />}

          </div>

          <div className="shrink-0 h-1 hidden lg:block" />
        </div>

        {/* RIGHT PANEL: Desktop Ambient Illustration */}
        <div className="hidden lg:flex lg:w-1/2 bg-[#FDF7F2] p-8 items-center justify-center relative overflow-hidden border-l border-orange-100/50">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-50/50 to-amber-50/30 pointer-events-none" />
          
          <Image 
            src="/CNC-man%20riding%20bike.png" 
            alt="ChopnChop Rider Delivery" 
            width={500}
            height={500}
            priority
            className="w-full h-full max-h-[500px] object-contain relative z-10 drop-shadow-xl transform hover:scale-105 transition-transform duration-700" 
          />
          
          <div className="absolute bottom-10 left-0 w-full flex justify-center z-20">
            <div className="bg-white/80 backdrop-blur-md px-6 py-3 rounded-full shadow-lg border border-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FC6B31]" />
              <span className="text-[13px] font-extrabold text-gray-800">Fast, scheduled, and reliable drops.</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    GOOGLE_CLIENT_ID
      ? <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}><LoginContent /></GoogleOAuthProvider>
      : <LoginContent />
  );
}