export const ALLOWED_TAGS = [
  'Bachelor-friendly',
  'Couple-friendly',
  'Queer-friendly',
  'Pet-friendly',
  'Student-friendly',
  'Working Professionals',
  'Short-term / Flexible Stay',
  'WFH-friendly',
  'No Curfew',
  'Owner-free',
  'Smoke & Alcohol-free',
] as const;

export type AllowedTag = (typeof ALLOWED_TAGS)[number];

export type ListingType = 'SEEKING' | 'OFFERING';
export type ListingModeSetting = 'both' | 'seeking_only' | 'offering_only';

export type MegathreadConfigResponse = {
  type: 'config';
  postId: string;
  username: string;
  listingMode: ListingModeSetting;
  zones: string[];
  enabledTags: string[];
  cardDetails: string;
  cardDescription: string;
  seekingButtonLabel: string;
  offeringButtonLabel: string;
  cardFooterTip: string;
};

export type SubmitListingRequest = {
  listingType: ListingType;
  zones: string[];
  locality: string;
  propertyType: string;
  sharingType: string;
  monthlyRent?: string;
  minBudget?: string;
  maxBudget?: string;
  rentNote?: string;
  moveIn: string;
  tags: string[];
  details: string;
};

export type SubmitListingResponse = {
  status: 'success';
  commentId: string;
  permalink?: string;
};

export type ApiErrorResponse = {
  status: 'error';
  message: string;
};