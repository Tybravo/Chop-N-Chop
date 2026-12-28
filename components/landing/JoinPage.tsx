import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, type LucideIcon } from "lucide-react";
import Footer from "@/components/landing/Footer";
import Navbar from "@/components/landing/Navbar";
import { InstallAppButton } from "@/components/install/InstallAppButton";
import { SkipLandingInApp } from "@/components/install/SkipLandingInApp";

export interface JoinPageProps {
  title: string;
  /** Shown in orange at the end of the title. */
  highlight: string;
  intro: string;
  image: { src: string; alt: string };
  register: { href: string; label: string };
  login: { href: string; question: string };
  benefits: { icon: LucideIcon; title: string; text: string }[];
  steps: { title: string; text: string }[];
  needs: { title: string; items: string[]; note: string };
}

const HEADING = "text-[26px] md:text-[36px] font-bold tracking-tight text-[#3E3D42] dark:text-white";
const TEXT = "text-[15px] md:text-[16px] leading-relaxed text-[#555F66] dark:text-gray-400";
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6633]";

function RegisterLink({ href, label }: JoinPageProps["register"]) {
  return (
    <Link href={href} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-[12px] bg-[#FF6633] px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-[#e55a2b] ${FOCUS}`}>
      {label} <ArrowRight size={20} aria-hidden="true" />
    </Link>
  );
}

/** Tells vendors or riders what working with Chop'n Chop is like before they sign up. */
export function JoinPage({ title, highlight, intro, image, register, login, benefits, steps, needs }: JoinPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-background">
      <SkipLandingInApp to={login.href} />
      <Navbar />
      <div className="flex flex-grow flex-col pt-[72px] md:pt-[90px]">
        <section className="mx-auto grid w-full max-w-[1281px] items-center gap-8 px-4 py-10 md:grid-cols-2 md:gap-12 md:px-8 md:py-16 lg:px-20">
          <div className="flex flex-col items-start gap-5 md:gap-6">
            <h1 className="text-[40px] font-bold leading-[1.05] tracking-[-0.05em] text-[#3E3D42] sm:text-5xl lg:text-7xl dark:text-white">
              {title} <span className="block text-[#FF6633]">{highlight}</span>
            </h1>
            <p className="max-w-[520px] text-[16px] leading-relaxed text-[#555F66] md:text-[19px] dark:text-gray-400">{intro}</p>
            <div className="flex flex-wrap gap-3"><RegisterLink {...register} /><InstallAppButton look="large" /></div>
            <p className={TEXT}>
              {login.question}{" "}
              <Link href={login.href} className={`inline-flex min-h-11 items-center font-semibold text-[#c9480f] underline underline-offset-4 hover:text-[#FF6633] dark:text-orange-400 ${FOCUS}`}>Log in</Link>
            </p>
          </div>
          <div className="relative h-[280px] w-full overflow-hidden rounded-[24px] bg-[#FFF7F5] sm:h-[360px] md:h-[460px] dark:bg-gray-900">
            <Image src={image.src} alt={image.alt} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-contain object-right-bottom pt-4" />
          </div>
        </section>

        <section aria-label="What you get" className="mx-auto grid w-full max-w-[1281px] gap-4 px-4 pb-14 sm:grid-cols-2 md:px-8 md:pb-20 lg:grid-cols-4 lg:px-20">
          {benefits.map(({ icon: Icon, title: benefit, text }) => (
            <div key={benefit} className="rounded-[20px] border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#FF6633]/10 text-[#FF6633]">
                <Icon size={22} aria-hidden="true" />
              </div>
              <h2 className="mb-1.5 text-[17px] font-bold text-[#3E3D42] dark:text-white">{benefit}</h2>
              <p className="text-[14px] leading-relaxed text-[#555F66] dark:text-gray-400">{text}</p>
            </div>
          ))}
        </section>

        <div className="bg-[#FFF7F5] dark:bg-gray-950">
          <section className="mx-auto grid w-full max-w-[1281px] gap-12 px-4 py-14 md:grid-cols-[1.4fr_1fr] md:gap-16 md:px-8 md:py-20 lg:px-20">
            <div>
              <h2 className={`${HEADING} mb-8`}>How it works</h2>
              <ol className="space-y-7">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FF6633] font-bold text-white">{index + 1}</span>
                    <div>
                      <h3 className="mb-1 pt-1 text-[17px] font-bold text-[#3E3D42] dark:text-white">{step.title}</h3>
                      <p className={TEXT}>{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="self-start rounded-[24px] bg-white p-6 shadow-sm md:p-8 dark:bg-gray-900">
              <h2 className="mb-5 text-[20px] font-bold text-[#3E3D42] dark:text-white">{needs.title}</h2>
              <ul className="mb-6 space-y-3">
                {needs.items.map((item) => (
                  <li key={item} className={`flex gap-3 ${TEXT}`}>
                    <Check size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-[#FF6633]" /> {item}
                  </li>
                ))}
              </ul>
              <p className="mb-6 text-[14px] leading-relaxed text-[#555F66] dark:text-gray-400">{needs.note}</p>
              <RegisterLink {...register} />
            </div>
          </section>
        </div>
        <Footer />
      </div>
    </div>
  );
}
