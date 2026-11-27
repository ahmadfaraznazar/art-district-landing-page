/**
 * Nytro360 CRM entity types and API envelope shapes.
 *
 * Field shapes are inferred from API.md request/response examples.
 * Every list endpoint returns: { status: boolean; data: T[]; pagination?: CrmPagination }
 * Single-entity responses:     { status: boolean; data: T; message?: string }
 * Error:                       { status: boolean; message: string }
 */

// ---------------------------------------------------------------------------
// Envelope / pagination
// ---------------------------------------------------------------------------

export interface CrmPagination {
  totalItem: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

export interface CrmListResponse<T> {
  status: boolean;
  data: T[];
  pagination?: CrmPagination;
}

export interface CrmItemResponse<T> {
  status: boolean;
  data: T;
  message?: string;
}

export interface CrmErrorResponse {
  status: boolean;
  message: string;
}

// ---------------------------------------------------------------------------
// Reference types (user summary embedded in list responses)
// ---------------------------------------------------------------------------

export type UserRef =
  | string
  | { _id?: string; name?: string; firstName?: string; lastName?: string; role?: string };

/** Normalise a user reference to a display name */
export function userName(ref: UserRef | undefined | null): string {
  if (!ref) return "—";
  if (typeof ref === "string") {
    if (/^[0-9a-fA-F]{24}$/.test(ref) || /^[0-9a-fA-F-]{32,}$/.test(ref)) {
      return "—";
    }
    return ref;
  }
  const joined = [ref.firstName, ref.lastName].filter(Boolean).join(" ");
  const name = ref.name || joined;
  if (name && (/^[0-9a-fA-F]{24}$/.test(name) || /^[0-9a-fA-F-]{32,}$/.test(name))) {
    return "—";
  }
  return name || "—";
}

export function userId(ref: UserRef | undefined | null): string | undefined {
  if (!ref) return undefined;
  return typeof ref === "string" ? ref : ref._id;
}

/**
 * Safely extract a display string from a value that may be a plain string,
 * a number, or an embedded sub-document (e.g. `{ _id, name, createdAt }`,
 * `{ _id, clientName }`, `{ _id, projectName }`). Never throws on objects.
 */
export function refText(v: unknown, fallback = "—"): string {
  if (v === undefined || v === null) return fallback;
  if (typeof v === "string") {
    if (/^[0-9a-fA-F]{24}$/.test(v) || /^[0-9a-fA-F-]{32,}$/.test(v)) return fallback;
    return v || fallback;
  }
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (Array.isArray(v)) return v.length ? refText(v[0], fallback) : fallback;
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    for (const key of ["name", "clientName", "projectName", "title", "label", "fullName"]) {
      const val = o[key];
      if (typeof val === "string" && val) return val;
    }
    const first = o.firstName;
    const last = o.lastName;
    if (typeof first === "string" || typeof last === "string") {
      return [first, last].filter((x): x is string => typeof x === "string" && !!x).join(" ") || fallback;
    }
    return fallback;
  }
  return fallback;
}

// ---------------------------------------------------------------------------
// Lead
// ---------------------------------------------------------------------------

export interface CrmLead {
  _id: string;
  clientName: string;
  clientEmail: string;
  clientMobile: string;
  altMobile?: string;
  /** Project name (some API payloads use `name` instead of `projectName`). */
  name?: string;
  projectName?: string;
  developer?: string;
  budget?: string;
  source: string;
  type: string;
  status: string;
  remarks?: string;
  whatsapp?: string;
  individual?: string;
  srManager?: UserRef;
  manager?: UserRef;
  assistantManager?: UserRef;
  teamLead?: UserRef;
  agent?: UserRef;
  /** Currently assigned user, returned as `{ _id, name, role }`. */
  assign?: { _id?: string; name?: string; role?: string };
  assignedAt?: string;
  createdAt: string;
  updatedAt: string;
  followUpTime?: string;
}

// ---------------------------------------------------------------------------
// Meeting
// ---------------------------------------------------------------------------

