"use client";

import { Mail, PhoneCall } from "lucide-react";
import { PageTitle } from "@/components/rider/common/PageTitle";
import { useVendorAuth } from "@/context/VendorAuthContext";
import { SUPPORT_EMAIL, SUPPORT_HOURS, SUPPORT_PHONE, SUPPORT_PHONE_LINK } from "@/lib/contact";

const FAQS = [
  { question: "How do I sell in a drop?", answer: "Open Drops, choose one of your meals and say how many you can cook. Customers can order it straight away, until orders close." },
  { question: "How do I know what to cook?", answer: "What to cook adds up every meal sold for a day. It is final once orders have closed." },
  { question: "How do I change my menu?", answer: "Open View Meals to edit your meals, or Add Meal for a new one." },
  { question: "When do I get my money?", answer: "Your share of an order moves to your available balance after it is delivered. You can follow it under Payout." },
];

export default function VendorSupportPage() {
  const { user } = useVendorAuth();
  const subject = encodeURIComponent(`Vendor support: ${user?.businessName ?? ""}`);
  const contacts = [
    { icon: PhoneCall, title: "Call us", text: SUPPORT_PHONE, href: SUPPORT_PHONE_LINK, note: SUPPORT_HOURS },
    { icon: Mail, title: "Email us", text: SUPPORT_EMAIL, href: `mailto:${SUPPORT_EMAIL}?subject=${subject}`, note: "Please add the order or drop it is about." },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageTitle title="Help & Support" />
      <div className="grid sm:grid-cols-2 gap-4">
        {contacts.map(({ icon: Icon, title, text, href, note }) => (
          <a key={title} href={href} className="admin-card p-6 flex flex-col items-center text-center gap-1 hover:border-[#FC6B31] transition-colors">
            <Icon className="w-8 h-8 mb-2 text-[#FC6B31]" aria-hidden="true" />
            <span className="font-semibold text-gray-900 dark:text-white">{title}</span>
            <span className="text-sm font-medium text-[#c9480f] dark:text-orange-400 break-all">{text}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">{note}</span>
          </a>
        ))}
      </div>
      <section className="admin-card p-6 space-y-3">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Common questions</h2>
        {FAQS.map(({ question, answer }) => (
          <details key={question} className="border border-gray-200 dark:border-gray-800 rounded-lg px-4 py-3 text-sm">
            <summary className="cursor-pointer font-medium text-gray-900 dark:text-white">{question}</summary>
            <p className="mt-2 text-gray-600 dark:text-gray-400">{answer}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
