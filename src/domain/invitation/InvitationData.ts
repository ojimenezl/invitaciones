export interface VenueData {
  name: string;
  address: string;
  time: string;
  mapsQuery?: string;
  notes?: string;
}

export interface DressCodeData {
  title: string;
  description: string;
  colorsToAvoid?: string[];
  suggestedPalette?: string[];
}

export interface MenuCourseData {
  name: string;
  description: string;
}

export interface BankAccountData {
  bank: string;
  holder: string;
  number: string;
  alias?: string;
}

export interface ScheduleItemData {
  time: string;
  title: string;
  description?: string;
}

export interface RsvpCopyData {
  deadline: string;
  endpoint: string;
  maxCompanions?: number;
  question?: string;
  yesLabel?: string;
  noLabel?: string;
  lead?: string;
  /** Free-form RSVP question label (e.g. song request). Empty hides the field. */
  extraQuestion?: string;
}

/** Optional per-wedding media resolved from the client's Drive folder via Apps Script. */
export interface InvitationMediaData {
  music?: {
    casa?: string;
    banquete?: string;
    pista?: string;
  };
  couplePhotos?: string[];
}

export interface InvitationData {
  id: string;
  couple: { partnerA: string; partnerB: string };
  date: { start: string; end: string; timezone: string };
  ceremony: VenueData;
  reception: VenueData;
  dressCode: DressCodeData;
  menu: { courses: MenuCourseData[]; allergyNote: string };
  gifts: { message: string; accounts: BankAccountData[] };
  schedule: ScheduleItemData[];
  rsvp: RsvpCopyData;
  media?: InvitationMediaData;
}
