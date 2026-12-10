/**
 * CardData 类型定义（SSOT）。
 * 与 server/src/card-data/card-data.types.ts 保持同步。
 */

export type PetSpecies = 'cat' | 'dog';
export type PetRarity = 'normal' | 'hidden' | 'rare';
export type AdoptionTriggerType = 'normal' | 'easter_egg' | 'pity';

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  title: string;
  options: QuizOption[];
}

export interface PetCatalogItem {
  id: string;
  name: string;
  species: PetSpecies;
  rarity: PetRarity;
  rarityLabel: string;
  tagline: string;
  imageUrl: string;
  thumbUrl: string;
  accentColor: string;
}

export interface AdoptionRecord {
  petId: string;
  petName: string;
  species: PetSpecies;
  rarity: PetRarity;
  rarityLabel: string;
  imageUrl: string;
  quote: string;
  isNewUnlock: boolean;
  triggerType: AdoptionTriggerType;
  adoptedAt: string;
}

export interface IntroViewPayload {
  badgeText: string;
  promptText: string;
  ctaText: string;
  giftImageUrl: string;
}

export interface QuizViewPayload {
  questions: QuizQuestion[];
}

export interface GiftViewPayload {
  title: string;
  tapHint: string;
  boxImageUrl: string;
  sparkleImageUrl: string;
}

export interface ResultViewPayload {
  retryText: string;
  newUnlockText: string;
  collectedText: string;
  easterEggBadge: string;
  pityBadge: string;
}

export interface CatalogViewPayload {
  totalPets: number;
  pityThreshold: number;
  pets: PetCatalogItem[];
}

export interface CardDataViews {
  intro: IntroViewPayload;
  quiz: QuizViewPayload;
  gift: GiftViewPayload;
  result: ResultViewPayload;
  catalog: CatalogViewPayload;
}

export interface CardDataUserState {
  unlockedPetIds: string[];
  totalAdopt: number;
  pityCount: number;
  pityReady: boolean;
  lastAdoption: AdoptionRecord | null;
}

export interface CardData {
  contractVersion: string;
  displayMode: keyof CardDataViews;
  views: CardDataViews;
  userState?: CardDataUserState;
  meta?: {
    source?: string;
    dbReady?: boolean;
  };
}

/** 平台 dy_card/data 外层响应壳（固定） */
export interface DyCardApiResponse {
  success: boolean;
  data: string;
}
