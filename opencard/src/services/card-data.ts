import { Network } from '@/network'
import type { CardData, DyCardApiResponse } from '../../card-data/types'

/** 平台 Card onLoad(query, data) 第二参；字段名与基础库一致 */
export type OpenCardLoadData = {
  stateData?: unknown
  userInitialData?: unknown
}

export type FetchCardDataResult = {
  cardData: CardData | null
  errorMessage: string | null
}

function parseCardDataPayload(raw: unknown): CardData | null {
  if (raw == null) {
    return null
  }

  let parsed: unknown = raw
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw)
    } catch {
      console.error('[card-data] failed to parse CardData JSON string')
      return null
    }
  }

  if (typeof parsed !== 'object' || parsed === null) {
    return null
  }

  const record = parsed as Record<string, unknown>
  if (typeof record.contractVersion === 'string' && record.views && typeof record.views === 'object') {
    return parsed as CardData
  }

  return null
}

/**
 * 从 Card onLoad(query, data) 提取 loadData。
 */
export function extractOpenCardLoadData(
  query?: Record<string, unknown>,
  data?: OpenCardLoadData,
): OpenCardLoadData | undefined {
  if (data?.stateData !== undefined || data?.userInitialData !== undefined) {
    return data
  }

  if (query?.stateData !== undefined || query?.userInitialData !== undefined) {
    return {
      stateData: query.stateData,
      userInitialData: query.userInitialData,
    }
  }

  return undefined
}

/**
 * 按平台优先级解析 CardData：stateData → userInitialData（均来自 onLoad data）。
 */
export function resolveCardDataFromLoadData(loadData?: OpenCardLoadData): CardData | null {
  if (!loadData) {
    return null
  }

  const fromState = parseCardDataPayload(loadData.stateData)
  if (fromState) {
    return fromState
  }

  return parseCardDataPayload(loadData.userInitialData)
}

/**
 * 平台 Feed / OpenCard 网络读接口封装。
 */
export async function fetchCardDataWithStatus(taro: openCardTaro): Promise<FetchCardDataResult> {
  try {
    const res = await Network.request<DyCardApiResponse & { message?: string }>(taro, {
      url: '/api/dy_card/data',
      method: 'GET',
    })

    const statusCode = (res as { statusCode?: number } | null)?.statusCode
    const body = res?.data as (DyCardApiResponse & { message?: string; code?: string }) | null
    if (statusCode && statusCode >= 400) {
      return {
        cardData: null,
        errorMessage: body?.message || '数据准备中，请稍后重试',
      }
    }

    if (!body?.success || typeof body.data !== 'string') {
      return {
        cardData: null,
        errorMessage: body?.message || '卡片数据暂不可用，请点击重试',
      }
    }

    const parsed = parseCardDataPayload(body.data)
    if (!parsed) {
      return {
        cardData: null,
        errorMessage: '卡片数据解析失败，请点击重试',
      }
    }

    return {
      cardData: parsed,
      errorMessage: null,
    }
  } catch (error) {
    console.error('[fetchCardData] request failed', error)
    return {
      cardData: null,
      errorMessage: '网络开小差了，请点击重试',
    }
  }
}

export async function fetchCardData(taro: openCardTaro): Promise<CardData | null> {
  const result = await fetchCardDataWithStatus(taro)
  return result.cardData
}

/**
 * Card 渲染数据统一入口：stateData → userInitialData → network（/api/dy_card/data）。
 */
export async function resolveCardDataWithStatus(
  taro: openCardTaro,
  loadData?: OpenCardLoadData,
): Promise<FetchCardDataResult> {
  const fromLoad = resolveCardDataFromLoadData(loadData)
  if (fromLoad) {
    return { cardData: fromLoad, errorMessage: null }
  }

  return fetchCardDataWithStatus(taro)
}

export async function resolveCardData(
  taro: openCardTaro,
  loadData?: OpenCardLoadData,
): Promise<CardData | null> {
  const result = await resolveCardDataWithStatus(taro, loadData)
  return result.cardData
}

/**
 * 提交 4 道预设题选项，仅写入数据库并返回成功标记（写读分离，不返回 UI 字段）。
 */
export async function submitPetAdoption(
  taro: openCardTaro,
  answers: Record<string, string>,
): Promise<{ success: boolean; errorMessage?: string }> {
  try {
    const res = await Network.request<{ success?: boolean; message?: string }>(taro, {
      url: '/api/pet/adopt',
      method: 'POST',
      data: { answers },
    })
    const statusCode = (res as { statusCode?: number } | null)?.statusCode
    const body = res?.data as { success?: boolean; message?: string } | null
    if (statusCode && statusCode >= 400) {
      return {
        success: false,
        errorMessage: body?.message || '礼盒开启失败，请再点一次试试',
      }
    }
    if (!body?.success) {
      return {
        success: false,
        errorMessage: body?.message || '礼盒开启失败，请重试',
      }
    }
    return { success: true }
  } catch (error) {
    console.error('[submitPetAdoption] request failed', error)
    return {
      success: false,
      errorMessage: '网络开小差了，请再点一次试试',
    }
  }
}

export type * from '../../card-data/types'
