import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const ROLES = [
  { href: "/vendor", title: "Cook with us", text: "Sell your meals in planned drops. You know every order before you cook, and we deliver.", label: "Become a vendor", image: "/Chef-stirring-pot.png", alt: "Chef stirring a pot" },
  { href: "/rider", title: "Ride with us", text: "Collect a full batch at one hub and deliver it in your own area, when it suits you.", label: "Become a rider", image: "/Rider.png", alt: "Rider on a motorcycle" },
];

export default function WorkWithUs() {
  return (
    <section id="work-with-us" className="mx-auto w-full max-w-[1281px] px-4 pb-16 md:px-[85px] md:pb-24">
      <h2 className="mb-8 text-center text-[28px] font-bold text-[#3E3D42] md:mb-12 md:text-[40px] dark:text-white">Work with us</h2>
      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        {ROLES.map(({ href, title, text, label, image, alt }) => (
          <div key={href} className="flex flex-col overflow-hidden rounded-[20px] bg-[#FFF7F5] dark:bg-gray-900">
            <div className="flex flex-1 flex-col items-start gap-3 p-6 md:p-10 md:pb-6">
              <h3 className="text-2xl font-semibold text-[#FF6633]">{title}</h3>
              <p className="flex-1 leading-snug text-[#555F66] dark:text-gray-400">{text}</p>
              <Link href={href} className="mt-2 inline-flex min-h-12 items-center gap-2 rounded-[12px] bg-[#FF6633] px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-[#e55a2b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6633]">
                {label} <ArrowRight size={20} aria-hidden="true" />
              </Link>
            </div>
            <div className="relative h-[220px] w-full md:h-[260px]">
              <Image src={image} alt={alt} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-contain object-right-bottom" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
