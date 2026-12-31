"use client";

import { useCallback, useEffect, useState, Suspense } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ShieldCheck, Loader2, Tag, ChevronRight, Smartphone, Mail } from "lucide-react";
import { orderableOf, useCartStore } from "@/store/useCartStore";
import { useOrderContext } from "@/store/useOrderContext";
import { WelcomeBack } from "@/components/customer/auth/WelcomeBack";
import { customerApiClient, customerSession } from "@/lib/api/customerApiClient";
import { formatPhone, isPhone } from "@/lib/phone";
import { canOrder, currentWindow, toWindows, type DeliveryWindow } from "@/lib/delivery-windows";
import { getLatestDrops } from "@/services/customer/menu.service";
import { toResolvedZone, zoneService } from "@/services/customer/zone.service";
import { AddressFields, type DeliveryAddress } from "@/components/customer/checkout/AddressFields";
import { WindowBar } from "@/components/customer/delivery/WindowBar";
import { WindowOptions } from "@/components/customer/delivery/WindowOptions";
import { PriceLines } from "@/components/customer/PriceLines";
import { VendorGroups } from "@/components/customer/VendorGroups";
import {
  applyPromo, canStillBePaid, CheckoutError, errorMessage, isPaymentConfirmed, markOrderPaid, removePromo, rememberOrder, startPayment, syncCart,
  type ServerCart, type StartedPayment,
} from "@/services/customer/checkout.service";
import { addressService } from "@/services/customer/address.service";
import { openPaymentWindow } from "@/services/customer/paystack.service";

const NOT_PAID = "Your payment didn't go through, so the order isn't confirmed. Your cart is still here, and you can try again.";
const NOT_CHECKED = "We couldn't check your payment yet. If money left your account, please don't pay again: you'll get a confirmation by email once it arrives.";
const clockTime = (moment: number) => new Date(moment).toLocaleTimeString("en-US", { timeZone: "Africa/Lagos", hour: "numeric", minute: "2-digit" });
const TRANSFER_CHECKS = 24;
const TRANSFER_CHECK_MS = 5_000;

