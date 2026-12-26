import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PortalTopBar from "@/components/PortalTopBar";

interface AuthCardProps {
  title: string;
  description: string;
  back: { href: string; label: string };
  children: React.ReactNode;
}

export function AuthCard({ title, description, back, children }: AuthCardProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-black">
      <PortalTopBar />
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="admin-card max-w-md w-full p-6 sm:p-8">
          <Link href={back.href} className="inline-flex items-center gap-1.5 mb-6 text-gray-500 hover:text-[#FC6B31] dark:text-gray-400 transition-colors text-sm font-medium">
            <ArrowLeft className="w-5 h-5" />
            <span>{back.label}</span>
          </Link>
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{title}</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2">{description}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
