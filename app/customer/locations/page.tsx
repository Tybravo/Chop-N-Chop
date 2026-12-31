"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AddressBook } from "@/components/customer/address/AddressBook";
import { HubList } from "@/components/customer/address/HubList";

export default function LocationsPage() {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-gray-50 px-4 pb-[112px] pt-4 dark:bg-zinc-950 md:pb-16">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between pt-2">
        <button type="button" onClick={() => router.back()} aria-label="Go back"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-100 bg-white text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC6B31] dark:border-zinc-800 dark:bg-zinc-900 dark:text-gray-300 dark:hover:bg-zinc-800">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="min-w-0 truncate px-2 text-lg font-extrabold text-gray-900 dark:text-white">Addresses & Hubs</h1>
        <div className="w-11" aria-hidden="true" />
      </header>
      <main className="mx-auto mt-6 w-full max-w-3xl space-y-8">
        <section className="space-y-3">
          <h2 className="text-[17px] font-extrabold text-gray-900 dark:text-white">Your addresses</h2>
          <AddressBook />
        </section>
        <section className="space-y-3">
          <h2 className="text-[17px] font-extrabold text-gray-900 dark:text-white">Our hubs</h2>
          <HubList />
        </section>
      </main>
    </div>
  );
}
