import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { getDatabase, type IncomingHeaders } from '../lib/cloud-db';

export interface PetCollectionRow {
  _id?: string;
  visitor_key: string;
  pet_id: string;
  first_got_at: Date | string;
  got_count: number;
}

export interface PetProgressRow {
  _id?: string;
  visitor_key: string;
  total_adopt: number;
  pity_count: number;
  last_pet_id: string | null;
  last_quote: string | null;
  last_is_new_unlock: number;
  last_trigger_type: string | null;
  last_adopted_at: Date | string | null;
}

export interface SaveAdoptionParams {
  visitorKey: string;
  petId: string;
  quote: string;
  isNewUnlock: boolean;
  triggerType: 'normal' | 'easter_egg' | 'pity';
  nextPityCount: number;
}

interface CloudProgressDoc {
  _id?: string;
  visitorKey: string;
  totalAdopt?: number;
  pityCount?: number;
  lastPetId?: string | null;
  lastQuote?: string | null;
  lastIsNewUnlock?: number;
  lastTriggerType?: string | null;
  lastAdoptedAt?: string | null;
}

interface CloudCollectionDoc {
  _id?: string;
  visitorKey: string;
  petId: string;
  gotCount?: number;
  firstGotAt?: string;
}

@Injectable()
export class PetAdoptRepository {
  private mapDbUnavailable(error: unknown): never {
    const code = (error as { code?: string; errno?: number } | null)?.code;
    const message = error instanceof Error ? error.message : String(error);
    console.error('[PetAdoptRepository] cloud database operation failed:', { code, message });
    if (
      message.includes('context ticket') ||
      message.includes('not found') ||
      message.includes('NOT_FOUND') ||
      message.includes('collection') ||
      code === 'ECONNREFUSED' ||
      code === 'DATABASE_INITIALIZING'
    ) {
      throw new ServiceUnavailableException({
        code: 'DATABASE_INITIALIZING',
        message: '数据准备中，请稍后重试',
      });
    }
    throw error;
  }

  async getVisitorState(
    visitorKey: string,
    incomingHeaders: IncomingHeaders = {},
  ): Promise<{
    progress: PetProgressRow | null;
    collections: PetCollectionRow[];
  }> {
    try {
      const database = getDatabase('open', incomingHeaders);
      const progressRes = (await database
        .collection('pet_progress')
        .where({ visitorKey })
        .limit(1)
        .get()) as { data?: CloudProgressDoc[] };
      const collectionRes = (await database
        .collection('pet_collection')
        .where({ visitorKey })
        .orderBy('firstGotAt', 'asc')
        .limit(20)
        .get()) as { data?: CloudCollectionDoc[] };

      const pDoc = Array.isArray(progressRes?.data) && progressRes.data.length > 0
        ? progressRes.data[0]
        : null;
      const cDocs = Array.isArray(collectionRes?.data) ? collectionRes.data : [];

      return {
        progress: pDoc
          ? {
              _id: pDoc._id,
              visitor_key: pDoc.visitorKey,
              total_adopt: pDoc.totalAdopt ?? 0,
              pity_count: pDoc.pityCount ?? 0,
              last_pet_id: pDoc.lastPetId ?? null,
              last_quote: pDoc.lastQuote ?? null,
              last_is_new_unlock: pDoc.lastIsNewUnlock ?? 0,
              last_trigger_type: pDoc.lastTriggerType ?? null,
              last_adopted_at: pDoc.lastAdoptedAt ?? null,
            }
          : null,
        collections: cDocs.map((doc) => ({
          _id: doc._id,
          visitor_key: doc.visitorKey,
          pet_id: doc.petId,
          first_got_at: doc.firstGotAt || new Date().toISOString(),
          got_count: doc.gotCount ?? 1,
        })),
      };
    } catch (error: unknown) {
      this.mapDbUnavailable(error);
    }
  }

  async saveAdoption(
    params: SaveAdoptionParams,
    incomingHeaders: IncomingHeaders = {},
  ): Promise<void> {
    try {
      const database = getDatabase('open', incomingHeaders);
      const nowIso = new Date().toISOString();

      const colColl = database.collection('pet_collection');
      const existingColRes = (await colColl
        .where({ visitorKey: params.visitorKey, petId: params.petId })
        .limit(1)
        .get()) as { data?: CloudCollectionDoc[] };
      const existingCol =
        Array.isArray(existingColRes?.data) && existingColRes.data.length > 0
          ? existingColRes.data[0]
          : null;

      if (existingCol?._id) {
        await colColl.doc(existingCol._id).update({
          gotCount: (existingCol.gotCount ?? 0) + 1,
        });
      } else {
        await colColl.add({
          visitorKey: params.visitorKey,
          petId: params.petId,
          gotCount: 1,
          firstGotAt: nowIso,
        });
      }

      const progColl = database.collection('pet_progress');
      const existingProgRes = (await progColl
        .where({ visitorKey: params.visitorKey })
        .limit(1)
        .get()) as { data?: CloudProgressDoc[] };
      const existingProg =
        Array.isArray(existingProgRes?.data) && existingProgRes.data.length > 0
          ? existingProgRes.data[0]
          : null;

      if (existingProg?._id) {
        await progColl.doc(existingProg._id).update({
          totalAdopt: (existingProg.totalAdopt ?? 0) + 1,
          pityCount: params.nextPityCount,
          lastPetId: params.petId,
          lastQuote: params.quote,
          lastIsNewUnlock: params.isNewUnlock ? 1 : 0,
          lastTriggerType: params.triggerType,
          lastAdoptedAt: nowIso,
        });
      } else {
        await progColl.add({
          visitorKey: params.visitorKey,
          totalAdopt: 1,
          pityCount: params.nextPityCount,
          lastPetId: params.petId,
          lastQuote: params.quote,
          lastIsNewUnlock: params.isNewUnlock ? 1 : 0,
          lastTriggerType: params.triggerType,
          lastAdoptedAt: nowIso,
        });
      }
    } catch (error: unknown) {
      this.mapDbUnavailable(error);
    }
  }
}
