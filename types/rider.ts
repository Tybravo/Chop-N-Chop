import type { Coordinates, LivePosition } from "@/lib/map-location";

export type RiderStatus =
  | "UNVERIFIED"
  | "PENDING_APPROVAL"
  | "OFFLINE"
  | "ONLINE"
  | "ON_DELIVERY"
  | "BUSY"
  | "SUSPENDED";

export type VehicleType = "BICYCLE" | "MOTORCYCLE" | "CAR" | "VAN";

export interface RiderProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  status: RiderStatus;
  kycCompleted: boolean;
  zoneId: string | null;
  zoneName: string | null;
  vehicleType: VehicleType;
  vehiclePlateNumber: string | null;
  driversLicense: string | null;
  contactAddress: string | null;
  nextOfKinName: string | null;
  nextOfKinPhone: string | null;
  identityDocumentUrl: string | null;
  addressProofUrl: string | null;
  profilePictureUrl: string | null;
  bankName: string | null;
  bankAccountName: string | null;
  /** The last digits of the account number. */
  bankAccountEnding: string | null;
  createdAt: string;
}

export type ApplicationStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "WITHDRAWN";

export type BatchStatus =
  | "PENDING_ASSIGNMENT"
  | "PENDING_ACCEPTANCE"
  | "RIDER_ASSIGNED"
  | "RIDER_AT_HUB"
  | "OUT_FOR_DELIVERY"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED";

export interface RiderBatch {
  batchId: string;
  status: BatchStatus;
  zoneName: string | null;
  hub: { id: string; name: string; address: string; city?: string | null; state?: string | null; latitude: number | null; longitude: number | null } | null;
  deliverFrom: string | null;
  deliverUntil: string | null;
  orders: number;
  /** Known once the hub has packed every order. */
  packages: number | null;
  estimatedEarnings: number;
  applicationStatus: ApplicationStatus | null;
}

export interface BatchApplication {
  id: string;
  batchId: string;
  riderId: string;
  riderName: string;
  vehicleType: VehicleType;
  distanceKm: number | null;
  status: ApplicationStatus;
  appliedAt: string;
  decisionReason: string | null;
}

export type StopStatus =
  | "PENDING"
  | "ARRIVED"
  | "DELIVERED"
  | "CUSTOMER_UNAVAILABLE"
  | "ADDRESS_ISSUE"
  | "DAMAGED"
  | "RETURN_REQUIRED"
  | "CANCELLED";

export interface DeliveryStop {
  sequence: number;
  orderId: string;
  reference: string;
  status: StopStatus;
  customerName: string | null;
  phone: string | null;
  address: string;
  /** The door, if the customer marked it on the map. */
  location?: Coordinates | null;
  packages: number | null;
  arrivedAt: string | null;
  finishedAt: string | null;
  failureReason: FailureReason | null;
  failureNotes: string | null;
}

export interface BatchDetails {
  batch: RiderBatch;
  riderId: string | null;
  riderName: string | null;
  stops: DeliveryStop[];
}

/** A batch that is being delivered. */
export interface RiderOnTheRoad {
  delivery: BatchDetails;
  /** Null when the rider's phone hasn't shared it lately. */
  position: LivePosition | null;
  headingTo: string | null;
}

export interface PickupManifest {
  batchId: string;
  status: BatchStatus;
  packages: number;
  everythingPacked: boolean;
  orders: { stop: number; orderId: string; reference: string; packed: boolean; packages: number }[];
}

export type FailureReason =
  | "CUSTOMER_UNAVAILABLE"
  | "CUSTOMER_REFUSED"
  | "ADDRESS_ISSUE"
  | "DAMAGED_PACKAGE"
  | "MISSING_PACKAGE"
  | "UNSAFE_LOCATION"
  | "VEHICLE_BREAKDOWN"
  | "OTHER";

export type IncidentType =
  | "VEHICLE_BREAKDOWN"
  | "TRAFFIC_DELAY"
  | "UNSAFE_CONDITIONS"
  | "CUSTOMER_UNAVAILABLE"
  | "INCORRECT_ADDRESS"
  | "DAMAGED_PACKAGE"
  | "MISSING_PACKAGE"
  | "APP_OR_SYSTEM_ISSUE"
  | "OTHER";

export type EarningStatus = "PENDING" | "APPROVED" | "PAID" | "ADJUSTED";

export interface RiderEarnings {
  availableBalance: number;
  totalLifetimeEarnings: number;
  recentHistory: {
    id: string;
    /** Empty for a bonus or deduction. */
    batchId: string | null;
    amount: number;
    description: string;
    status: EarningStatus;
    createdAt: string;
  }[];
}

export type IncidentStatus = "OPEN" | "IN_REVIEW" | "RESOLVED" | "DISMISSED";

/** What the rider reported and how far operations are with it. */
export interface RiderReport {
  id: string;
  type: IncidentType;
  status: IncidentStatus;
  notes: string | null;
  batchId: string | null;
  occurredAt: string;
}

export interface Bank {
  name: string;
  code: string;
}

export type WithdrawalStatus = "WITHDRAWAL_REQUESTED" | "WITHDRAWAL_PROCESSING" | "WITHDRAWAL_COMPLETED" | "WITHDRAWAL_FAILED";

export interface Withdrawal {
  id: string;
  type: WithdrawalStatus;
  /** Negative, because it leaves the wallet. */
  amount: number;
  referenceId: string;
  createdAt: string;
}

/** An incident as operations see it. */
export interface Incident {
  id: string;
  type: IncidentType;
  status: IncidentStatus;
  notes: string | null;
  evidenceUrl: string | null;
  occurredAt: string;
  riderName: string | null;
  riderPhone: string | null;
  batchId: string | null;
  orderReference: string | null;
  customerPhone: string | null;
  deliveryAddress: string | null;
  resolutionNote: string | null;
}
