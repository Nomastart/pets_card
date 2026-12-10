import { BadRequestException, Injectable } from '@nestjs/common';
import type {
  AdoptionRecord,
  AdoptionTriggerType,
  CardDataUserState,
} from '../card-data/card-data.types';
import {
  PET_ASSET_URLS,
  PET_BY_ID,
  PET_DEFINITIONS,
  PITY_THRESHOLD,
  pickAdoptedPet,
  toCatalogItem,
  validateAnswers,
} from './pet-catalog';
import { PetAdoptRepository } from './pet-adopt.repository';
import type { IncomingHeaders } from '../lib/cloud-db';

export interface LandingCollectionEntry {
  id: string;
  name: string;
  species: 'cat' | 'dog';
  rarity: 'normal' | 'hidden' | 'rare';
  rarityLabel: string;
  unlocked: boolean;
  imageUrl: string;
  thumbUrl: string;
  accentColor: string;
  tagline: string;
  gotCount: number;
  firstGotAt: string | null;
  sampleQuote: string;
}

export interface LandingPayload {
  currentAdoption: AdoptionRecord | null;
  progress: {
    totalPets: number;
    unlockedCount: number;
    pityThreshold: number;
    pityCount: number;
    pityReady: boolean;
    allCollected: boolean;
    totalAdopt: number;
  };
  collection: LandingCollectionEntry[];
  upcomingSeries: Array<{ title: string; statusText: string; desc: string }>;
  disclaimer: string;
}

@Injectable()
export class PetAdoptService {
  constructor(private readonly repo: PetAdoptRepository) {}

  resolveVisitorKey(openId?: string, anonymousOpenId?: string): string {
    const candidate = openId?.trim() || anonymousOpenId?.trim() || '';
    if (candidate && /^[a-zA-Z0-9_.:@-]{1,120}$/.test(candidate)) {
      return candidate;
    }
    return 'preview-guest';
  }

  private buildLastAdoption(
    petId: string | null,
    quote: string | null,
    isNewUnlock: number,
    triggerType: string | null,
    adoptedAt: Date | string | null,
  ): AdoptionRecord | null {
    if (!petId) return null;
    const def = PET_BY_ID.get(petId);
    if (!def) return null;
    const urls = PET_ASSET_URLS.pets[def.id] || { imageUrl: '', thumbUrl: '' };
    const normalizedTrigger: AdoptionTriggerType =
      triggerType === 'easter_egg' || triggerType === 'pity' ? triggerType : 'normal';
    return {
      petId: def.id,
      petName: def.name,
      species: def.species,
      rarity: def.rarity,
      rarityLabel: def.rarityLabel,
      imageUrl: urls.imageUrl,
      quote: quote || def.quotes[0],
      isNewUnlock: Boolean(isNewUnlock),
      triggerType: normalizedTrigger,
      adoptedAt: adoptedAt ? new Date(adoptedAt).toISOString() : new Date().toISOString(),
    };
  }

  async getCardUserState(
    visitorKey: string,
    incomingHeaders: IncomingHeaders = {},
  ): Promise<CardDataUserState> {
    const { progress, collections } = await this.repo.getVisitorState(
      visitorKey,
      incomingHeaders,
    );
    const unlockedPetIds = collections.map((row) => row.pet_id);
    const unlockedSet = new Set(unlockedPetIds);
    const hasLockedHidden = ['dog-rainbow', 'cat-star'].some((id) => !unlockedSet.has(id));
    const pityCount = progress?.pity_count ?? 0;

    return {
      unlockedPetIds,
      totalAdopt: progress?.total_adopt ?? 0,
      pityCount,
      pityReady: hasLockedHidden && pityCount >= PITY_THRESHOLD,
      lastAdoption: progress
        ? this.buildLastAdoption(
            progress.last_pet_id,
            progress.last_quote,
            progress.last_is_new_unlock,
            progress.last_trigger_type,
            progress.last_adopted_at,
          )
        : null,
    };
  }

