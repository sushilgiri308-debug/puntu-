export type Language = 'en' | 'ne' | 'both';

export type GiftCategory = 'birthday' | 'christmas' | 'friendship' | 'memory' | 'letter' | 'rose';

export type MediaType = 'image' | 'video';

export interface SiteSettings {
  heroTitleEn: string;
  heroTitleNe: string;
  heroSubtitleEn: string;
  heroSubtitleNe: string;
  personalMessageEn: string;
  personalMessageNe: string;
  birthdayTitleEn: string;
  birthdayTitleNe: string;
  birthdaySubtitleEn: string;
  birthdaySubtitleNe: string;
  birthdayRevealEn: string;
  birthdayRevealNe: string;
  christmasTitleEn: string;
  christmasTitleNe: string;
  christmasNoteEn: string;
  christmasNoteNe: string;
  newYearTitleEn: string;
  newYearTitleNe: string;
  newYearNoteEn: string;
  newYearNoteNe: string;
  footerNoteEn: string;
  footerNoteNe: string;
  ownerId?: string;
}

export interface ChapterItem {
  id: string;
  slug: string;
  order: number;
  titleEn: string;
  titleNe: string;
  subtitleEn: string;
  subtitleNe: string;
  bodyEn: string;
  bodyNe: string;
  era?: string;
  dateDisplay?: string;
  published: boolean;
  ownerId?: string;
}

export interface MemoryItem {
  id: string;
  chapterSlug: string;
  mediaType: MediaType;
  mediaUrl: string;
  titleEn: string;
  titleNe: string;
  captionEn: string;
  captionNe: string;
  dateLabel: string;
  mood?: string;
  order: number;
  published: boolean;
  ownerId?: string;
}

export interface LetterItem {
  id: string;
  titleEn: string;
  titleNe: string;
  salutationEn: string;
  salutationNe: string;
  bodyEn: string;
  bodyNe: string;
  signoffEn: string;
  signoffNe: string;
  dateLabel: string;
  order: number;
  published: boolean;
  ownerId?: string;
}

export interface GiftItem {
  id: string;
  category: GiftCategory;
  titleEn: string;
  titleNe: string;
  messageEn: string;
  messageNe: string;
  accentColor: string;
  themeName?: string;
  order: number;
  published: boolean;
  ownerId?: string;
}
