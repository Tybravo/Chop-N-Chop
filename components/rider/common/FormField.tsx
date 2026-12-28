"use client";

import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const INPUT = "block w-full py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-[#FC6B31] focus:border-[#FC6B31] bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-colors disabled:opacity-60";

interface BaseProps {
  label: string;
  icon?: React.ElementType;
  value: string;
  onChange: (value: string) => void;
  /** Shown to the right of the label, for example a link. */
  aside?: React.ReactNode;
}

function Labelled({ id, label, icon: Icon, aside, children }: Pick<BaseProps, "label" | "icon" | "aside"> & { id: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        {aside}
      </div>
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon className="h-5 w-5 text-gray-400" />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

type InputProps = BaseProps & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">;

export function TextField({ label, icon, value, onChange, aside, ...input }: InputProps) {
  const id = useId();
  return (
    <Labelled id={id} label={label} icon={icon} aside={aside}>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${INPUT} ${icon ? "pl-10" : "pl-3"} pr-3`} {...input} />
    </Labelled>
  );
}

/** Digits only, for PINs and emailed codes. */
export function CodeField({ label, icon, value, onChange, aside, length, hidden = false, ...input }: InputProps & { length: number; hidden?: boolean }) {
  const id = useId();
  const [visible, setVisible] = useState(!hidden);
  return (
    <Labelled id={id} label={label} icon={icon} aside={aside}>
      <input
        id={id}
        type={visible ? "text" : "password"}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, length))}
        className={`${INPUT} ${icon ? "pl-10" : "pl-3"} pr-10 tracking-widest`}
        {...input}
      />
      {hidden && (
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Hide PIN" : "Show PIN"}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      )}
    </Labelled>
  );
}

export function SelectField({ label, icon, value, onChange, aside, children, ...select }: BaseProps & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "onChange" | "value">) {
  const id = useId();
  return (
    <Labelled id={id} label={label} icon={icon} aside={aside}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${INPUT} ${icon ? "pl-10" : "pl-3"} pr-3`} {...select}>
        {children}
      </select>
    </Labelled>
  );
}
