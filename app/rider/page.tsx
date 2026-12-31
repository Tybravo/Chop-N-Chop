import type { Metadata } from "next";
import { Banknote, CalendarClock, MapPin, Package } from "lucide-react";
import { JoinPage } from "@/components/landing/JoinPage";

export const metadata: Metadata = {
  title: "Become a rider | Chop'n Chop",
  description: "Deliver planned batches in your own area. See the orders, the area and the time before you apply.",
};

export default function RiderLandingPage() {
  return (
    <JoinPage
      title="Planned batches."
      highlight="Your own area."
      intro="Collect a full batch of meals at one hub and deliver it nearby. You see the orders, the delivery time and your estimated earnings before you apply."
      image={{ src: "/Rider.png", alt: "Rider on a motorcycle" }}
      register={{ href: "/rider/register", label: "Become a rider" }}
      login={{ href: "/rider/login", question: "Already a rider?" }}
      benefits={[
        { icon: Package, title: "One pickup, many drop-offs", text: "Everything is packed and waiting at the hub, so you don't go from kitchen to kitchen." },
        { icon: MapPin, title: "Close to home", text: "Choose your delivery area and get offered the batches in it." },
        { icon: CalendarClock, title: "Plan your day", text: "Go online when you want to work, and apply only for the batches that suit you." },
        { icon: Banknote, title: "See what you earn", text: "Every finished batch shows up in your earnings. Withdraw to your own bank account." },
      ]}
      steps={[
        { title: "Sign up", text: "Enter your details and the vehicle you ride, and confirm your email address." },
        { title: "Get verified", text: "Upload your documents and add your next of kin. We email you once you're approved." },
        { title: "Apply for a batch", text: "Go online and pick from the open batches in your area. Our team confirms who gets each one." },
        { title: "Collect at the hub", text: "Check the packages against your list and set off." },
        { title: "Deliver and earn", text: "Follow your stops, hand over each order and see your earnings when the batch is finished." },
      ]}
      needs={{
        title: "What you need",
        items: ["A bicycle, motorcycle, car or van", "NIN slip, voter's card, passport or driver's licence", "A utility bill or bank statement from the last 3 months", "Plate number and driver's licence number, unless you ride a bicycle", "The name and phone number of your next of kin"],
        note: "You can start the application now and upload the documents later.",
      }}
    />
  );
}
