"use client";

import { DoorPin, HubBadge, MapMarker, RiderBadge, StreetMap } from "@/components/map/StreetMap";
import { LoadState } from "@/components/rider/common/LoadState";
import { Notice } from "@/components/rider/common/Notice";
import { useLoad } from "@/hooks/useLoad";
import { locationOf, seenAgo, type Coordinates } from "@/lib/map-location";
import { batchNumber } from "@/lib/rider-labels";
import { riderService } from "@/services/admin/rider.service";
import type { RiderOnTheRoad } from "@/types/rider";

const OLD_AFTER_SECONDS = 120;

const nextStop = ({ delivery, headingTo }: RiderOnTheRoad) => delivery.stops.find((stop) => stop.orderId === headingTo && !stop.finishedAt);
const nameOf = ({ delivery }: RiderOnTheRoad) => delivery.riderName ?? "Rider";

export function LiveMapTab() {
  const { data: riders, error, reload } = useLoad(riderService.getRidersOnTheRoad, 15_000);
  if (!riders) return <LoadState error={error} onRetry={reload} />;
  if (riders.length === 0) {
    return (
      <>
        <Notice text={error} />
        <p className="admin-card p-8 text-center text-sm text-gray-500 dark:text-gray-400">No rider is delivering right now.</p>
      </>
    );
  }

  const seen = riders.flatMap((rider) => (rider.position ? [{ ...rider, position: rider.position }] : []));
  const hubs = new Map<string, { name: string; place: Coordinates }>();
  for (const { delivery: { batch: { hub } } } of riders) {
    const place = hub && locationOf(hub);
    if (place) hubs.set(hub.id, { name: hub.name, place });
  }
  const places = seen.length > 0 ? seen.map(({ position }) => position) : [...hubs.values()].map(({ place }) => place);

  return (
    <div className="space-y-4">
      <Notice text={error} />
      <StreetMap label="Map with all riders who are delivering" points={places} className="h-[28rem]">
        {[...hubs].map(([id, { name, place }]) => <MapMarker key={id} place={place}><HubBadge name={name} /></MapMarker>)}
        {seen.map((rider) => {
          const door = nextStop(rider)?.location;
          return door && <MapMarker key={`door-${rider.delivery.batch.batchId}`} place={door} isPin><DoorPin label={`Next stop of ${nameOf(rider)}`} /></MapMarker>;
        })}
        {seen.map((rider) => (
          <MapMarker key={rider.delivery.batch.batchId} place={rider.position}><RiderBadge name={nameOf(rider)} showName /></MapMarker>
        ))}
      </StreetMap>
      <ul className="admin-card divide-y divide-gray-100 dark:divide-gray-800 text-sm">
        {riders.map((rider) => {
          const { delivery: { batch, stops }, position } = rider;
          const next = nextStop(rider);
          const isOld = !position || position.secondsAgo > OLD_AFTER_SECONDS;
          return (
            <li key={batch.batchId} className="p-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{nameOf(rider)} <span className="font-normal text-gray-500 dark:text-gray-400">Batch {batchNumber(batch.batchId)}</span></p>
                <p className="text-gray-500 dark:text-gray-400">
                  {stops.filter((stop) => stop.finishedAt).length} of {stops.length} stops finished{next && `, next: ${next.address}`}
                </p>
              </div>
              <p className={isOld ? "text-yellow-700 dark:text-yellow-300" : "text-gray-500 dark:text-gray-400"}>
                {position ? `Last seen ${seenAgo(position.secondsAgo)}` : "Position not shared"}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
