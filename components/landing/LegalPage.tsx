import type { ReactNode } from "react";
import Footer from "@/components/landing/Footer";
import Navbar from "@/components/landing/Navbar";

const SUPPORT_EMAIL = "chopnchop.system@gmail.com";
const LINK = "font-semibold text-[#c9480f] underline underline-offset-4 hover:text-[#FF6633] dark:text-orange-400";

export function LegalPage({ title, updated, intro, children }: { title: string; updated: string; intro: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-background">
      <Navbar />
      <div className="flex flex-grow flex-col pt-[72px] md:pt-[90px]">
        <article className="mx-auto w-full max-w-[760px] flex-grow px-4 py-10 text-[16px] leading-relaxed text-[#555F66] md:py-16 dark:text-gray-300">
          <h1 className="mb-2 text-[34px] font-bold leading-tight tracking-tight text-[#3E3D42] md:text-5xl dark:text-white">{title}</h1>
          <p className="mb-6 text-[14px]">Last updated: {updated}</p>
          <p className="text-[17px]">{intro}</p>
          {children}
          <LegalSection title="Contact us">
            <p>
              Write to <a href={`mailto:${SUPPORT_EMAIL}`} className={LINK}>{SUPPORT_EMAIL}</a> or call{" "}
              <a href="tel:+2348172028728" className={LINK}>+234 817 202 8728</a>, Monday to Saturday, 8:00 AM to 5:00 PM.
            </p>
          </LegalSection>
        </article>
        <Footer />
      </div>
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-9 space-y-3">
      <h2 className="text-[21px] font-bold text-[#3E3D42] md:text-[24px] dark:text-white">{title}</h2>
      {children}
    </section>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-[#FF6633]">
      {items.map((item, index) => <li key={index}>{item}</li>)}
    </ul>
  );
}
