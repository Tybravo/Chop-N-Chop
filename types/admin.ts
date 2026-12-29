export type AdminRole = "SUPER_ADMIN" | "ORG_ADMIN" | "ADMIN" | "FINANCE_ADMIN" | "HUB_STAFF" | "SUB_ADMIN" | "OFFICE_STAFF" | "RIDER" | "CUSTOMER" | "VENDOR";

export interface UserProfileResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: string;
  preferredHubId: string;
  marketingOptIn: boolean;
  profilePictureUrl?: string;
}

export interface UpdateProfilePayload {
  firstName?: string;
  lastName?: string;
  phone?: string;
  preferredHubId?: string;
  marketingOptIn?: boolean;
}

export interface AdminUser {
  id: string;
  name?: string;
  email: string;
  role: AdminRole;
  avatarUrl?: string;
  createdAt: string;
  status: "ACTIVE" | "INACTIVE" | "PENDING_VERIFICATION" | "SUSPENDED";
  brand?: string;
}

export interface LoginPayload {
  emailOrUsername: string;
  pin: string;
}

export interface OTPPayload {
  email: string;
  otp: string;
}

export interface ChangePinPayload {
  oldPin: string;
  newPin: string;
}

export interface InitiateRecoveryPayload {
  email: string;
}

export interface ResetPinPayload {
  email: string;
  otp: string;
  newPin: string;
  confirmPin: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user_id: string;
  message: string;
  role: string;
  status: string;
  profilePictureUrl?: string;
}

export interface InviteAdminPayload {
  email: string;
  phone: string;
  assignedBrand: "CHOP_N_CHOP" | "DRIVE_THRU_AFIA" | "";
  role: "ORG_ADMIN" | "ADMIN" | "FINANCE_ADMIN" | "HUB_STAFF" | "VENDOR" | "RIDER" | "";
}

export interface InviteAdminResponse {
  success: boolean;
  message: string;
  data: string;
}

/** A page of a list; pages count from 0. */
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
}

export interface AdminOverview {
  ordersToday: number;
  ordersYesterday: number;
  paidToday: number;
  receivedToday: number;
  receivedYesterday: number;
  /** Paid orders of all days that haven't reached the customer. */
  toDeliver: number;
  deliveredToday: number;
  notDelivered: number;
  customers: number;
  newCustomersThisWeek: number;
  activeVendors: number;
  activeRiders: number;
}

export interface AdminOrder {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  customerName: string;
  deliveryDate: string | null;
  deliveryAddress: string | null;
  items: { name: string; quantity: number }[];
}

export interface AdminCustomer {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  status: string;
  joinedAt: string | null;
  paidOrders: number;
}

export interface AdminPayment {
  id: string;
  reference: string;
  orderId: string;
  customerEmail: string | null;
  amount: number;
  refundedAmount: number | null;
  method: string | null;
  status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  createdAt: string;
}

export interface Zone {
  id: string;
  name: string;
  code: string;
  description: string;
  hubId: string;
  status: "DRAFT" | "ACTIVE" | "INACTIVE";
  baseDeliveryFee: number;
  estimatedDeliveryMinutes: number;
  boundary: Record<string, unknown>;
}

export interface CreateZonePayload {
  name: string;
  code: string;
  description: string;
  hubId: string;
  baseDeliveryFee: number;
  estimatedDeliveryMinutes: number;
}

export interface UpdateZonePayload {
  name: string;
  code: string;
  description: string;
  hubId: string;
  baseDeliveryFee: number;
  estimatedDeliveryMinutes: number;
}

export interface OpeningTime {
  hour: number;
  minute: number;
  second: number;
  nano: number;
}

export interface Hub {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  status: "ACTIVE" | "INACTIVE";
  openingTime: OpeningTime;
  closingTime: OpeningTime;
}

export interface CreateHubPayload {
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  /** Backend expects LocalTime as a "HH:mm:ss" string. */
  openingTime: string;
  closingTime: string;
}

export interface UpdateHubPayload {
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  /** Backend expects LocalTime as a "HH:mm:ss" string. */
  openingTime: string;
  closingTime: string;
}

// ---------------------------------------------------------------------------
// Admin Drop Off Windows
// ---------------------------------------------------------------------------

export type DropWindowType = "BREAKFAST" | "LUNCH" | "DINNER" | "ALL_DAY";

export const DROP_WINDOW_TYPES: DropWindowType[] = [
  "BREAKFAST",
  "LUNCH",
  "DINNER",
  "ALL_DAY",
];

/** Times are in Lagos time. */
export interface ConfigureDropWindowRequest {
  meals: DropWindowType[];
  /** "YYYY-MM-DD" */
  deliveryDate: string;
  /** "YYYY-MM-DDTHH:mm" */
  ordersOpenAt: string;
  ordersCloseAt: string;
  /** "HH:mm" on the day of delivery. Two hours after orders close when left out. */
  vendorsArriveBy?: string;
  /** Times customers can choose at checkout, for each meal. Only used for a new drop. */
  deliveryTimes?: NewDeliveryTime[];
}

/** One meal menu (e.g. LUNCH) inside a drop window. */
export interface DropMenuSummary {
  id: string;
  category: string;
  status?: string;
  /** When vendors have to be at the hub, in Lagos time. */
  vendorDropoffDeadline?: string;
}

/** A time customers can choose at checkout. */
export interface DeliveryTime {
  id: string;
  startTime: string;
  endTime: string;
  maxOrders: number;
  bookedOrders: number;
}

export interface NewDeliveryTime {
  /** 24-hour "HH:mm". */
  startTime: string;
  endTime: string;
  maxOrders: number;
}

export interface DropWindowResponse {
  id: string;
  status?: string;
  /** "YYYY-MM-DD" */
  deliveryDate: string;
  /** "YYYY-MM-DDTHH:mm:ss" */
  ordersOpenAt: string;
  ordersCloseAt: string;
  dropMenus: DropMenuSummary[];
}

