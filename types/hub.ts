import { PickupManifest } from "@/types/rider";

export interface Hub {
  id: string;
  name: string;
  address: string;
}

export interface HubStaff {
  id: string;
  email: string;
  firstName: string | null;
  role: string;
  /** The hub the backend ties this person to. Without one they choose it themselves. */
  preferredHubId: string | null;
}

export interface HubDrop {
  id: string;
  date: string;
  category: string | null;
  closeTime: string | null;
  status: string;
}

export type QcStatus = "PENDING" | "PASS" | "FAIL" | "REQUIRES_REVIEW";

export interface ExpectedVendor {
  vendorId: string;
  name: string;
  meals: { name: string; quantity: number }[];
  expectedUnits: number;
  /** Meals that passed the check, over all drop-offs. */
  receivedUnits: number;
  /** Orders with this vendor's meals can be packed. */
  accepted: boolean;
  lastCheck: QcStatus | null;
  lastNotes: string | null;
  lastDroppedOffAt: string | null;
}

export interface ExpectedDropoffs {
  deadline: string | null;
  vendors: ExpectedVendor[];
}

export interface DropoffPayload {
  hubId: string;
  vendorId: string;
  dropMenuId: string;
  expectedUnits: number;
  receivedUnits: number;
  qcStatus: QcStatus;
  qcNotes?: string;
}

export interface PackingOrder {
  orderId: string;
  reference: string;
  zoneName: string;
  deliverFrom: string | null;
  items: { itemId: string; vendorId: string; name: string; quantity: number; received: boolean }[];
  readyToPack: boolean;
  /** Null until the order is packed. */
  packageCount: number | null;
}

export interface HubBatch {
  manifest: PickupManifest;
  zoneName: string | null;
  deliverFrom: string | null;
  deliverUntil: string | null;
  riderName: string | null;
}
