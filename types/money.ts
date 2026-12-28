export type StaffRole = "ORG_ADMIN" | "ADMIN" | "HUB_STAFF";

export interface PayoutRequest {
  id: string;
  status: "WITHDRAWAL_REQUESTED" | "WITHDRAWAL_PROCESSING";
  amount: number;
  ownerName: string;
  ownerRole: "VENDOR" | "RIDER";
  accountName: string;
  accountNumber: string | null;
  bankName: string | null;
  requestedAt: string;
}

export interface PayoutResult {
  sent: number;
  problems: string[];
}

/** A paid order the customer never got. */
export interface RefundCandidate {
  orderId: string;
  status: string;
  amount: number;
  paidAt: string | null;
  /** Null until staff have looked into it. */
  recommended: boolean | null;
  reviewNote: string | null;
  reviewedBy: string | null;
}

/** Money a customer should get back but hasn't yet. */
export interface WaitingRefund {
  id: string;
  orderId: string;
  /** NEEDS_ATTENTION can only be completed in the Paystack dashboard. */
  type: "NOT_SENT" | "FAILED" | "NEEDS_ATTENTION";
  amount: number;
  details: string | null;
  createdAt: string;
}

/** A vendor's share of a failed delivery that waits because the vendor reached the hub late. */
export interface HeldPayout {
  id: string;
  orderId: string;
  vendorId: string;
  amount: number;
  minutesLate: number;
}

export interface MoneyApprover {
  id: string;
  role: StaffRole | null;
  /** Set when one person has the permission instead of a role. */
  email: string | null;
}
