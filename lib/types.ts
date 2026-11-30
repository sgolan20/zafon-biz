/**
 * Core types for the meko.biz business directory.
 *
 * These types are shared between client and server (build-time) code.
 * Dates are ISO strings (as stored in D1).
 */

export type BusinessStatus = "pending" | "approved" | "rejected";

export interface Business {
  id: string;
  /** users.id of the business owner (linked by email). */
  ownerId?: string;
  status: BusinessStatus;

  // Core info
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;

  // Categorization
  category: string;
  subCategory?: string;
  tags?: string[];

  // Location
  town: string;
  region?: string;
  address?: string;

  // Contact
  contactName: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  website?: string;

  // Hours and social
  openingHours?: string;
  facebook?: string;
  instagram?: string;

  // Metadata (ISO strings, not Timestamps)
  /** Main photo of the business (R2, via /media/...). */
  coverUrl?: string;
  /** Business logo (R2, via /media/...). */
  logoUrl?: string;
  /** Photo of the owner(s), shown with the story. */
  ownerPhotoUrl?: string;

  /** The soul: delivers to all of Israel, reopened after the war, own story. */
  shipsNationwide: boolean;
  reopened: boolean;
  story?: string;
  /** Joined before the rebrand to meko.biz ("עסק מייסד"). */
  isFounding: boolean;

  createdAt: string;
  updatedAt?: string;
  approvedAt?: string;
  approvedBy?: string;
  shuffleSeed: number;
}

/**
 * Slim shape used for the public listing page and search index.
 *
 * The home page lazy-loads `/businesses.json` (a dump of every approved
 * business as `BusinessSummary[]`) so the initial HTML stays small even
 * when the catalog grows to thousands of entries. Only the fields the
 * card UI and Fuse search actually need are included — full details are
 * fetched per-page on the static `/business/[slug]/` route.
 */
export interface BusinessSummary {
  id: string;
  slug: string;
  name: string;
  category: string;
  shortDescription?: string;
  description: string;
  town: string;
  phone: string;
  whatsapp?: string;
  tags?: string[];
  coverUrl?: string;
  logoUrl?: string;
  shipsNationwide: boolean;
  reopened: boolean;
  isFounding: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  order: number;
}

export interface Town {
  id: string;
  name: string;
  region: string;
  isBorderCommunity: boolean;
  /** meko.biz area (lib/regions.ts), e.g. "upper-galilee". */
  areaId: string;
}

export type UserRole = "owner" | "admin";

export interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
  hasPassword: boolean;
}

/**
 * Form data submitted by the public registration form.
 * Mirrors Business but only the fields a business owner can set.
 */
export interface BusinessRegistrationData {
  name: string;
  description: string;
  category: string;
  town: string;
  contactName: string;
  phone: string;
  address?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  openingHours?: string;
  facebook?: string;
  instagram?: string;
}
