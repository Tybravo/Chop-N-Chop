import { BATCH_STATUS, Tone } from "@/lib/rider-labels";
import { ExpectedVendor, HubBatch, HubDrop } from "@/types/hub";

export const count = (amount: number, one: string, many = `${one}s`) => `${amount} ${amount === 1 ? one : many}`;

export const dropName = ({ category }: HubDrop) =>
  category ? category.charAt(0).toUpperCase() + category.slice(1).toLowerCase() : "Drop";

/** Meals that still have to come, or that nobody has accepted yet. */
export const outstanding = ({ expectedUnits, receivedUnits }: ExpectedVendor) => Math.max(0, expectedUnits - receivedUnits);

export function vendorState(vendor: ExpectedVendor): { label: string; tone: Tone } {
  if (vendor.accepted) {
    return outstanding(vendor) === 0 ? { label: "Received", tone: "green" } : { label: `${outstanding(vendor)} missing`, tone: "red" };
  }
  return vendor.lastCheck ? { label: "Not accepted", tone: "red" } : { label: "Expected", tone: "gray" };
}

const LEFT_HUB = ["OUT_FOR_DELIVERY", "COMPLETED", "FAILED"];
export const hasLeft = ({ manifest }: HubBatch) => LEFT_HUB.includes(manifest.status);
export const isRiderHere = ({ manifest }: HubBatch) => manifest.status === "RIDER_AT_HUB";

export function batchState(batch: HubBatch): { label: string; tone: Tone } {
  const { status, everythingPacked, orders } = batch.manifest;
  if (hasLeft(batch)) return BATCH_STATUS[status];
  if (!everythingPacked) {
    const packed = `${orders.filter((order) => order.packed).length} of ${orders.length} packed`;
    return isRiderHere(batch) ? { label: `Rider is waiting, ${packed}`, tone: "red" } : { label: packed, tone: "yellow" };
  }
  if (isRiderHere(batch)) return { label: "Ready, rider is here", tone: "green" };
  return batch.riderName ? { label: "Ready, rider on the way", tone: "green" } : { label: "Ready, no rider yet", tone: "blue" };
}
