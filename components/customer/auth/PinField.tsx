"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

interface PinFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function PinField({ label, value, onChange }: PinFieldProps) {
  const [isShown, setIsShown] = useState(false);
  const Icon = isShown ? EyeOff : Eye;
  return (
    <div className="relative">
      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
      <input
        type={isShown ? "text" : "password"}
        inputMode="numeric"
        pattern="\d{4}"
        title="4 digits"
        maxLength={4}
        required
        autoComplete="off"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 4))}
        className="w-full pl-[48px] pr-12 py-3 bg-white border border-gray-200 rounded-[18px] text-[14px] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#FC6B31] focus:ring-1 focus:ring-[#FC6B31] shadow-sm"
      />
      <button type="button" onClick={() => setIsShown(!isShown)} aria-label={isShown ? "Hide PIN" : "Show PIN"} className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600">
        <Icon className="w-5 h-5" />
      </button>
    </div>
  );
}
