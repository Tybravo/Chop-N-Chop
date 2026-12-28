// components/landing/Hero.tsx
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { NextDrop } from './NextDrop';

export default function Hero() {
  return (
    <section className="flex flex-col items-center justify-start w-full pt-10 md:pt-16 px-4 md:px-6 text-center bg-background overflow-hidden">
      
      <div className="relative z-10 flex flex-col items-center w-full max-w-[1122px] gap-6 md:gap-8 mx-auto">
        
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-[128px] font-bold leading-[1.1] md:leading-[0.94] tracking-[-0.08em] text-[#3E3D42] dark:text-white">
          Fresh Cooked Meals.<br />
          Delivered <span className="text-[#FF6633]">Smarter</span>
        </h1>

        <p className="text-[16px] md:text-[20px] font-medium text-[#555F66] dark:text-gray-400 w-full max-w-[551px] leading-snug md:leading-none tracking-[-0.02em] md:tracking-[-0.08em] text-center mx-auto px-4 md:px-0">
          Choose a drop, order before it closes, and get freshly cooked meals from local kitchens within your delivery window.
        </p>
        
        {/* BUTTON WRAPPED IN LINK FOR ROUTING */}
        <Link href="/customer/home" className="inline-block relative z-20">
          <button className="bg-[#FF6633] hover:bg-[#e55a2b] transition-colors text-white px-6 py-3 md:px-8 md:py-4 rounded-[12px] shadow-sm cursor-pointer flex items-center gap-2">
            <span className="flex items-center gap-2 font-semibold text-white tracking-[0.25px]">
              Order Now
              <ArrowRight size={20} strokeWidth={2.5} color="#FFFFFF" />
            </span>
          </button>
        </Link>

      </div>

      <div className="relative z-0 mt-8 size-[300px] shrink-0 overflow-hidden rounded-full shadow-[0_24px_60px_rgba(60,30,10,0.28)] sm:size-[380px] md:mt-10 md:size-[520px]">
        {/* Slightly enlarged, so that the round frame cuts off the table around the plate. */}
        <Image
          src="/rice_in_white_plate.png"
          alt="A plate of jollof rice with fried plantain and chicken"
          fill
          sizes="(min-width: 768px) 520px, (min-width: 640px) 380px, 300px"
          className="scale-105 object-cover"
          priority
        />
      </div>
      
      <div className="relative z-20 w-full max-w-[1122px] mx-auto -mt-10 md:-mt-16 mb-12 md:mb-16 bg-white dark:bg-gray-900 rounded-[20px] md:rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 dark:border-gray-800 p-6 md:px-10 md:py-6">
        
        <NextDrop />
      </div>
      
    </section>
  );
}