  async adoptPet(
    visitorKey: string,
    rawAnswers: unknown,
    incomingHeaders: IncomingHeaders = {},
  ): Promise<{ success: boolean }> {
    const answers = validateAnswers(rawAnswers);
    if (!answers) {
      throw new BadRequestException('请选择完整的 4 道预设题目选项');
    }

    const { progress, collections } = await this.repo.getVisitorState(
      visitorKey,
      incomingHeaders,
    );
    const unlockedPetIds = collections.map((row) => row.pet_id);
    const currentPityCount = progress?.pity_count ?? 0;

    const decision = pickAdoptedPet(answers, unlockedPetIds, currentPityCount);
    const isNewUnlock = !unlockedPetIds.includes(decision.pet.id);

    console.log('[PetAdopt] adopt decision', {
      visitorKey,
      petId: decision.pet.id,
      triggerType: decision.triggerType,
      isNewUnlock,
      nextPityCount: decision.nextPityCount,
    });

    await this.repo.saveAdoption(
      {
        visitorKey,
        petId: decision.pet.id,
        quote: decision.quote,
        isNewUnlock,
        triggerType: decision.triggerType,
        nextPityCount: decision.nextPityCount,
      },
      incomingHeaders,
    );

    return { success: true };
  }

  async getLandingPayload(
    visitorKey: string,
    incomingHeaders: IncomingHeaders = {},
  ): Promise<LandingPayload> {
    const { progress, collections } = await this.repo.getVisitorState(
      visitorKey,
      incomingHeaders,
    );
    const collectionMap = new Map(collections.map((row) => [row.pet_id, row]));

    const collection: LandingCollectionEntry[] = PET_DEFINITIONS.map((def) => {
      const record = collectionMap.get(def.id);
      const catalog = toCatalogItem(def);
      const unlocked = Boolean(record);
      return {
        id: catalog.id,
        name: unlocked ? catalog.name : '未解锁萌宠',
        species: catalog.species,
        rarity: catalog.rarity,
        rarityLabel: catalog.rarity === 'normal' ? '常规款' : '隐藏款',
        unlocked,
        imageUrl: unlocked ? catalog.imageUrl : '',
        thumbUrl: unlocked ? catalog.thumbUrl : '',
        accentColor: catalog.accentColor,
        tagline: unlocked ? catalog.tagline : '',
        gotCount: record?.got_count ?? 0,
        firstGotAt: record ? new Date(record.first_got_at).toISOString() : null,
        sampleQuote: unlocked ? def.quotes[0] : '',
      };
    });

    const unlockedCount = collections.length;
    const allCollected = unlockedCount >= PET_DEFINITIONS.length;
    const hasLockedHidden = ['dog-rainbow', 'cat-star'].some((id) => !collectionMap.has(id));
    const pityCount = progress?.pity_count ?? 0;

    return {
      currentAdoption: progress
        ? this.buildLastAdoption(
            progress.last_pet_id,
            progress.last_quote,
            progress.last_is_new_unlock,
            progress.last_trigger_type,
            progress.last_adopted_at,
          )
        : null,
      progress: {
        totalPets: PET_DEFINITIONS.length,
        unlockedCount,
        pityThreshold: PITY_THRESHOLD,
        pityCount,
        pityReady: hasLockedHidden && pityCount >= PITY_THRESHOLD,
        allCollected,
        totalAdopt: progress?.total_adopt ?? 0,
      },
      collection,
      upcomingSeries: [
        {
          title: '生活决策盲盒',
          statusText: '筹备中',
          desc: '纠结吃什么穿什么，翻一张小卡立刻拿主意',
        },
        {
          title: '趣味科普挑战',
          statusText: '筹备中',
          desc: '冷知识快问快答，边玩边攒知识勋章',
        },
      ],
      disclaimer: '签文仅供娱乐',
    };
  }
}
