"use client";

import Link from "next/link";
import { ArrowRight, Clock, MapPin, ShieldAlert, ShieldCheck } from "lucide-react";
import { Notice } from "@/components/rider/common/Notice";
import { useRiderAuth } from "@/context/RiderAuthContext";
import { useAction } from "@/hooks/useAction";
import { profileService } from "@/services/rider/profile.service";
import { RiderProfile } from "@/types/rider";

function stepFor(rider: RiderProfile) {
  switch (rider.status) {
    case "SUSPENDED":
      return { icon: ShieldAlert, title: "Your account is suspended", text: "You can't take batches for now. Please contact ChopnChop support." };
    case "UNVERIFIED":
      return rider.identityDocumentUrl
        ? { icon: ShieldAlert, title: "We need something else from you", text: "Your verification wasn't approved. We emailed you the reason. Please correct it and send it again.", href: "/rider/verification", action: "Update verification" }
        : { icon: ShieldCheck, title: "Verify your account", text: "Add your documents and next of kin. You can go online once we've approved them.", href: "/rider/verification", action: "Start verification" };
    case "PENDING_APPROVAL":
      return { icon: Clock, title: "We're reviewing your documents", text: "We'll email you as soon as it's done. You can't go online until then." };
    default:
      return rider.zoneId
        ? null
        : { icon: MapPin, title: "Choose your delivery area", text: "You'll be offered the batches in this area.", href: "/rider/profile#area", action: "Choose area" };
  }
}

/** The one thing that stops the rider from working, or the switch to go online. */
export function NextStep({ rider }: { rider: RiderProfile }) {
  const { refresh } = useRiderAuth();
  const { busy, error, setError, run } = useAction();
  const step = stepFor(rider);

  if (step) {
    const Icon = step.icon;
    return (
      <section className="admin-card p-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <Icon className="w-10 h-10 text-[#FC6B31] shrink-0" />
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{step.title}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{step.text}</p>
        </div>
        {step.href && (
          <Link href={step.href} className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-medium text-white bg-[#FC6B31] hover:bg-[#e35014] transition-colors">
            {step.action} <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </section>
    );
  }

  const isOnDelivery = rider.status === "ON_DELIVERY" || rider.status === "BUSY";
  const isOnline = rider.status === "ONLINE" || isOnDelivery;
  const toggle = async () => {
    await run("status", profileService.toggleOnline);
    await refresh();
  };

  return (
    <section className="admin-card p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isOnDelivery ? "You're on a delivery" : isOnline ? "You're online" : "You're offline"}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {isOnDelivery ? "You can go offline once your batch is finished." : isOnline ? "You can be given batches." : "Go online when you're ready to work."}
            {" "}Your area: <Link href="/rider/profile#area" className="font-medium text-[#FC6B31] hover:text-[#e35014]">{rider.zoneName ?? "not known"}</Link>
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isOnline}
          aria-label="Online"
          onClick={toggle}
          disabled={isOnDelivery || !!busy}
          className={`relative w-16 h-9 rounded-full shrink-0 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FC6B31] disabled:opacity-60 ${isOnline ? "bg-green-500" : "bg-gray-300 dark:bg-gray-700"}`}
        >
          <span className={`absolute top-1 left-1 w-7 h-7 rounded-full bg-white shadow transition-transform ${isOnline ? "translate-x-7" : ""}`} />
        </button>
      </div>
      <Notice text={error} onClose={() => setError("")} />
    </section>
  );
}
