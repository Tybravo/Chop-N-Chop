import { locationOf } from "@/lib/map-location";
import { formatTime } from "@/services/customer/menu.service";
import { ApplicationStatus, BatchStatus, DeliveryStop, EarningStatus, FailureReason, IncidentStatus, IncidentType, RiderBatch, RiderStatus, StopStatus, VehicleType, WithdrawalStatus } from "@/types/rider";

/** The same short number that the backend uses in its messages to riders. */
export const batchNumber = (batchId: string) => `#${batchId.slice(0, 8).toUpperCase()}`;

export const naira = (amount: number) => `₦${Number(amount || 0).toLocaleString()}`;

/** Backend times carry no zone and are Lagos time, so they are shown as they are. */
export function dayAndTime(value: string): string {
  const [date, time] = value.split("T");
  const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(date));
  return `${day}, ${formatTime(time)}`;
}

export function deliveryWindow({ deliverFrom, deliverUntil }: Pick<RiderBatch, "deliverFrom" | "deliverUntil">): string {
  if (!deliverFrom) return "Time not set yet";
  return deliverUntil ? `${dayAndTime(deliverFrom)} - ${formatTime(deliverUntil.split("T")[1])}` : dayAndTime(deliverFrom);
}

export const directionsTo = (destination: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;

const placeInNigeria = (...parts: (string | null | undefined)[]) => [...parts, "Nigeria"].filter(Boolean).join(", ");

export function hubDestination(hub: NonNullable<RiderBatch["hub"]>): string {
  const location = locationOf(hub);
  return location ? `${location.latitude},${location.longitude}` : placeInNigeria(hub.address, hub.city, hub.state);
}

/** The door that the customer marked, or else the address. Customers type only their street, which many towns have. */
export const stopDestination = ({ location, address }: DeliveryStop, batch: RiderBatch) =>
  location ? `${location.latitude},${location.longitude}` : placeInNigeria(address, batch.zoneName, batch.hub?.state);

export const VEHICLES: Record<VehicleType, string> = {
  BICYCLE: "Bicycle",
  MOTORCYCLE: "Motorcycle",
  CAR: "Car",
  VAN: "Van",
};

export type Tone = "green" | "yellow" | "red" | "gray" | "blue";
type Labels<K extends string> = Record<K, { label: string; tone: Tone }>;

export const RIDER_STATUS: Labels<RiderStatus> = {
  UNVERIFIED: { label: "Not verified", tone: "gray" },
  PENDING_APPROVAL: { label: "Under review", tone: "yellow" },
  OFFLINE: { label: "Offline", tone: "gray" },
  ONLINE: { label: "Online", tone: "green" },
  ON_DELIVERY: { label: "On delivery", tone: "blue" },
  BUSY: { label: "Busy", tone: "blue" },
  SUSPENDED: { label: "Suspended", tone: "red" },
};

export const APPLICATION_STATUS: Labels<ApplicationStatus> = {
  PENDING: { label: "Waiting for a decision", tone: "yellow" },
  ACCEPTED: { label: "Accepted", tone: "green" },
  DECLINED: { label: "Declined", tone: "red" },
  WITHDRAWN: { label: "Withdrawn", tone: "gray" },
};

export const BATCH_STATUS: Labels<BatchStatus> = {
  PENDING_ASSIGNMENT: { label: "Open", tone: "yellow" },
  PENDING_ACCEPTANCE: { label: "Open", tone: "yellow" },
  RIDER_ASSIGNED: { label: "Go to the hub", tone: "blue" },
  RIDER_AT_HUB: { label: "At the hub", tone: "yellow" },
  OUT_FOR_DELIVERY: { label: "Out for delivery", tone: "blue" },
  COMPLETED: { label: "Completed", tone: "green" },
  FAILED: { label: "Failed", tone: "red" },
  CANCELLED: { label: "Cancelled", tone: "gray" },
};

export const STOP_STATUS: Labels<StopStatus> = {
  PENDING: { label: "To deliver", tone: "gray" },
  ARRIVED: { label: "You've arrived", tone: "blue" },
  DELIVERED: { label: "Delivered", tone: "green" },
  CUSTOMER_UNAVAILABLE: { label: "Customer not available", tone: "red" },
  ADDRESS_ISSUE: { label: "Address problem", tone: "red" },
  DAMAGED: { label: "Damaged", tone: "red" },
  RETURN_REQUIRED: { label: "To be returned", tone: "red" },
  CANCELLED: { label: "Not delivered", tone: "red" },
};

export const EARNING_STATUS: Labels<EarningStatus> = {
  PENDING: { label: "Added to balance", tone: "green" },
  APPROVED: { label: "Approved", tone: "blue" },
  PAID: { label: "Paid", tone: "green" },
  ADJUSTED: { label: "Adjusted", tone: "gray" },
};

export const WITHDRAWAL_STATUS: Labels<WithdrawalStatus> = {
  WITHDRAWAL_REQUESTED: { label: "Requested", tone: "yellow" },
  WITHDRAWAL_PROCESSING: { label: "On its way", tone: "blue" },
  WITHDRAWAL_COMPLETED: { label: "Paid", tone: "green" },
  WITHDRAWAL_FAILED: { label: "Failed, back in your balance", tone: "red" },
};

export const REPORT_STATUS: Labels<IncidentStatus> = {
  OPEN: { label: "Sent", tone: "yellow" },
  IN_REVIEW: { label: "Being handled", tone: "blue" },
  RESOLVED: { label: "Resolved", tone: "green" },
  DISMISSED: { label: "Closed", tone: "gray" },
};

export const FAILURE_REASONS: Record<FailureReason, string> = {
  CUSTOMER_UNAVAILABLE: "Customer not available",
  CUSTOMER_REFUSED: "Customer refused the order",
  ADDRESS_ISSUE: "Address wrong or not reachable",
  DAMAGED_PACKAGE: "Package damaged",
  MISSING_PACKAGE: "Package missing",
  UNSAFE_LOCATION: "Location not safe",
  VEHICLE_BREAKDOWN: "Vehicle broke down",
  OTHER: "Other",
};

export const INCIDENT_TYPES: Record<IncidentType, string> = {
  TRAFFIC_DELAY: "Delay",
  VEHICLE_BREAKDOWN: "Vehicle broke down",
  UNSAFE_CONDITIONS: "Not safe to continue",
  MISSING_PACKAGE: "Package missing or not ready",
  DAMAGED_PACKAGE: "Package damaged",
  INCORRECT_ADDRESS: "Wrong address",
  CUSTOMER_UNAVAILABLE: "Customer not available",
  APP_OR_SYSTEM_ISSUE: "Problem with the app",
  OTHER: "Other",
};
