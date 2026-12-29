import { SUPPORT_EMAIL, SUPPORT_HOURS, SUPPORT_PHONE } from "@/lib/contact";

export default function AdminSupportPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Help & Support</h1>
      <div className="admin-card p-6 max-w-2xl space-y-3 text-sm text-gray-600 dark:text-gray-300">
        <p>Customers and vendors reach ChopnChop here. Their questions arrive in that inbox and on that phone, not on this site:</p>
        <p className="font-semibold text-gray-900 dark:text-white">{SUPPORT_EMAIL}<br />{SUPPORT_PHONE}, {SUPPORT_HOURS}</p>
        <p>Problems that riders report are under Riders.</p>
      </div>
    </div>
  );
}
