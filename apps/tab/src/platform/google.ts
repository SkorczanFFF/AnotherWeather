/**
 * Google's own destinations, as on Chrome's new tab: the corner links, the app launcher,
 * AI Mode and Lens. Web search itself goes through chrome.search (platform/search.ts).
 */

import type { TabText } from "../locales/en";

export const GMAIL_URL = "https://mail.google.com/mail/";
export const IMAGES_URL = "https://www.google.com/imghp";
export const ACCOUNT_URL = "https://myaccount.google.com/";

/** Lens takes an uploaded image as a multipart POST of this field and answers with its results page. */
export const LENS_UPLOAD_URL = "https://lens.google.com/v3/upload";
export const LENS_IMAGE_FIELD = "encoded_image";
export const lensByUrl = (imageUrl: string): string =>
  `https://lens.google.com/uploadbyurl?url=${encodeURIComponent(imageUrl)}`;

export const searchUrl = (text: string): string => `https://www.google.com/search?q=${encodeURIComponent(text)}`;

/** Google Search's AI Mode; empty text opens it without a question. */
export const aiModeUrl = (text: string): string =>
  `https://www.google.com/search?udm=50${text ? `&q=${encodeURIComponent(text)}` : ""}`;

/** Google's product icon (96 px), fetched only while the launcher is open. */
const icon = (product: string) => `https://www.gstatic.com/images/branding/product/2x/${product}_48dp.png`;

interface GoogleApp {
  /** Its name in the page's texts (`apps`). */
  id: keyof TabText["apps"];
  url: string;
  icon: string;
}

/** The launcher (Search and the account have their own places). */
export const GOOGLE_APPS: GoogleApp[] = [
  { id: "gmail", url: GMAIL_URL, icon: icon("gmail_2020q4") },
  { id: "drive", url: "https://drive.google.com/", icon: icon("drive_2020q4") },
  { id: "calendar", url: "https://calendar.google.com/", icon: icon("calendar_2020q4") },
  { id: "maps", url: "https://maps.google.com/", icon: icon("maps") },
  { id: "youtube", url: "https://www.youtube.com/", icon: icon("youtube") },
  { id: "photos", url: "https://photos.google.com/", icon: icon("photos") },
  { id: "meet", url: "https://meet.google.com/", icon: icon("meet_2020q4") },
  { id: "docs", url: "https://docs.google.com/", icon: icon("docs_2020q4") },
  { id: "translate", url: "https://translate.google.com/", icon: icon("translate") },
  { id: "news", url: "https://news.google.com/", icon: icon("news") },
  { id: "keep", url: "https://keep.google.com/", icon: icon("keep_2020q4") },
  { id: "gemini", url: "https://gemini.google.com/", icon: icon("gemini") },
];
