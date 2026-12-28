"use client";

import { useId, useState } from "react";
import { ExternalLink, Loader2, LocateFixed } from "lucide-react";
import { mapLink, parseCoordinates } from "@/lib/hub-location";

interface HubLocationFieldProps {
  /** Latitude and longitude as text, for example "6.5244, 3.3792". */
  value: string;
  onChange: (value: string) => void;
}

const LINK = "inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[#FC6B31] hover:underline disabled:opacity-50";

export function HubLocationField({ value, onChange }: HubLocationFieldProps) {
  const id = useId();
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState("");
  const coordinates = parseCoordinates(value);
  const mistake = value.trim() && !coordinates ? "Enter two numbers with a comma between them, for a place in Nigeria. For example: 6.5244, 3.3792" : "";
  const problem = error || mistake;

  const change = (text: string) => {
    setError("");
    onChange(text);
  };

  const fillCurrentPosition = () => {
    const showProblem = () => {
      setIsLocating(false);
      setError("Your device didn't share its position. Copy the numbers from Google Maps instead.");
    };
    if (!navigator.geolocation) return showProblem();
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setIsLocating(false);
      change(`${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`);
    }, showProblem, { enableHighAccuracy: true, timeout: 15000 });
  };

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-gray-700 dark:text-gray-300">Location on the map</label>
      <input
        id={id}
        ref={(input) => input?.setCustomValidity(mistake)} // Keeps the form from being sent
        required
        type="text"
        value={value}
        onChange={(e) => change(e.target.value)}
        aria-invalid={!!problem}
        aria-describedby={`${id}-help`}
        placeholder="6.5244, 3.3792"
        className="w-full p-3 bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FC6B31] dark:text-white placeholder-gray-400 transition-all"
      />
      <p id={`${id}-help`} role={problem ? "alert" : undefined} className={`text-xs ${problem ? "text-red-600 dark:text-red-400" : "text-gray-500 dark:text-gray-400"}`}>
        {problem || "Riders are sent here. In Google Maps, right-click the hub (on a phone, press and hold) and copy the two numbers."}
      </p>
      <div className="flex flex-wrap gap-x-6">
        <button type="button" onClick={fillCurrentPosition} disabled={isLocating} className={LINK}>
          {isLocating ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />} I&apos;m at the hub now
        </button>
        {coordinates && (
          <a href={mapLink(coordinates)} target="_blank" rel="noopener noreferrer" className={LINK}>
            <ExternalLink className="w-4 h-4" /> Check it on Google Maps
          </a>
        )}
      </div>
    </div>
  );
}
