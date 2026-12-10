import { useCallback, useState } from 'react'
import { View, Text, Image } from '@tarojs/components'
import { useDidShow } from '@tarojs/taro'
import { Lock, RefreshCw, Sparkles } from '@open-dy/lucide-taro'
import { Button } from '@open-dy/vibecoding-sdk-taro/ui/button'
import { Badge } from '@open-dy/vibecoding-sdk-taro/ui/badge'
import { Progress } from '@open-dy/vibecoding-sdk-taro/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@open-dy/vibecoding-sdk-taro/ui/dialog'
import { CustomNavSpace } from '@/components/custom-nav-space'
import { Network } from '@/network'

interface AdoptionRecord {
  petId: string
  petName: string
  species: 'cat' | 'dog'
  rarity: 'normal' | 'hidden' | 'rare'
  rarityLabel: string
  imageUrl: string
  quote: string
  isNewUnlock: boolean
  triggerType: 'normal' | 'easter_egg' | 'pity'
  adoptedAt: string
}

interface LandingCollectionEntry {
  id: string
  name: string
  species: 'cat' | 'dog'
  rarity: 'normal' | 'hidden' | 'rare'
  rarityLabel: string
  unlocked: boolean
  imageUrl: string
  thumbUrl: string
  accentColor: string
  tagline: string
  gotCount: number
  firstGotAt: string | null
  sampleQuote: string
}

interface LandingPayload {
  currentAdoption: AdoptionRecord | null
  progress: {
    totalPets: number
    unlockedCount: number
    pityThreshold: number
    pityCount: number
    pityReady: boolean
    allCollected: boolean
    totalAdopt: number
  }
  collection: LandingCollectionEntry[]
  upcomingSeries: Array<{ title: string; statusText: string; desc: string }>
  disclaimer: string
}

