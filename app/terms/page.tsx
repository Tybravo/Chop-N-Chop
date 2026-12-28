import type { Metadata } from "next";
import Link from "next/link";
import { LegalList, LegalPage, LegalSection } from "@/components/landing/LegalPage";

export const metadata: Metadata = {
  title: "Terms & Conditions | Chop'n Chop",
  description: "The rules for ordering from Chop'n Chop: closing times, payment, cancelling, refunds and delivery.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      updated="28 December 2026"
      intro="These terms apply when you use Chop'n Chop or order from us. By placing an order or creating an account, you agree to them."
    >
      <LegalSection title="What we do">
        <p>Chop&apos;n Chop sells freshly cooked meals from local kitchens in planned drops. A drop has a day, a menu, a closing time for orders and often a choice of delivery windows. The kitchens cook the meals, and riders bring them to you from our hubs.</p>
      </LegalSection>
      <LegalSection title="Your account">
        <LegalList items={[
          "Give us correct contact details, so we can reach you about your order.",
          "Keep your PIN and codes to yourself. Tell us at once if somebody else uses your account.",
          "You can also order as a guest.",
          "You must be at least 18, or have a parent or guardian who agrees to your order.",
        ]} />
      </LegalSection>
      <LegalSection title="Ordering and payment">
        <LegalList items={[
          "Every drop shows when its orders close. That can be the day before the delivery. We don't take orders after that, unless we move the closing time.",
          "You see the full price, including delivery and any packaging fee, before you pay. Delivery can cost more while your area is busy.",
          "You pay online through Paystack. Your order is confirmed once your payment arrives.",
          "We hold an unpaid order for up to 30 minutes, but no longer than 5 minutes after orders close. If you pay later than that, we refund you.",
          "Meals and delivery windows are limited and can sell out.",
        ]} />
      </LegalSection>
      <LegalSection title="Cancelling">
        <p>If you have an account, you can cancel an order in the app until 30 minutes after orders for its drop have closed, as long as your food hasn&apos;t reached our hub yet. You get your full payment back. If you ordered as a guest, contact us within the same time. After that your food is being made, and you can&apos;t cancel it yourself anymore. Please contact us if there&apos;s a problem.</p>
      </LegalSection>
      <LegalSection title="Refunds">
        <LegalList items={[
          "If we cancel your order, we refund it.",
          "If a meal isn't available, we refund the price of that meal.",
          "If your order doesn't arrive or something is wrong with it, contact us as soon as you can. We look into it and refund you if we got it wrong.",
          "Refunds go back through Paystack to the way you paid. Your bank decides how quickly you see the money.",
        ]} />
        <p>Nothing here takes away the rights you have as a consumer under Nigerian law.</p>
      </LegalSection>
      <LegalSection title="Delivery">
        <LegalList items={[
          "We deliver only in the areas you can choose in the app.",
          "We aim to deliver within your delivery window. Traffic, weather and other things beyond our control can cause delays.",
          "Please make sure the address and phone number are right, and that somebody can receive the order. If our rider can't reach you, the delivery can fail, and we may not be able to refund it.",
        ]} />
      </LegalSection>
      <LegalSection title="Food and allergies">
        <p>Meals show the ingredients and allergens that the kitchen gives us. Kitchens handle many ingredients, so we can&apos;t promise that a meal is free of traces. If you have a serious allergy, please contact us before you order. Eat your meal soon after it arrives.</p>
      </LegalSection>
      <LegalSection title="Fair use">
        <p>Please don&apos;t misuse the service, for example with false orders, somebody else&apos;s payment details or attempts to break into it. We can refuse orders or close accounts that do.</p>
      </LegalSection>
      <LegalSection title="Vendors and riders">
        <p>These terms are about customers. Vendors and riders can start once we&apos;ve approved their application, and what we agree with them applies as well.</p>
      </LegalSection>
      <LegalSection title="Our responsibility">
        <p>We&apos;re responsible for providing the service with reasonable care. As far as the law allows, we&apos;re not responsible for losses that neither of us could have expected, or that were beyond our control.</p>
      </LegalSection>
      <LegalSection title="Privacy, changes and law">
        <p>
          Our <Link href="/privacy" className="font-semibold text-[#c9480f] underline underline-offset-4 hover:text-[#FF6633] dark:text-orange-400">Privacy Policy</Link> explains how we use your data. We can change these terms, and publish the new version here with its date. The version from the day you ordered applies to your order. Nigerian law applies.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
