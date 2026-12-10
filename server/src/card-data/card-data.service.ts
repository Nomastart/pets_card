import { HttpException, Injectable } from '@nestjs/common';
import {
  PET_ASSET_URLS,
  PET_DEFINITIONS,
  PITY_THRESHOLD,
  QUIZ_QUESTIONS,
  toCatalogItem,
} from '../pet-adopt/pet-catalog';
import { PetAdoptService } from '../pet-adopt/pet-adopt.service';
import type { IncomingHeaders } from '../lib/cloud-db';
import type { CardData } from './card-data.types';

@Injectable()
export class CardDataService {
  constructor(private readonly petAdoptService: PetAdoptService) {}

  async buildCardData(
    openId?: string,
    _delegateToken?: string,
    anonymousOpenId?: string,
    incomingHeaders: IncomingHeaders = {},
  ): Promise<CardData> {
    const visitorKey = this.petAdoptService.resolveVisitorKey(openId, anonymousOpenId);
    const userState = await this.petAdoptService.getCardUserState(visitorKey, incomingHeaders);

    return {
      contractVersion: '1.0.0',
      displayMode: 'intro',
      views: {
        intro: {
          badgeText: '治愈萌宠盲盒',
          promptText: '回答 4 个日常小问题，开启礼盒领养今天的专属 Q 版萌宠。',
          ctaText: '开始领养',
          giftImageUrl: PET_ASSET_URLS.giftBoxAltFace || PET_ASSET_URLS.giftBox,
        },
        quiz: {
          questions: QUIZ_QUESTIONS,
        },
        gift: {
          title: '礼盒打包好啦，点一点开启它',
          tapHint: '点击礼盒领养萌宠',
          boxImageUrl: PET_ASSET_URLS.giftBoxAltFace || PET_ASSET_URLS.giftBox,
          sparkleImageUrl: PET_ASSET_URLS.sparkle,
        },
        result: {
          retryText: '再领一只',
          newUnlockText: '新解锁图鉴',
          collectedText: '图鉴已收录',
          easterEggBadge: '触发隐藏彩蛋',
          pityBadge: '集齐 4 只保底稀有款',
        },
        catalog: {
          totalPets: PET_DEFINITIONS.length,
          pityThreshold: PITY_THRESHOLD,
          pets: PET_DEFINITIONS.map(toCatalogItem),
        },
      },
      userState,
      meta: {
        source: 'pet-adopt-service',
        dbReady: true,
      },
    };
  }

  async buildDyCardResponse(
    openId?: string,
    delegateToken?: string,
    anonymousOpenId?: string,
    incomingHeaders: IncomingHeaders = {},
  ): Promise<{ success: boolean; data: string }> {
    try {
      const payload = await this.buildCardData(
        openId,
        delegateToken,
        anonymousOpenId,
        incomingHeaders,
      );
      return {
        success: true,
        data: JSON.stringify(payload),
      };
    } catch (error: unknown) {
      if (error instanceof HttpException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : '获取卡片数据失败';
      console.error('[CardData] build failed:', error);
      return {
        success: false,
        data: JSON.stringify({ error: message }),
      };
    }
  }
}
