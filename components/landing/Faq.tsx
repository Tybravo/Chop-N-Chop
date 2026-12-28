// components/landing/Faq.tsx
'use client';

import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

const faqs = [
  { question: "What is Chop'n Chop?", answer: "Chop'n Chop delivers freshly cooked meals from local kitchens in planned drops. Place your order before the drop closes, and we'll deliver it within the delivery window you chose." },
  { question: "How do I place an order?", answer: "Pick a drop, choose your meals and pay online. The kitchens cook once ordering has closed, and we deliver within the delivery window." },
  { question: "What time do orders close?", answer: "Every drop shows when its orders close. That can be the day before the delivery, so order early." },
  { question: "Can I order for another day?", answer: "Yes. If there are drops for later days, tap More days on the Explore page to choose one." },
  { question: "When will my meal be delivered?", answer: "Your meal will be delivered during the delivery window shown on your drop. You can follow your order until it arrives." },
  { question: "Why are there limited slots available?", answer: "Each kitchen cooks a set number of meals per drop, and riders can only bring so many at once. That keeps the food good and the deliveries on time." }
];

interface FaqItemProps { question: string; answer: string; isOpen: boolean; onClick: () => void; }

function FaqItem({ question, answer, isOpen, onClick }: FaqItemProps) {
  return (
    <div className="flex flex-col bg-[#FFF7F5] dark:bg-gray-900 rounded-[5px] overflow-hidden transition-all duration-200 border border-gray-200 dark:border-gray-800 shadow-sm">
      <button onClick={onClick} className="flex flex-row justify-between items-center w-full py-[16px] md:py-[23px] px-4 md:px-[24px] text-left cursor-pointer hover:bg-[#ffece6] dark:hover:bg-gray-800 transition-colors">
        <span className="text-[#3E3D42] dark:text-white font-medium text-[15px] md:text-[16px]">{question}</span>
        <span className="flex-shrink-0 text-[#FF6633] ml-4 transition-transform duration-300">
          {isOpen ? <Minus size={20} strokeWidth={2.5} /> : <Plus size={20} strokeWidth={2.5} />}
        </span>
      </button>
      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="overflow-hidden">
          <div className="pb-[16px] md:pb-[23px] px-4 md:px-[24px] text-[#555F66] dark:text-gray-400 text-[14px] md:text-[15px] leading-relaxed">
            {answer}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faqs" className="w-full flex flex-col items-center pt-16 md:pt-24 pb-16 md:pb-24 px-4 md:px-[10px] bg-transparent">
      <div className="w-full max-w-[637px] flex flex-col items-center">
        <h2 className="text-[28px] md:text-[40px] font-bold text-[#3E3D42] dark:text-white mb-2 text-center">
          FAQ&apos;s
        </h2>
        <p className="text-[15px] md:text-[16px] text-[#555F66] dark:text-gray-400 mb-8 md:mb-12 text-center">
          Everything you need to know before placing an order.
        </p>
        <div className="w-full flex flex-col gap-2">
          {faqs.map((faq, index) => (
            <FaqItem key={index} question={faq.question} answer={faq.answer} isOpen={openIndex === index} onClick={() => setOpenIndex(openIndex === index ? null : index)} />
          ))}
        </div>
      </div>
    </section>
  );
}