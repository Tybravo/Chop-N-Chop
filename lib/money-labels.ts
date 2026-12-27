import { type Tone } from "@/lib/rider-labels";
import { RefundCandidate, StaffRole, WaitingRefund } from "@/types/money";

export const orderNumber = (orderId: string) => `Order #${orderId.slice(0, 8).toUpperCase()}`;

export const ROLE_NAMES: Record<StaffRole, string> = { ORG_ADMIN: "Organisation admins", ADMIN: "Admins", HUB_STAFF: "Hub staff" };

const WHY: Record<string, string> = {
  DELIVERY_FAILED: "The delivery failed",
  RETURNED_TO_HUB: "Came back to the hub",
  NO_SHOW: "Nobody picked it up",
};
export const whyNotReceived = (status: string) => WHY[status] ?? "Not received";

export function advice({ recommended }: RefundCandidate): { label: string; tone: Tone } {
  if (recommended === null) return { label: "Not checked yet", tone: "gray" };
  return recommended ? { label: "Refund recommended", tone: "green" } : { label: "Advised against", tone: "red" };
}

export const REFUND_STATE: Record<WaitingRefund["type"], { label: string; tone: Tone }> = {
  NOT_SENT: { label: "Not sent yet", tone: "yellow" },
  FAILED: { label: "Didn't arrive", tone: "red" },
  NEEDS_ATTENTION: { label: "Complete it at Paystack", tone: "blue" },
};