function Notice({ text }: { text: string }) {
  return (
    <p role="alert" className="rounded-2xl bg-red-50 dark:bg-red-950 border border-red-100 dark:border-red-900 px-4 py-3 text-[13px] font-medium text-red-600 dark:text-red-400">
      {text}
    </p>
  );
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items: cartItems, serverCart, setServerCart, clearCart } = useCartStore();
  const { resolvedZone, setResolvedZone, deliveryWindow, setDeliveryWindow, deliveryAddress, setDeliveryAddress } = useOrderContext();
  const orderable = orderableOf(cartItems);

  // ==========================================
  // 1. STATE DECLARATIONS
  // ==========================================
  const [view, setView] = useState<"contact" | "review">("contact");
  const [notice, setNotice] = useState<string | null>(null);

  // Guests can check out too; signed-in customers get their details filled in.
  const [isGuest, setIsGuest] = useState(() => !customerSession.exists());
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
  /** The door isn't remembered for the next order: that one may go to another address. */
  const [address, setAddress] = useState<DeliveryAddress>({ address: deliveryAddress, door: null, saveAs: "" });

  const [cart, setCart] = useState<ServerCart | null>(null);
  const [windows, setWindows] = useState<DeliveryWindow[]>([]);
  const [promoCode, setPromoCode] = useState("");

  const [isLoadingReview, setIsLoadingReview] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checking, setChecking] = useState<"payment" | "transfer" | null>(() => searchParams.get("reference") ? "payment" : null);
  /** The order waiting for its payment. Kept when the payment window is closed, so paying again continues it. */
  const [payment, setPayment] = useState<StartedPayment | null>(null);

  // ==========================================
  // 2. LOADING
  // ==========================================
  const fillInProfile = useCallback(async () => {
    if (!customerSession.exists()) return;
    try {
      const profile = (await customerApiClient.get("/api/v1/user/profile")).data || {};
      setPhoneNumber((prev) => prev || formatPhone(profile.phone || profile.phoneNumber || ""));
      setEmail((prev) => prev || profile.email || "");
      setFirstName((prev) => prev || profile.firstName || "");
      setLastName((prev) => prev || profile.lastName || "");
    } catch {
      // The order would be refused without a session, so it continues as a guest's
      if (customerSession.exists()) return;
      setIsGuest(true);
      setNotice("You've been signed out, so this order continues without your account.");
    }
  }, []);

  useEffect(() => {
    void fillInProfile();
  }, [fillInProfile]);

  const continueSignedIn = () => {
    setIsGuest(false);
    setNotice(null);
    setServerCart(null); // The one so far belongs to a guest
    void fillInProfile();
  };

  const finishIfPaid = useCallback(async (paidReference: string): Promise<boolean> => {
    if (!(await isPaymentConfirmed(paidReference))) return false;
    markOrderPaid(paidReference);
    clearCart();
    router.replace(`/customer/success?reference=${encodeURIComponent(paidReference)}`);
    return true;
  }, [clearCart, router]);

  // Customers who paid outside the payment window, for example from a link, are sent here by Paystack
  const reference = searchParams.get("reference");
  useEffect(() => {
    if (!reference) return;
    const verifyPayment = async () => {
      try {
        if (await finishIfPaid(reference)) return;
        setNotice(NOT_PAID);
      } catch {
        setNotice(NOT_CHECKED);
      }
      setChecking(null);
    };
    verifyPayment();
  }, [reference, finishIfPaid]);

  // ==========================================
  // 3. COMPUTED VARIABLES & HANDLERS
  // ==========================================
  const isValidPhone = isPhone(phoneNumber);
  const chosenWindow = currentWindow(windows, deliveryWindow);
  const subtotal = cart?.items.reduce((sum, line) => sum + line.totalPrice, 0) ?? 0;
  const discount = cart?.discountAmount ?? 0;
  const packaging = cart?.packagingFee ?? 0;
  const deliveryFee = resolvedZone?.deliveryFee ?? 0;
  const total = (cart?.totalAmount ?? 0) + deliveryFee;
  /** The delivery fee depends on how busy the area is, so the order can cost more than was shown. */
  const changedPayment = payment && payment.amount !== total ? payment : null;

  const updateCart = (updated: ServerCart) => {
    setCart(updated);
    setServerCart(updated);
  };

  const handleReview = async () => {
    setNotice(null);
    if (!cartItems.length) return setNotice("Your cart is empty.");
    if (!resolvedZone) return setNotice("Please choose your delivery area.");
    if (!address.address.trim()) return setNotice("Please enter your delivery address.");
    if (isGuest && (!firstName.trim() || !lastName.trim() || !email.trim())) {
      return setNotice("Please enter your first name, last name and email to continue as a guest.");
    }

    setIsLoadingReview(true);
    try {
      const zone = await zoneService.getZoneById(resolvedZone.zoneId);
      if (!zone.hubId) throw new CheckoutError("We don't deliver to this area at the moment.");
      const found = toWindows(await getLatestDrops(), orderable);
      if (!found.some(canOrder)) {
        throw new CheckoutError("This drop no longer takes orders. Please look at the menu for other drops.");
      }

      updateCart(await syncCart(cartItems, zone.hubId, serverCart));
      setResolvedZone(toResolvedZone(zone));
      setWindows(found);
      setDeliveryAddress(address.address);
      if (address.saveAs.trim()) {
        await addressService.add({ label: address.saveAs, address: address.address, zoneId: zone.id, location: address.door })
          .then(() => setAddress({ ...address, saveAs: "" }))
          // The order can go on without it
          .catch((error) => console.error("Failed to save the address", error));
      }
      setPayment(null);
      setView("review");
      window.scrollTo(0, 0);
    } catch (error) {
      setNotice(errorMessage(error, "We couldn't prepare your order. Please try again."));
    } finally {
      setIsLoadingReview(false);
    }
  };

  const handlePromo = async (change: () => Promise<ServerCart>) => {
    setNotice(null);
    setPayment(null);
    setIsProcessing(true);
    try {
      updateCart(await change());
      setPromoCode("");
    } catch (error) {
      setNotice(errorMessage(error, "This promo code can't be used."));
    } finally {
      setIsProcessing(false);
    }
  };

  /** Looks for a transfer that the bank is still sending. */
  const waitForTransfer = async (transferReference: string) => {
    for (let check = 0; check < TRANSFER_CHECKS; check++) {
      await new Promise((resolve) => setTimeout(resolve, TRANSFER_CHECK_MS));
      // One failed check says nothing: the connection may be back for the next one
      if (await finishIfPaid(transferReference).catch(() => false)) return true;
    }
    return false;
  };

  const pay = async (started: StartedPayment) => {
    setIsProcessing(true);
    let result;
    try {
      result = await openPaymentWindow(started.accessCode);
    } catch (error) {
      console.error("The payment window failed", error);
      setNotice("The payment window couldn't open. Please check your connection and try again.");
      setIsProcessing(false);
      return;
    }

    try {
      if (result === "paid" || result === "transfer-pending") setChecking(result === "paid" ? "payment" : "transfer");
      // Also asked after closing, because the customer may have paid by transfer before
      if (await finishIfPaid(started.reference)) return;
      if (result === "transfer-pending") {
        if (await waitForTransfer(started.reference)) return;
        setNotice("Your transfer hasn't arrived yet. Please don't pay again: you'll get a confirmation by email once it does.");
      } else if (result === "refused") {
        setPayment(null);
        setNotice("This payment can't be opened anymore. Tap Pay to start a new one.");
      } else {
        setNotice(result === "closed" ? `You haven't paid yet. We keep your meals until ${clockTime(started.payBefore)}: tap Pay to continue.` : NOT_PAID);
      }
    } catch {
      setNotice(NOT_CHECKED);
    }
    setChecking(null);
    setIsProcessing(false);
  };

  const handlePay = async () => {
    setNotice(null);
    if (payment && canStillBePaid(payment)) return pay(payment);
    if (!cart || !resolvedZone) return;
    if (!chosenWindow) return setNotice("Please choose a delivery time.");

    setIsProcessing(true);
    try {
      const fullAddress = address.address.trim() + (deliveryNote.trim() ? ` (${deliveryNote.trim()})` : "");
      const started = await startPayment({
        cart,
        zoneId: resolvedZone.zoneId,
        dropMenuId: chosenWindow.drop.id,
        dropSlotId: chosenWindow.slot?.id,
        address: fullAddress,
        location: address.door ?? undefined,
        phone: phoneNumber,
        guest: isGuest ? { firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim() } : undefined,
      });
      rememberOrder({
        orderId: started.orderId,
        reference: started.reference,
        createdAt: new Date().toISOString(),
        items: cart.items.map((line) => {
          const meal = cartItems.find((item) => item.id === line.scheduledItemId);
          return { name: line.name, quantity: line.peopleCount, price: line.totalPrice / line.peopleCount, vendorName: meal?.vendor, dishId: meal?.dishId };
        }),
        subtotal,
        packaging,
        discount,
        deliveryFee: started.amount - cart.totalAmount,
        total: started.amount,
        address: fullAddress,
        phone: phoneNumber,
        email: email.trim(),
        isGuest,
      });
      setPayment(started);
      if (started.amount === total) return pay(started);
      // Costs something else than was shown, so the customer has to agree first
      setIsProcessing(false);
    } catch (error) {
      setNotice(errorMessage(error, "We couldn't start your payment. Please try again."));
      setIsProcessing(false);
    }
  };

  // ==========================================
  // VIEW: FULL SCREEN VERIFICATION LOADER
  // ==========================================
  if (checking) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-zinc-950 flex flex-col items-center justify-center p-6 space-y-6">
        <div className="w-16 h-16 bg-white dark:bg-zinc-900 rounded-2xl flex items-center justify-center shadow-xl shadow-orange-500/10">
          <Loader2 className="w-8 h-8 text-[#FC6B31] animate-spin" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{checking === "transfer" ? "Waiting for Your Transfer" : "Checking Your Payment"}</h2>
          <p className="text-sm font-medium text-gray-500">{checking === "transfer" ? "Banks can take a few minutes. Please keep this page open." : "Please wait while we confirm it."}</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 1: DELIVERY & CONTACT DETAILS
  // ==========================================
  if (view === "contact") {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-zinc-950 pb-36 overflow-x-hidden animate-in fade-in duration-300">
        <header className="sticky top-0 z-50 bg-[#F8F9FA]/90 dark:bg-zinc-950/90 backdrop-blur-md px-5 py-4 flex items-center justify-between">
          <button onClick={() => router.back()} className="w-11 h-11 flex items-center justify-center bg-white dark:bg-zinc-900 rounded-full shadow-sm text-gray-900 dark:text-white">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-center flex flex-col">
            <h1 className="text-[18px] font-bold text-gray-900 dark:text-white leading-tight">Checkout</h1>
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Step 1 of 2</span>
          </div>
          
          <div className="w-11" aria-hidden="true" />
        </header>

        <div className="px-5 md:px-8 max-w-3xl mx-auto pt-4 space-y-6">
          {orderable && <WindowBar within={orderable} />}

          {/* DELIVERY ADDRESS */}
          <div className="bg-white dark:bg-zinc-900 rounded-[28px] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-gray-100 dark:border-zinc-800 space-y-4">
            <h2 className="font-bold text-[16px] text-gray-900 dark:text-white pl-1">Delivery Address</h2>
            <AddressFields key={isGuest ? "guest" : "account"} value={address} onChange={setAddress} />
            <div>
              <label className="block text-[13px] font-bold text-gray-700 dark:text-gray-300 mb-1.5 ml-1">
                Delivery Note <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <textarea
                value={deliveryNote}
                onChange={(e) => setDeliveryNote(e.target.value)}
                placeholder="Gate code, landmark, or special instructions"
                rows={2}
                maxLength={90}
                className="w-full bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-xl px-4 py-3.5 text-[14px] text-gray-900 dark:text-white focus:outline-none focus:border-[#FC6B31] transition-colors resize-none" 
              />
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-[28px] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-gray-100 dark:border-zinc-800">
            <h2 className="font-bold text-[16px] text-gray-900 dark:text-white mb-4 pl-1">Contact Information</h2>
            <div className="space-y-4">
              {isGuest && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[13px] font-bold text-gray-700 dark:text-gray-300 mb-1.5 ml-1">First Name <span className="text-red-500">*</span></label>
                    <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First name"
                      className="w-full bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-xl px-4 py-3.5 text-[14px] text-gray-900 dark:text-white focus:outline-none focus:border-[#FC6B31]" />
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-gray-700 dark:text-gray-300 mb-1.5 ml-1">Last Name <span className="text-red-500">*</span></label>
                    <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last name"
                      className="w-full bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-xl px-4 py-3.5 text-[14px] text-gray-900 dark:text-white focus:outline-none focus:border-[#FC6B31]" />
                  </div>
                </div>
              )}
              <div>
                <div className="flex justify-between items-end mb-1.5 ml-1">
                  <label className="block text-[13px] font-bold text-gray-700 dark:text-gray-300">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  {phoneNumber.length > 0 && (
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${isValidPhone ? 'text-emerald-500' : 'text-red-400'}`}>
                      {isValidPhone ? 'Valid' : 'Invalid'}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Smartphone className={`h-4 w-4 transition-colors ${isValidPhone ? 'text-emerald-500' : 'text-gray-400'}`} />
                  </div>
                  <input 
                    type="tel" 
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(formatPhone(e.target.value))}
                    placeholder="0800 000 0000"
                    className={`w-full bg-gray-50 dark:bg-zinc-800/50 border rounded-xl pl-11 pr-4 py-3.5 text-[14px] font-mono text-gray-900 dark:text-white focus:outline-none transition-colors ${
                      phoneNumber && !isValidPhone 
                        ? 'border-red-300 focus:border-red-500 dark:border-red-900/50' 
                        : 'border-gray-200 dark:border-zinc-700 focus:border-[#FC6B31] dark:focus:border-[#FC6B31]'
                    }`}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-bold text-gray-700 dark:text-gray-300 mb-1.5 ml-1">
                  Email Address {isGuest ? <span className="text-red-500">*</span> : <span className="text-gray-400 font-normal">(Optional)</span>}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-gray-400" />
                  </div>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-xl pl-11 pr-4 py-3.5 text-[14px] text-gray-900 dark:text-white focus:outline-none focus:border-[#FC6B31] transition-colors"
                  />
                </div>
              </div>
              {isGuest && <WelcomeBack email={email.trim()} onSignedIn={continueSignedIn} />}
            </div>
          </div>

        </div>

        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#F8F9FA] via-[#F8F9FA] to-transparent dark:from-zinc-950 dark:via-zinc-950 pb-safe-offset-4 z-[200]">
          <div className="max-w-3xl mx-auto space-y-3">
            {notice && <Notice text={notice} />}
            <button 
              onClick={handleReview}
              disabled={!isValidPhone || isLoadingReview}
              className="w-full bg-black dark:bg-white text-white dark:text-black py-4.5 rounded-[18px] font-bold text-[17px] flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all shadow-xl shadow-black/10 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoadingReview ? <><Loader2 className="w-5 h-5 animate-spin" /> Checking your cart...</> : "Continue to Payment"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 2: DELIVERY TIME, SUMMARY & PAYMENT
  // ==========================================
  const shownFee = changedPayment && cart ? changedPayment.amount - cart.totalAmount : deliveryFee;
  const shownTotal = changedPayment?.amount ?? total;

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-zinc-950 pb-36 overflow-x-hidden animate-in slide-in-from-right-4 duration-300">
      <header className="sticky top-0 z-50 bg-[#F8F9FA]/90 dark:bg-zinc-950/90 backdrop-blur-md px-5 py-4 flex items-center justify-between">
        <button onClick={() => { setNotice(null); setView("contact"); }} aria-label="Go back" className="w-11 h-11 flex items-center justify-center bg-white dark:bg-zinc-900 rounded-full shadow-sm text-gray-900 dark:text-white">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-center flex flex-col">
          <h1 className="text-[18px] font-bold text-gray-900 dark:text-white leading-tight">Review & Pay</h1>
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Step 2 of 2</span>
        </div>
        <div className="w-11" aria-hidden="true" />
      </header>

      <div className="px-5 md:px-8 max-w-3xl mx-auto pt-4 space-y-6">
        <fieldset className="bg-white dark:bg-zinc-900 rounded-[28px] p-5 shadow-sm border border-gray-100 dark:border-zinc-800 space-y-2">
          <legend className="sr-only">Delivery time</legend>
          <p className="font-bold text-[15px] text-gray-900 dark:text-white pb-1" aria-hidden="true">Delivery Time</p>
          <WindowOptions
            windows={windows}
            selectedId={chosenWindow?.id}
            disabled={Boolean(changedPayment)}
            onSelect={(window) => { setDeliveryWindow(window.id); setPayment(null); }}
          />
        </fieldset>

        <div className="bg-white dark:bg-zinc-900 rounded-[28px] p-4 shadow-sm border border-gray-100 dark:border-zinc-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[15px] text-gray-900 dark:text-white flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#FC6B31]" /> Promo Code
            </span>
            {!isGuest && (
              <button onClick={() => router.push('/customer/promos')} className="text-[12px] font-bold text-[#FC6B31] hover:underline flex items-center gap-1">
                View rewards <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {isGuest ? (
            <p className="text-[13px] text-gray-500">Sign in to use a promo code.</p>
          ) : cart?.appliedPromoCode ? (
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-bold text-emerald-600">{cart.appliedPromoCode} applied</span>
              <button onClick={() => handlePromo(() => removePromo(cart.id))} disabled={isProcessing} className="font-bold text-[#FC6B31] hover:underline">Remove</button>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); if (cart && promoCode.trim()) handlePromo(() => applyPromo(cart.id, promoCode.trim())); }} className="flex gap-2">
              <input type="text" aria-label="Promo code" placeholder="Enter code" value={promoCode} onChange={(e) => setPromoCode(e.target.value)} className="flex-1 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-[14px] font-medium text-gray-900 dark:text-white outline-none focus:border-[#FC6B31] transition-colors" />
              <button type="submit" disabled={isProcessing} className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-5 py-3 rounded-xl text-[14px] font-bold active:scale-95 transition-transform shrink-0">Apply</button>
            </form>
          )}
        </div>

        <div className="pt-2 pb-12 px-2">
          <h3 className="font-bold text-[18px] text-gray-900 dark:text-white mb-4">Order Summary</h3>
          <div className="space-y-5">
            <VendorGroups items={cart?.items ?? []} vendorOf={(line) => cartItems.find((item) => item.id === line.scheduledItemId)?.vendor}>
              {(line) => (
                <li key={line.id} className="flex items-start justify-between gap-3">
                  <Image src={cartItems.find((item) => item.id === line.scheduledItemId)?.imageUrl || "/hero-food-illustration.png"} alt="" className="w-10 h-10 shrink-0 rounded-lg object-cover bg-gray-100" width={40} height={40} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[13px] text-gray-900 dark:text-white">{line.name}</p>
                    <p className="text-[12px] text-gray-500 dark:text-gray-400">Qty: {line.peopleCount}</p>
                  </div>
                  <span className="font-bold text-[14px] text-gray-900 dark:text-white">₦{line.totalPrice.toLocaleString()}</span>
                </li>
              )}
            </VendorGroups>
            <PriceLines food={subtotal} packaging={packaging} discount={discount} deliveryLabel={`Delivery to ${resolvedZone?.zoneName}`} delivery={shownFee} total={shownTotal} />
            <p className="flex items-center gap-2 pt-3 text-[12px] text-gray-500">
              <ShieldCheck className="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400" />
              You pay right here by card, bank transfer or USSD, secured by Paystack.
            </p>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#F8F9FA] via-[#F8F9FA] to-transparent dark:from-zinc-950 dark:via-zinc-950 pb-safe-offset-4 z-[200]">
        <div className="max-w-3xl mx-auto space-y-3">
          {notice && <Notice text={notice} />}
          {changedPayment && !notice && (
            <Notice text={`Your area is busy right now, so delivery costs ₦${shownFee.toLocaleString()} instead of ₦${deliveryFee.toLocaleString()}. Your new total is ₦${shownTotal.toLocaleString()}. Tap Pay to agree, or go back.`} />
          )}
          <button
            onClick={handlePay}
            disabled={isProcessing}
            className="w-full bg-[#FC6B31] text-white py-4.5 rounded-[18px] font-bold text-[17px] flex items-center justify-center gap-2 hover:bg-orange-600 active:scale-[0.98] transition-all shadow-xl shadow-orange-500/25 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isProcessing ? <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</> : `Pay ₦${shownTotal.toLocaleString()}`}
          </button>
        </div>
      </div>
    </div>
  );
}

function CheckoutFallback() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-zinc-950 flex flex-col items-center justify-center p-6 space-y-6">
      <div className="w-16 h-16 bg-white dark:bg-zinc-900 rounded-2xl flex items-center justify-center shadow-xl shadow-orange-500/10">
        <Loader2 className="w-8 h-8 text-[#FC6B31] animate-spin" />
      </div>
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Loading Checkout</h2>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutFallback />}>
      <CheckoutContent />
    </Suspense>
  );
}
