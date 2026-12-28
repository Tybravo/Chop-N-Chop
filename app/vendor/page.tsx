import type { Metadata } from "next";
import { Banknote, ClipboardList, Clock, Truck } from "lucide-react";
import { JoinPage } from "@/components/landing/JoinPage";

export const metadata: Metadata = {
  title: "Become a vendor | Chop'n Chop",
  description: "Sell your meals in planned drops. Know your orders before you cook, bring them to one hub, and leave the delivery to us.",
};

export default function VendorLandingPage() {
  return (
    <JoinPage
      title="You cook."
      highlight="We deliver."
      intro="Sell your meals in planned drops. Customers order and pay before you start cooking, and our riders take care of every delivery."
      image={{ src: "/Chef-stirring-pot.png", alt: "Chef stirring a pot" }}
      register={{ href: "/vendor/register", label: "Become a vendor" }}
      login={{ href: "/vendor/login", question: "Already a vendor?" }}
      benefits={[
        { icon: ClipboardList, title: "Know before you cook", text: "Ordering closes first. Then you get the exact list of meals to prepare." },
        { icon: Clock, title: "Cook in one go", text: "All orders of a drop are due at the same time, not one by one through the day." },
        { icon: Truck, title: "One place to bring it", text: "Take everything to your hub. Riders deliver it to the customers from there." },
        { icon: Banknote, title: "Paid online", text: "Customers pay when they order. You follow your balance and payouts in your dashboard." },
      ]}
      steps={[
        { title: "Apply", text: "Tell us about you and your business, and confirm your email address." },
        { title: "Get verified", text: "Upload your documents and choose your hub. We let you know once you're approved." },
        { title: "Put your meals on a drop", text: "Choose the drops you want to cook for, with your own price and the number of portions you can make." },
        { title: "Cook and drop off", text: "When ordering closes, prepare what was ordered and bring it to the hub by the time shown for the drop." },
        { title: "Get paid", text: "Your share of an order moves to your available balance after it's delivered." },
      ]}
      needs={{
        title: "What you need",
        items: ["A business licence (CAC)", "A government-issued ID", "A utility bill as proof of address", "An email address and phone number"],
        note: "Restaurants, private chefs, bakeries and drinks makers are all welcome.",
      }}
    />
  );
}