/** One appointment on a meeting record (the list endpoint nests status inside `meetings`). */
export interface CrmMeetingAppointment {
  scheduleDate?: string;
  remarks?: string;
  location?: string;
  status?: string;
  conductMeetingAddress?: string;
  coordinates?: { lat: string | null; lng: string | null };
  conductCoordinates?: { lat: string | null; lng: string | null };
  isMobile?: boolean;
  isLocationGranted?: boolean;
}

/** Embedded lead pulled into a meeting list response. */
export interface CrmMeetingLead {
  _id?: string;
  clientName?: string;
  clientMobile?: string;
  mobile?: string;
  clientEmail?: string;
  /** Project name (API uses `name` in most list responses). */
  name?: string;
  projectName?: string;
  status?: string;
  notes?: { note?: string; createdByName?: string; createdAt?: string }[];
  team?: { _id?: string; name?: string; teamName?: string };
}

export interface CrmMeeting {
  _id: string;
  /** May be a lead id string or a populated lead sub-document. */
  leadId?: string | CrmMeetingLead;
  lead?: string | CrmMeetingLead;
  clientName?: string;
  clientMobile?: string;
  clientEmail?: string;
  /** The product/development pitched (top-level on list responses). */
  productPitch?: string;
  /** Scheduled time of the meeting (top-level on list responses). */
  scheduleDate?: string;
  meetingDate?: string;
  meetingTime?: string;
  meetingType?: string;
  location?: string;
  agenda?: string;
  projectName?: string;
  project?: string | { _id?: string; projectName?: string; name?: string };
  status?: string;
  remarks?: string;
  srManager?: UserRef;
  manager?: UserRef;
  assistantManager?: UserRef;
  teamLead?: UserRef;
  agent?: UserRef;
  /** Populated appointments; status lives at `meetings[0].status`. */
  meetings?: CrmMeetingAppointment[];
  /** Creator as `{ _id, name, role }` on list responses. */
  createdBy?: UserRef;
  /** Assigned agent/user ids. */
  agents?: string[];
  team?: UserRef;
  /** Client verification flow returns this as an object */
  followUps?: { remarks?: string; createdAt?: string }[];
  createdAt?: string;
  updatedAt?: string;
}

// ---------------------------------------------------------------------------
// Booking
// ---------------------------------------------------------------------------

export interface CrmBooking {
  _id: string;
  lead?: string | { _id?: string; clientName?: string; clientMobile?: string };
  meeting?: string | { _id?: string; clientName?: string; scheduleDate?: string; meetingDate?: string };
  clientName?: string;
  clientMobile?: string;
  clientEmail?: string;
  /** Booking date (the BOOKING DATE column). */
  date?: string;
  /** Date the client meeting was scheduled for, on some responses. */
  scheduleDate?: string;
  /** Populated developer sub-document in list responses. */
  developer?: string | { _id?: string; name?: string };
  project?: string | { _id?: string; projectName?: string; name?: string };
  projectName?: string;
  /** Unit identifier (real API field). */
  unit?: string;
  unitNumber?: string;
  unitType?: string;
  typeOfProperty?: string;
  areaSQFT?: number;
  total?: number;
  dealValue?: number;
  bookingAmount?: number;
  /** Free-text unit notes (real API field: `propertyDetails`). */
  propertyDetails?: string;
  paymentPlan?: string;
  /** Token paid flag — the old CRM stores this as a boolean. */
  token?: boolean;
  /** Ownership type: "single" | "joined" | "grouped". */
  ownership?: string;
  ownerShipDetails?: CrmBookingOwner[];
  commission?: number;
  commissionPerc?: number;
  commissionPercentage?: number;
  netCommission?: number;
  clientLoyalty?: number;
  clientLoyaltyPerc?: number;
  brokerReferral?: number;
  brokerReferralPerc?: number;
  /** Entry status (real API field). */
  inputStatus?: string;
  entryStatus?: string;
  paymentMode?: string;
  paymentStatus?: string;
  status?: string;
  businessStatus?: string;
  relationshipManager?: string;
  passportNumber?: string;
  dateOfBirth?: string;
  address?: string;
  remarks?: string;
  /** KYC documents — hosted URLs returned by `media/upload`. */
  passport?: string;
  passport2?: string;
  emiratesID?: string;
  emiratesID2?: string;
  visa?: string;
  visa2?: string;
  paymentProof?: string;
  paymentProof2?: string;
  paymentProofArr?: string[];
  otherDocs?: string[];
  bookingForm?: string;
  agents?: { _id?: string; commission?: number; commissionPerc?: number; name?: string; role?: string }[];
  agent?: UserRef;
  createdByName?: string;
  srManager?: UserRef;
  createdAt?: string;
  updatedAt?: string;
}

