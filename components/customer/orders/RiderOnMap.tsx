"use client";

import { DoorPin, MapMarker, RiderBadge, StreetMap } from "@/components/map/StreetMap";
import { locationOf, seenAgo } from "@/lib/map-location";
import type { OrderTracking } from "@/services/customer/order.service";

/** Where the rider is once this customer is next. Until then, only how many customers come first. */
export function RiderOnMap({ order: { rider, destination, stopsBefore, riderFirstName } }: { order: OrderTracking }) {
  const name = riderFirstName ?? "Your rider";
  const door = destination && locationOf(destination);

  if (!rider) {
    return (
      <div className="text-center space-y-1">
        <p className="text-[16px] font-bold text-gray-900 dark:text-white">
          {stopsBefore ? `${stopsBefore} ${stopsBefore === 1 ? "stop" : "stops"} before you` : `${name} is on the road`}
        </p>
        <p className="text-[13px] text-gray-500 dark:text-gray-400">
          {stopsBefore ? "You'll see your rider on the map when you're next." : "We can't show your rider on the map right now."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-[16px] font-bold text-gray-900 dark:text-white">{name} is on the way to you</p>
        <p className="text-[13px] text-gray-500 dark:text-gray-400">Last seen {seenAgo(rider.secondsAgo)}</p>
      </div>
      <StreetMap label="Map with your rider" points={door ? [rider, door] : [rider]}>
        {door && <MapMarker place={door} isPin><DoorPin label="Your door" /></MapMarker>}
        <MapMarker place={rider}><RiderBadge name={name} /></MapMarker>
      </StreetMap>
    </div>
  );
}
