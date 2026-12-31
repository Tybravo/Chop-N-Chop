"use client";

import { MapPin, Store } from "lucide-react";
import { EmptyState, PageTitle } from "@/components/rider/common/PageTitle";
import { useHubAuth } from "@/context/HubAuthContext";
import { Hub } from "@/types/hub";

/** For staff whose account isn't tied to one hub. */
export function HubPicker({ hubs }: { hubs: Hub[] }) {
  const { chooseHub } = useHubAuth();

  if (hubs.length === 0) return <EmptyState icon={Store} title="No open hubs" text="Operations have to open a hub before you can work in it." />;
  return (
    <div className="space-y-6">
      <PageTitle title="Which hub are you at?" />
      <ul className="grid sm:grid-cols-2 gap-4">
        {hubs.map((hub) => (
          <li key={hub.id}>
            <button type="button" onClick={() => chooseHub(hub.id)} className="admin-card w-full h-full p-6 text-left">
              <span className="block font-semibold text-gray-900 dark:text-white">{hub.name}</span>
              <span className="mt-1 flex items-start gap-1.5 text-sm text-gray-500 dark:text-gray-400"><MapPin className="w-4 h-4 mt-0.5 shrink-0" />{hub.address}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
