"use client";

import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { LIVE_MS } from "@/hooks/useRefresh";
import { settingsService, type PlatformSettings } from "@/services/admin/settings.service";

const SWITCHES: { key: keyof PlatformSettings; label: string; text: string }[] = [
  { key: "scheduledOrdersEnabled", label: "Ordering ahead", text: "Customers can order for tomorrow and later. When this is off, they only see today's drops." },
  { key: "dynamicSurgePricing", label: "Peak pricing", text: "The delivery fee goes up, at most to double, while riders have many orders each." },
];

export default function SettingsPage() {
  const { data, error: loadError, reload } = useLoad(settingsService.get, LIVE_MS);
  const { busy, error, setError, run } = useAction();

  const toggle = async (key: keyof PlatformSettings, isOn: boolean) => {
    await run(key, () => settingsService.change({ [key]: isOn }));
    await reload();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">System Settings</h1>
      {!data ? <LoadState error={loadError} onRetry={reload} /> : (
        <div className="max-w-2xl space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-300">Changes apply to everybody straight away.</p>
          <Notice text={error || loadError} onClose={error ? () => setError("") : undefined} />
          <ul className="admin-card divide-y divide-gray-100 dark:divide-gray-800">
            {SWITCHES.map(({ key, label, text }) => (
              <li key={key} className="p-5 flex items-center justify-between gap-6">
                <div>
                  <p id={key} className="font-semibold text-gray-900 dark:text-white">{label}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{text}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={data[key]}
                  aria-labelledby={key}
                  disabled={!!busy}
                  onClick={() => toggle(key, !data[key])}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FC6B31] focus-visible:ring-offset-2 ${data[key] ? "bg-green-600" : "bg-gray-300 dark:bg-gray-600"}`}
                >
                  <span className={`inline-block h-5 w-5 rounded-full bg-white transition-transform ${data[key] ? "translate-x-6" : "translate-x-1"}`} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
