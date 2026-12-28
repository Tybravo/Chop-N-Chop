import type { Metadata } from "next";
import { LegalList, LegalPage, LegalSection } from "@/components/landing/LegalPage";

export const metadata: Metadata = {
  title: "Cookie Policy | Chop'n Chop",
  description: "What Chop'n Chop saves in your browser and how to remove it.",
};

export default function CookiePage() {
  return (
    <LegalPage
      title="Cookie Policy"
      updated="28 December 2026"
      intro="We save a few things in your browser so the site works. We don't use them for advertising, and we don't follow you across other sites."
    >
      <LegalSection title="What we save">
        <p>Most of it isn&apos;t in cookies but in your browser&apos;s own storage, which does a similar job:</p>
        <LegalList items={[
          "that you're signed in",
          "your cart, delivery area and chosen drop",
          "your favorites, addresses and orders, if you use the site without an account",
          "your profile picture and whether you like the light or dark look",
          "parts of the site itself, so it opens faster and can be installed on your phone",
        ]} />
      </LegalSection>
      <LegalSection title="Other companies">
        <p>Two companies can set cookies of their own when you use their part of the site:</p>
        <LegalList items={[
          "Paystack, when you pay, to keep the payment safe",
          "Google, when you sign in with your Google account",
        ]} />
        <p>Their own policies explain what they do with them.</p>
      </LegalSection>
      <LegalSection title="How to remove it">
        <p>You can delete all of this in your browser&apos;s settings, usually under privacy or site data. You&apos;ll then be signed out, and your cart and anything you saved without an account will be gone. If you block it, you can still look around, but you can&apos;t sign in or order.</p>
      </LegalSection>
      <LegalSection title="Changes">
        <p>If we start saving other things, we&apos;ll update this page first, and ask for your permission where the law requires it.</p>
      </LegalSection>
    </LegalPage>
  );
}
