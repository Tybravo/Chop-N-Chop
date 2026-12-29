"use client";

import { LIVE_MS } from "@/hooks/useRefresh";
import { Bell } from "lucide-react";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { EmptyState, PageTitle } from "@/components/rider/common/PageTitle";
import { PrimaryButton } from "@/components/rider/common/PrimaryButton";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import { dayAndTime } from "@/lib/rider-labels";
import type { NotificationService } from "@/services/shared/notification.service";

/** `news` says what the reader can expect here. */
export function NotificationList({ service, news }: { service: NotificationService; news: string }) {
  const { data, error: loadError, reload } = useLoad(service.getAll, LIVE_MS);
  const { busy, error, setError, run } = useAction();
  if (!data) return <LoadState error={loadError} onRetry={reload} />;

  const markAllAsRead = async () => {
    await run("read", service.markAllAsRead);
    await reload();
  };

  return (
    <div className="space-y-6">
      <PageTitle title="Notifications">
        {data.some((notification) => !notification.isRead) && (
          <PrimaryButton variant="outline" isBusy={!!busy} onClick={markAllAsRead}>Mark all as read</PrimaryButton>
        )}
      </PageTitle>
      <Notice text={error || loadError} onClose={error ? () => setError("") : undefined} />
      {data.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications yet" text={news} />
      ) : (
        <ul className="admin-card divide-y divide-gray-100 dark:divide-gray-800">
          {data.map((notification) => (
            <li key={notification.id} className="p-4 sm:px-6 flex gap-3">
              <span className={`w-2.5 h-2.5 mt-1.5 rounded-full shrink-0 ${notification.isRead ? "" : "bg-[#FC6B31]"}`} />
              <div>
                <p className="font-semibold text-sm text-gray-900 dark:text-white">{notification.title}{!notification.isRead && <span className="sr-only"> (new)</span>}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">{notification.message}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{dayAndTime(notification.createdAt)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