/** One owner block of a booking (`ownerShipDetails` sub-document). */
export interface CrmBookingOwner {
  _id?: string;
  clientName?: string;
  clientMobile?: string;
  clientEmail?: string;
  passport?: string;
  passport2?: string;
  emiratesID?: string;
  emiratesID2?: string;
  visa?: string;
  visa2?: string;
  passportNumber?: string;
  dateOfBirth?: string;
  address?: string;
  nationality?: string;
  primary?: boolean;
}

// ---------------------------------------------------------------------------
// Project
// ---------------------------------------------------------------------------

export interface CrmProject {
  _id: string;
  projectName: string;
  developer?: string | { _id: string; name: string };
  location?: string;
  priceStarting?: string;
  projectType?: string;
  source?: string;
  pageName?: string;
  totalLeads?: number;
  srManager?: UserRef;
  members?: UserRef[];
  totalMembers?: number;
  roadShow?: boolean;
  isRoadShow?: boolean;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Developer
// ---------------------------------------------------------------------------

export interface CrmDeveloper {
  _id: string;
  name: string;
  contactPerson?: string | UserRef;
  primaryContact?: string | UserRef;
  contact?: string | UserRef;
  email?: string;
  phone?: string;
  mobile?: string;
  contactNumber?: string;
  primaryPhone?: string;
  liveProjects?: number | unknown[];
  projectCount?: number;
  status?: string;
  isActive?: boolean;
  relationshipManager?: UserRef;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// User (team member)
// ---------------------------------------------------------------------------

export interface CrmUser {
  _id: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  mobile?: string;
  role: string;
  designation?: string;
  team?: string | { _id: string; teamName?: string; name?: string };
  status?: string;
  isActive?: boolean;
  openLeads?: number;
  meetings?: number;
  bookings?: number;
  reportsTo?: UserRef;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Task / Activity
// ---------------------------------------------------------------------------

export interface CrmTask {
  _id: string;
  title: string;
  relatedTo?: string;
  owner?: UserRef;
  dueDate?: string;
  priority?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Dashboard KPIs
// ---------------------------------------------------------------------------

export type CrmCount = number | string | unknown[] | null;

/**
 * Normalise a `CrmCount` into a number.
 *
 * The CRM mixes real numbers, numeric strings, and — for some aggregate fields
 * — arrays whose length is the count, so every count read goes through here.
 * Anything unparseable becomes 0; callers that must distinguish "absent" from
 * "genuinely zero" should check their container for `undefined` first.
 */
export function toCrmCount(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const parsed = Number(value.replace(/[^0-9.-]/g, ""));
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if (Array.isArray(value)) return value.length;
  return 0;
}

export interface CrmDashboardKpi {
  leads?: CrmCount;
  meetings?: CrmCount;
  bookings?: CrmCount;
  users?: CrmCount;
  revenue?: number;
  conversionRate?: number;
  leadQuality?: Record<string, number>;
  leadsByProject?: { project: string; count: number }[];
  recentActivity?: { text: string; time: string }[];
}

/**
 * Raw `GET dashboard/lead-quality` payload.
 *
 * The endpoint is scoped by a `startDate`/`endDate` window supplied as HTTP-date
 * strings in UTC (e.g. "Tue, 29 Sep 2026 19:00:00 GMT") and nests its counts
 * under a `leadCount` key, capitalised by disposition, with a server-computed
 * `Total`:
 *
 *     { "leadCount": { "Qualified": 20, "Disqualified": 3, "Pending": 121, "Lost": 0, "Total": 144 } }
 *
 * Every field is optional because a window with no matching leads may omit
 * dispositions entirely, and the wrapper key is resolved defensively at runtime
 * — see `leadQualityPayload()` in `hooks/crm`.
 */
export interface CrmLeadQualityResponse {
  Qualified?: CrmCount;
  Disqualified?: CrmCount;
  Pending?: CrmCount;
  Lost?: CrmCount;
  Total?: CrmCount;
}

export interface CrmLeadQualityEnvelope {
  leadCount?: CrmLeadQualityResponse;
}

/** Disposition names this app knows how to plot, in donut order. */
export type CrmLeadQualityDisposition = "qualified" | "pending" | "disqualified" | "lost";

/**
 * `CrmLeadQualityResponse` normalised for the UI: lowercase keys, numeric
 * values (the API is loose about numbers vs. numeric strings) and a `total`
 * that trusts the server's `Total` when it is present, falling back to the sum
 * of the dispositions so the donut can never divide by zero against itself.
 */
export interface CrmLeadQualityCounts {
  qualified: number;
  pending: number;
  disqualified: number;
  lost: number;
  total: number;
}

/**
 * One row of `GET dashboard/lead-project-wise`.
 *
 * The endpoint takes the same `startDate` / `endDate` UTC HTTP-date window as
 * `dashboard/lead-quality` but answers with a bare array rather than a
 * count-bag, one entry per project, unsorted:
 *
 *     [ { "count": 86, "projectName": "Hyderabad Expo 3.0" }, ... ]
 */
export interface CrmLeadProjectWiseRow {
  count?: CrmCount;
  projectName?: string;
}

/** One project normalised for the bar chart. */
export interface CrmLeadProjectCount {
  /** Display name; falls back to "Unnamed project" when the API omits it. */
  project: string;
  count: number;
}

// ---------------------------------------------------------------------------
// Dashboard meetings
// ---------------------------------------------------------------------------

/** One status row inside a meetings period bucket. */
export interface CrmMeetingsBucketRow {
  /** API slugs: "conducted", "schedule", "reschedule" (also seen cancelled). */
  status?: string;
  count?: CrmCount;
  percentage?: CrmCount;
  fraction?: CrmCount;
}

/** A single period's breakdown, e.g. `yearly`. */
export interface CrmMeetingsBucket {
  total?: CrmCount;
  data?: CrmMeetingsBucketRow[];
}

/**
 * Raw `GET dashboard/meetings` payload: the same status breakdown repeated per
 * period, and each period can legitimately be empty.
 *
 *     { "weekly": { "total": 1, "data": [ { "status": "conducted", "count": 1, ... } ] },
 *       "monthly": { "total": 0, "data": [] },
 *       "yearly": { "total": 352, "data": [ ... ] } }
 */
export interface CrmMeetingsDashboard {
  weekly?: CrmMeetingsBucket;
  monthly?: CrmMeetingsBucket;
  yearly?: CrmMeetingsBucket;
}

/** Which period bucket of the meetings dashboard to read. */
export type CrmMeetingsPeriod = "weekly" | "monthly" | "yearly";

/**
 * One period's status rows normalised for the funnel. The API's own slugs are
 * "conducted" / "schedule" / "reschedule" (no trailing -d), so they are
 * normalised to real words here rather than leaking into the UI.
 */
export interface CrmMeetingsStatusCounts {
  conducted: number;
  scheduled: number;
  rescheduled: number;
  /** Sum of the three statuses above. */
  total: number;
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export interface CrmLoginResponse {
  token: string;
  _id: string;
  email: string;
  /**
   * Given name. The CRM returns this as `name` on auth responses (see
   * API.md §6.1.1 vs. the live payload) and as `firstName` on user records,
   * so both are accepted and normalised by `normalizeSession()`.
   */
  name?: string;
  firstName?: string;
  lastName?: string;
  role: string;
  team?: string;
  avatarUrl?: string | null;
  profileIncomplete?: boolean;
  missingProfileFields?: string[];
}
