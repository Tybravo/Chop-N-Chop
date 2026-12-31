'use client';

import Navbar from '@/components/landing/Navbar';
import { CartSidebar } from '@/components/CartSidebar';
import { InstallAppButton } from '@/components/install/InstallAppButton';
import Hero from '@/components/landing/Hero';
import HowItWorks from '@/components/landing/HowItWorks';
import WorkWithUs from '@/components/landing/WorkWithUs';
import Faq from '@/components/landing/Faq';
import ContactUs from '@/components/landing/ContactUs';
import Footer from '@/components/landing/Footer';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-background">
      <Navbar />
      
      <main className="flex-grow flex flex-col pt-[72px] md:pt-[90px]">
        <Hero />
        <HowItWorks />
        <WorkWithUs />
        
        {/* --- SHARED BACKGROUND SECTION FOR FAQ & CONTACT --- */}
        <div className="relative w-full bg-[#FFF7F5] dark:bg-gray-950 overflow-hidden">
          
          <div 
            className="absolute inset-0 z-0 pointer-events-none"
            style={{
              backgroundImage: 'url("/bg_overlay.png")',
              backgroundPosition: 'center bottom',
              backgroundSize: 'clamp(1440px, 90vw, 2400px) auto',
              backgroundRepeat: 'no-repeat',
            }}
          />
          
          {/* The content sitting on top of the overlay */}
          <div className="relative z-10 w-full flex flex-col">
            <Faq />
            <ContactUs />
          </div>

        </div>
        
        <Footer />

      </main>

      <CartSidebar />
      <InstallAppButton look="floating" />
    </div>
  );
}