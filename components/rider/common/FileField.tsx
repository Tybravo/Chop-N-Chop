"use client";

import { useId, useState } from "react";
import { CheckCircle, Loader2, Upload } from "lucide-react";
import { formatApiError } from "@/lib/format-error";
import { profileService } from "@/services/rider/profile.service";

const MAX_BYTES = 10 * 1024 * 1024;

interface FileFieldProps {
  label: string;
  hint?: string;
  url: string;
  onUploaded: (url: string) => void;
}

/** Uploads the chosen photo or PDF straight away and hands over its address. */
export function FileField({ label, hint, url, onUploaded }: FileFieldProps) {
  const id = useId();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // The same file can be chosen again after a failure
    if (!file) return;
    if (file.size > MAX_BYTES) return setError("This file is larger than 10 MB. Please choose a smaller one.");
    setIsUploading(true);
    setError("");
    try {
      onUploaded(await profileService.uploadDocument(file));
    } catch (err: unknown) {
      setError(formatApiError(err, "Upload failed. Please try again."));
    } finally {
      setIsUploading(false);
    }
  };

  const Icon = isUploading ? Loader2 : url ? CheckCircle : Upload;
  return (
    <div>
      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</p>
      {hint && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{hint}</p>}
      <label htmlFor={id} className={`mt-2 flex items-center gap-3 px-4 py-4 border-2 border-dashed rounded-lg cursor-pointer text-sm focus-within:ring-2 focus-within:ring-[#FC6B31] ${url ? "border-green-300 dark:border-green-800" : "border-gray-300 dark:border-gray-700 hover:border-[#FC6B31]"}`}>
        <Icon className={`w-6 h-6 shrink-0 ${isUploading ? "animate-spin text-[#FC6B31]" : url ? "text-green-600" : "text-gray-400"}`} />
        <span className="text-gray-700 dark:text-gray-300">
          {isUploading ? "Uploading..." : url ? "Uploaded. Tap to replace." : "Take a photo or choose a file (JPG, PNG, WebP or PDF, up to 10 MB)"}
        </span>
        <input id={id} type="file" aria-label={label} className="sr-only" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={handleFile} disabled={isUploading} />
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