export default function Index() {
  const [payload, setPayload] = useState<LandingPayload | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({})
  const [activePet, setActivePet] = useState<LandingCollectionEntry | null>(null)

  const markImageFailed = useCallback((url: string) => {
    if (!url) return
    setFailedImages((prev) => ({ ...prev, [url]: true }))
  }, [])

  const loadLanding = useCallback(async () => {
    setLoading(true)
    setErrorMessage('')
    try {
      const res = await Network.request<LandingPayload & { message?: string }>({
        url: '/api/pet/landing',
        method: 'GET',
      })
      const statusCode = (res as { statusCode?: number } | null)?.statusCode
      const data = res?.data as (LandingPayload & { message?: string }) | null
      if (statusCode && statusCode >= 400) {
        setErrorMessage(data?.message || '数据准备中，请稍后重试')
        setLoading(false)
        return
      }
      if (!data || !data.progress || !Array.isArray(data.collection)) {
        setErrorMessage('图鉴加载失败，请点击重试')
        setLoading(false)
        return
      }
      setPayload(data)
      setLoading(false)
    } catch (error) {
      console.error('[landing] load failed', error)
      setErrorMessage('网络开小差了，请点击重试')
      setLoading(false)
    }
  }, [])

  useDidShow(() => {
    void loadLanding()
  })

  const currentAdoption = payload?.currentAdoption ?? null
  const progress = payload?.progress
  const collection = payload?.collection ?? []
  const upcomingSeries = payload?.upcomingSeries ?? []
  const progressPercent = progress && progress.totalPets > 0
    ? Math.round((progress.unlockedCount / progress.totalPets) * 100)
    : 0

  const pityHintText = progress
    ? progress.allCollected
      ? ''
      : progress.pityReady
        ? '已集齐保底次数，下一次领养必得隐藏稀有款'
        : `再领养 ${Math.max(0, progress.pityThreshold - progress.pityCount)} 只，下一次必得隐藏稀有款`
    : ''

  return (
    <View className="flex flex-col min-h-full bg-[#FFF9F2] text-[#6B4A3E]">
      <CustomNavSpace />

      <View className="flex flex-col px-4 pb-8 pt-2">
        <View className="mb-4 flex flex-col">
          <Text className="block text-xl font-bold leading-7 text-[#6B4A3E]">
            萌宠领养签 · 图鉴馆
          </Text>
          <Text className="block mt-1 text-xs leading-5 text-[#6B4A3E]/70">
            每次完成 4 道日常小测试，解锁软萌小猫小狗与治愈签文
          </Text>
        </View>

        {loading && !payload ? (
          <View className="flex flex-col items-center justify-center rounded-2xl bg-[#FFF2E4] px-5 py-12">
            <Text className="block text-sm font-medium text-[#6B4A3E]/80">
              正在整理萌宠图鉴…
            </Text>
          </View>
        ) : null}

        {!loading && errorMessage && !payload ? (
          <View className="flex flex-col items-center justify-center rounded-2xl bg-[#FFF2E4] px-5 py-10">
            <Text className="block text-center text-sm font-medium leading-6 text-[#6B4A3E]">
              {errorMessage}
            </Text>
            <Button
              className="mt-4 h-9 rounded-full bg-[#D98A6C] px-6 text-sm font-semibold text-white"
              onClick={() => void loadLanding()}
            >
              重新加载
            </Button>
          </View>
        ) : null}

        {payload ? (
          <View className="flex flex-col gap-5">
            {currentAdoption ? (
              <View className="flex flex-col items-center rounded-2xl bg-[#FFF2E4] px-5 py-5">
                <View className="mb-2 flex flex-row items-center gap-2">
                  <Badge className="rounded-full bg-[#F9E3B4] px-2.5 py-0.5 text-xs font-semibold text-[#6B4A3E]">
                    {currentAdoption.rarityLabel}
                  </Badge>
                  {currentAdoption.triggerType === 'easter_egg' ? (
                    <Badge className="rounded-full bg-[#F6C9C0] px-2.5 py-0.5 text-xs font-semibold text-[#6B4A3E]">
                      触发隐藏彩蛋
                    </Badge>
                  ) : currentAdoption.triggerType === 'pity' ? (
                    <Badge className="rounded-full bg-[#F6C9C0] px-2.5 py-0.5 text-xs font-semibold text-[#6B4A3E]">
                      保底稀有款
                    </Badge>
                  ) : currentAdoption.isNewUnlock ? (
                    <Badge className="rounded-full bg-[#CDE6D0] px-2.5 py-0.5 text-xs font-semibold text-[#6B4A3E]">
                      新解锁
                    </Badge>
                  ) : null}
                </View>

                <View className="my-2 flex h-36 w-36 items-center justify-center">
                  {currentAdoption.imageUrl && !failedImages[currentAdoption.imageUrl] ? (
                    <Image
                      src={currentAdoption.imageUrl}
                      mode="aspectFit"
                      className="h-36 w-36"
                      onError={() => markImageFailed(currentAdoption.imageUrl)}
                    />
                  ) : (
                    <View className="flex h-28 w-28 items-center justify-center rounded-full bg-[#F6C9C0]/60">
                      <Text className="block text-base font-bold text-[#6B4A3E]">
                        {currentAdoption.petName}
                      </Text>
                    </View>
                  )}
                </View>

                <Text className="block text-lg font-bold leading-7 text-[#6B4A3E]">
                  {`今日领养：${currentAdoption.petName}`}
                </Text>
                <Text className="block mt-2 text-center text-sm leading-6 text-[#6B4A3E]/85">
                  {`“${currentAdoption.quote}”`}
                </Text>
              </View>
            ) : (
              <View className="flex flex-col items-center rounded-2xl bg-[#FFF2E4] px-5 py-8">
                <View className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F9E3B4]">
                  <Sparkles size={22} color="#6B4A3E" strokeWidth={2} />
                </View>
                <Text className="block text-center text-sm font-semibold leading-6 text-[#6B4A3E]">
                  还没有领养记录哦
                </Text>
                <Text className="block mt-1 text-center text-xs leading-5 text-[#6B4A3E]/70">
                  回到首页兴趣卡点选 4 道小问题，开启礼盒就能领养专属萌宠
                </Text>
              </View>
            )}

            {progress ? (
              <View className="flex flex-col rounded-2xl bg-[#FFFFFF] px-4 py-4">
                <View className="mb-2 flex flex-row items-center justify-between">
                  <Text className="block text-sm font-bold text-[#6B4A3E]">
                    图鉴收集进度
                  </Text>
                  <Text className="block text-sm font-bold text-[#D98A6C]">
                    {`${progress.unlockedCount} / ${progress.totalPets}`}
                  </Text>
                </View>
                <Progress
                  value={progressPercent}
                  className="h-2.5 w-full rounded-full bg-[#F5E8DC]"
                />
                {pityHintText ? (
                  <Text className="block mt-2 text-xs leading-5 text-[#6B4A3E]/75">
                    {pityHintText}
                  </Text>
                ) : (
                  <Text className="block mt-2 text-xs leading-5 text-[#5BA877]">
                    太棒啦，11 款软萌小猫小狗已全部收入图鉴！
                  </Text>
                )}
              </View>
            ) : null}

            <View className="flex flex-col">
              <View className="mb-3 flex flex-row items-center justify-between">
                <Text className="block text-base font-bold text-[#6B4A3E]">
                  全套萌宠图鉴（11 款）
                </Text>
                <View
                  className="flex flex-row items-center gap-1 rounded-full bg-[#FFF2E4] px-2.5 py-1"
                  onClick={() => void loadLanding()}
                >
                  <View className="flex h-3.5 w-3.5 items-center justify-center">
                    <RefreshCw size={12} color="#D98A6C" strokeWidth={2} />
                  </View>
                  <Text className="block text-xs font-medium text-[#D98A6C]">
                    刷新
                  </Text>
                </View>
              </View>

              <View className="grid grid-cols-3 gap-3">
                {collection.map((item) => {
                  const imgSrc = item.thumbUrl || item.imageUrl
                  const isHiddenLocked = !item.unlocked && item.rarity !== 'normal'
                  return (
                    <View
                      key={item.id}
                      className={
                        item.unlocked
                          ? 'flex flex-col items-center rounded-xl bg-[#FFFFFF] px-2 py-3'
                          : 'flex flex-col items-center rounded-xl bg-[#F5ECE2]/80 px-2 py-3'
                      }
                      onClick={() => {
                        if (item.unlocked) {
                          setActivePet(item)
                        }
                      }}
                    >
                      <View className="mb-2 flex h-16 w-16 items-center justify-center rounded-xl bg-[#FFF9F2]">
                        {item.unlocked ? (
                          imgSrc && !failedImages[imgSrc] ? (
                            <Image
                              src={imgSrc}
                              mode="aspectFit"
                              className="h-14 w-14"
                              onError={() => markImageFailed(imgSrc)}
                            />
                          ) : (
                            <Text className="block text-xs font-bold text-[#D98A6C]">
                              {item.name}
                            </Text>
                          )
                        ) : (
                          <View className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8DDD1]">
                            <Lock size={16} color="#9E8578" strokeWidth={2} />
                          </View>
                        )}
                      </View>

                      <Text className="block text-center text-xs font-semibold leading-4 text-[#6B4A3E]">
                        {item.unlocked ? item.name : '？？？'}
                      </Text>
                      <Text
                        className={
                          isHiddenLocked
                            ? 'block mt-1 text-center text-xs font-medium text-[#D98A6C]'
                            : 'block mt-1 text-center text-xs text-[#6B4A3E]/55'
                        }
                      >
                        {item.unlocked
                          ? item.rarityLabel
                          : isHiddenLocked
                            ? '隐藏款'
                            : '待领养'}
                      </Text>
                    </View>
                  )
                })}
              </View>
            </View>

            <View className="flex flex-col rounded-2xl bg-[#FFF2E4] px-4 py-3.5">
              <Text className="block text-center text-xs font-medium leading-5 text-[#6B4A3E]/85">
                回到首页兴趣卡继续答题拆盒，解锁尚未收集的小猫小狗与隐藏彩蛋
              </Text>
            </View>

            <View className="flex flex-col">
              <Text className="block mb-2.5 text-base font-bold text-[#6B4A3E]">
                系列互动预告
              </Text>
              <View className="flex flex-col gap-2.5">
                {upcomingSeries.map((entry) => (
                  <View
                    key={entry.title}
                    className="flex flex-row items-center justify-between rounded-xl bg-[#FFFFFF] px-4 py-3"
                  >
                    <View className="flex flex-1 flex-col pr-3">
                      <Text className="block text-sm font-semibold text-[#6B4A3E]">
                        {entry.title}
                      </Text>
                      <Text className="block mt-0.5 text-xs leading-4 text-[#6B4A3E]/65">
                        {entry.desc}
                      </Text>
                    </View>
                    <Badge
                      variant="secondary"
                      className="shrink-0 rounded-full bg-[#F5ECE2] px-2.5 py-0.5 text-xs font-medium text-[#6B4A3E]/70"
                    >
                      {entry.statusText}
                    </Badge>
                  </View>
                ))}
              </View>
            </View>

            <View className="pt-2 pb-4">
              <Text className="block text-center text-xs text-[#6B4A3E]/45">
                {payload.disclaimer}
              </Text>
            </View>
          </View>
        ) : null}
      </View>

      <Dialog
        open={Boolean(activePet)}
        onOpenChange={(open) => {
          if (!open) setActivePet(null)
        }}
      >
        <DialogContent className="rounded-2xl bg-[#FFF9F2] text-[#6B4A3E]">
          {activePet ? (
            <DialogHeader>
              <View className="mb-2 flex flex-col items-center">
                <View className="mb-2 flex h-28 w-28 items-center justify-center rounded-2xl bg-[#FFF2E4]">
                  {activePet.imageUrl && !failedImages[activePet.imageUrl] ? (
                    <Image
                      src={activePet.imageUrl}
                      mode="aspectFit"
                      className="h-24 w-24"
                      onError={() => markImageFailed(activePet.imageUrl)}
                    />
                  ) : (
                    <Text className="block text-base font-bold text-[#D98A6C]">
                      {activePet.name}
                    </Text>
                  )}
                </View>
                <Badge className="mb-1 rounded-full bg-[#F9E3B4] px-2.5 py-0.5 text-xs font-semibold text-[#6B4A3E]">
                  {`${activePet.rarityLabel} · 已领养 ${activePet.gotCount} 次`}
                </Badge>
              </View>
              <DialogTitle className="text-center text-lg font-bold text-[#6B4A3E]">
                {activePet.name}
              </DialogTitle>
              <DialogDescription className="text-center text-xs leading-5 text-[#6B4A3E]/75">
                {activePet.tagline}
              </DialogDescription>
              <View className="mt-3 rounded-xl bg-[#FFF2E4] px-3 py-2.5">
                <Text className="block text-center text-xs leading-5 text-[#6B4A3E]">
                  {`“${activePet.sampleQuote}”`}
                </Text>
              </View>
            </DialogHeader>
          ) : null}
        </DialogContent>
      </Dialog>
    </View>
  )
}
