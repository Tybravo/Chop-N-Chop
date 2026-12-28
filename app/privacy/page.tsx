import type { Metadata } from "next";
import { LegalList, LegalPage, LegalSection } from "@/components/landing/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy | Chop'n Chop",
  description: "What Chop'n Chop knows about you, why, and who else sees it.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="28 December 2026"
      intro="This page explains what personal data Chop'n Chop collects, what we use it for, who we share it with, and what you can ask us to do with it. We handle personal data under the Nigeria Data Protection Act 2023."
    >
      <LegalSection title="What we collect from customers">
        <LegalList items={[
          "Your name, email address and phone number.",
          "Your delivery addresses. If you mark your door on the map, we keep that point too.",
          "Your orders, ratings and favorite meals.",
          "Payment details such as the amount, the time and the payment reference. Paystack handles your card or bank details; we don't receive your full card number.",
          "Your device's location, only if you allow it, to find your delivery area or your door.",
        ]} />
        <p>You can also order without an account. We then keep what we need for that order.</p>
      </LegalSection>
      <LegalSection title="What we collect from vendors and riders">
        <LegalList items={[
          "Vendors: the owner's name, business details, kitchen location, the documents you upload to be verified, and the bank account for payouts.",
          "Riders: your name, address, vehicle and licence details, your next of kin, the documents you upload to be verified, and the bank account for withdrawals.",
          "Riders: your position while you deliver with position sharing turned on.",
        ]} />
        <p>Please tell your next of kin that you gave us their name and phone number.</p>
      </LegalSection>
      <LegalSection title="What we use it for">
        <LegalList items={[
          "To take, prepare and deliver orders, and to handle payments, refunds and payouts.",
          "To sign you in and keep accounts safe.",
          "To send you codes and news about your orders.",
          "To check who our vendors and riders are.",
          "To answer your questions, solve problems and meet our legal duties.",
        ]} />
        <p>We do this because it&apos;s needed for your order or your work with us, because the law asks for it, because we have a fair reason such as preventing fraud, or because you agreed. You can withdraw your agreement at any time.</p>
      </LegalSection>
      <LegalSection title="Who else sees it">
        <LegalList items={[
          "Vendors see what they have to cook.",
          "Your rider sees your name, phone number, address and order, so they can deliver it. They can open your address in the map app on their phone.",
          "While your order is on its way, you can see where your rider is.",
          "Our staff see what they need for their work.",
          "Companies that run parts of our service: Paystack for payments, Google for sign-in, email and phone notifications, Termii for text messages, Cloudinary for pictures and uploaded documents, OpenFreeMap for maps, and the companies that host our site and data.",
          "Authorities, when the law requires it.",
        ]} />
        <p>Some of these companies work outside Nigeria, so your data may be processed there. We don&apos;t sell your personal data.</p>
      </LegalSection>
      <LegalSection title="How long we keep it">
        <p>We keep your data as long as you have an account with us or as long as we need it for the purposes above. We keep order and payment records for as long as tax and accounting rules require.</p>
      </LegalSection>
      <LegalSection title="Your rights">
        <p>You can ask us to:</p>
        <LegalList items={[
          "show you the personal data we have about you, or give you a copy",
          "correct it",
          "delete it, unless we have to keep it by law",
          "stop or limit how we use it",
        ]} />
        <p>Contact us to do so. We may ask you to show that the account is yours. If you&apos;re not happy with our answer, you can complain to the Nigeria Data Protection Commission.</p>
      </LegalSection>
      <LegalSection title="Changes">
        <p>When we change this policy, we publish the new version here with its date.</p>
      </LegalSection>
    </LegalPage>
  );
}
