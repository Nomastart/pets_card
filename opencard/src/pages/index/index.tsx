import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Image } from '@tarojs/components';
import { useLoad, useCardTaro } from '@tarojs/taro';
import {
  extractOpenCardLoadData,
  fetchCardDataWithStatus,
  resolveCardDataWithStatus,
  submitPetAdoption,
  type CardData,
  type OpenCardLoadData,
} from '@/services/card-data';
import './index.css';

type CardPhase = 'loading' | 'error' | 'intro' | 'quiz' | 'gift' | 'result';

export default function IndexPage() {
  const taroRef = useRef<openCardTaro>();
  const mountedRef = useRef(true);
  const bootstrappedRef = useRef(false);
  const loadDataRef = useRef<OpenCardLoadData>();
  const quizAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openingLockRef = useRef(false);

  const [cardData, setCardData] = useState<CardData | null>(null);
  const [phase, setPhase] = useState<CardPhase>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [giftOpening, setGiftOpening] = useState<boolean>(false);
  const [giftError, setGiftError] = useState<string>('');
  const [failedImageUrl, setFailedImageUrl] = useState<string>('');

  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (quizAdvanceTimerRef.current) {
        clearTimeout(quizAdvanceTimerRef.current);
      }
    };
  }, []);

  const loadInitialCard = useCallback(async (forceNetwork = false) => {
    const taro = taroRef.current;
    if (!taro) return;

    setPhase('loading');
    setErrorMessage('');

    const result = forceNetwork
      ? await fetchCardDataWithStatus(taro)
      : await resolveCardDataWithStatus(taro, loadDataRef.current);

    if (!mountedRef.current) return;

    if (!result.cardData) {
      setErrorMessage(result.errorMessage || '加载失败，请点击重试');
      setPhase('error');
      return;
    }

    setCardData(result.cardData);
    setPhase('intro');
  }, []);

  const tryBootstrapCardData = useCallback(() => {
    if (bootstrappedRef.current || !taroRef.current) {
      return;
    }
    bootstrappedRef.current = true;
    void loadInitialCard(false);
  }, [loadInitialCard]);

  useLoad((...args: unknown[]) => {
    const query = args[0] as Record<string, unknown> | undefined;
    const data = args[1] as OpenCardLoadData | undefined;
    loadDataRef.current = extractOpenCardLoadData(query, data);
    tryBootstrapCardData();
  });

  useCardTaro((taro) => {
    taroRef.current = taro;
    tryBootstrapCardData();
  });

  const handleStartQuiz = useCallback(() => {
    if (!cardData) return;
    setAnswers({});
    setSelectedOptionId('');
    setQuizIndex(0);
    setGiftError('');
    setGiftOpening(false);
    setFailedImageUrl('');
    setPhase('quiz');
  }, [cardData]);

  const handleSelectOption = useCallback(
    (questionId: string, optionId: string) => {
      if (!cardData || selectedOptionId) return;
      const questions = cardData.views.quiz.questions;
      const nextAnswers = { ...answers, [questionId]: optionId };
      setSelectedOptionId(optionId);
      setAnswers(nextAnswers);

      if (quizAdvanceTimerRef.current) {
        clearTimeout(quizAdvanceTimerRef.current);
      }

      quizAdvanceTimerRef.current = setTimeout(() => {
        if (!mountedRef.current) return;
        setSelectedOptionId('');
        if (quizIndex + 1 < questions.length) {
          setQuizIndex(quizIndex + 1);
        } else {
          setGiftError('');
          setPhase('gift');
        }
      }, 320);
    },
    [answers, cardData, quizIndex, selectedOptionId],
  );

  const handleOpenGift = useCallback(async () => {
    const taro = taroRef.current;
    if (!taro || openingLockRef.current) return;
    openingLockRef.current = true;
    setGiftOpening(true);
    setGiftError('');

    const [adoptRes] = await Promise.all([
      submitPetAdoption(taro, answers),
      new Promise<void>((resolve) => setTimeout(resolve, 650)),
    ]);

    if (!mountedRef.current) return;

    if (!adoptRes.success) {
      openingLockRef.current = false;
      setGiftOpening(false);
      setGiftError(adoptRes.errorMessage || '开启礼盒失败，请再点一次');
      return;
    }

    const refreshed = await fetchCardDataWithStatus(taro);
    if (!mountedRef.current) return;

    openingLockRef.current = false;
    setGiftOpening(false);

    if (!refreshed.cardData) {
      setGiftError(refreshed.errorMessage || '结果读取失败，请再点一次');
      return;
    }

    setFailedImageUrl('');
    setCardData(refreshed.cardData);
    setPhase('result');
  }, [answers]);

  const questions = cardData?.views.quiz.questions ?? [];
  const currentQuestion = questions[quizIndex];
  const introView = cardData?.views.intro;
  const giftView = cardData?.views.gift;
  const resultView = cardData?.views.result;
  const lastAdoption = cardData?.userState?.lastAdoption;
  const unlockedCount = cardData?.userState?.unlockedPetIds.length ?? 0;
  const totalPets = cardData?.views.catalog.totalPets ?? 11;
  const pityCount = cardData?.userState?.pityCount ?? 0;
  const pityThreshold = cardData?.views.catalog.pityThreshold ?? 4;

  const introGiftUrl = introView?.giftImageUrl || '';
  const giftBoxUrl =
    giftOpening && giftView?.sparkleImageUrl
      ? giftView.sparkleImageUrl
      : giftView?.boxImageUrl || '';
  const resultPetUrl = lastAdoption?.imageUrl || '';

  const showHeader = phase === 'quiz' && Boolean(currentQuestion);
  const showFooter = phase === 'intro' || phase === 'result';

  const resultTagText =
    lastAdoption?.triggerType === 'easter_egg'
      ? resultView?.easterEggBadge || '触发隐藏彩蛋'
      : lastAdoption?.triggerType === 'pity'
        ? resultView?.pityBadge || '保底稀有款'
        : lastAdoption?.isNewUnlock
          ? resultView?.newUnlockText || '新解锁图鉴'
          : resultView?.collectedText || '图鉴已收录';

  const progressSummaryText = cardData?.userState?.pityReady
    ? `图鉴 ${unlockedCount}/${totalPets} · 下次必出隐藏款`
    : `图鉴 ${unlockedCount}/${totalPets} · 再领 ${Math.max(0, pityThreshold - pityCount)} 只保底稀有款`;

  return (
    <View className="widget-root">
      {showHeader ? (
        <View className="widget-header">
          <View className="pet-quiz-header-row">
            <Text className="pet-quiz-progress-label">
              {`第 ${quizIndex + 1} 题 / ${questions.length}`}
            </Text>
            <View className="pet-quiz-dots">
              {questions.map((q, idx) => (
                <View
                  key={q.id}
                  className={`pet-quiz-dot${idx <= quizIndex ? ' is-active' : ''}`}
                />
              ))}
            </View>
          </View>
        </View>
      ) : null}

      <View className="widget-body" __lynx_timing_flag="__lynx_timing_actual_fmp">
        {phase === 'loading' ? (
          <View className="widget-adaptive">
            <Text className="widget-state-message">正在准备萌宠礼盒…</Text>
          </View>
        ) : null}

        {phase === 'error' ? (
          <View className="widget-adaptive">
            <View className="pet-error-box">
              <Text className="widget-state-message">
                {errorMessage || '卡片加载失败，请重试'}
              </Text>
              <View
                className="pet-retry-btn"
                ariaLabel="重新加载卡片"
                onClick={() => void loadInitialCard(true)}
              >
                <Text className="pet-retry-btn-text">重试</Text>
              </View>
            </View>
          </View>
        ) : null}

        {phase === 'intro' && introView ? (
          <View className="pet-intro-stage">
            <View className="pet-intro-pill">
              <Text className="pet-intro-pill-text">{introView.badgeText}</Text>
            </View>
            <View className="pet-visual-slot">
              {introGiftUrl && failedImageUrl !== introGiftUrl ? (
                <Image
                  className="pet-hero-image"
                  src={introGiftUrl}
                  mode="aspectFit"
                  onError={() => setFailedImageUrl(introGiftUrl)}
                />
              ) : (
                <View className="pet-fallback-medallion">
                  <Text className="pet-fallback-medallion-text">萌宠礼盒</Text>
                </View>
              )}
            </View>
            <Text className="pet-intro-prompt">{introView.promptText}</Text>
          </View>
        ) : null}

        {phase === 'quiz' && currentQuestion ? (
          <View className="pet-quiz-stage">
            <Text className="pet-question-title">{currentQuestion.title}</Text>
            <View className="pet-option-list">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                return (
                  <View
                    key={opt.id}
                    className={`pet-option-btn${isSelected ? ' is-selected' : ''}`}
                    onClick={() => handleSelectOption(currentQuestion.id, opt.id)}
                  >
                    <Text className="pet-option-label">{opt.label}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        {phase === 'gift' && giftView ? (
          <View
            className="pet-gift-stage"
            ariaLabel="点击开启礼盒"
            onClick={() => void handleOpenGift()}
          >
            <Text className="pet-gift-title">{giftView.title}</Text>
            <View className="pet-gift-touch-area">
              <View className={`pet-gift-box-anim${giftOpening ? ' is-opening' : ''}`}>
                {giftBoxUrl && failedImageUrl !== giftBoxUrl ? (
                  <Image
                    className="pet-hero-image"
                    src={giftBoxUrl}
                    mode="aspectFit"
                    onError={() => setFailedImageUrl(giftBoxUrl)}
                  />
                ) : (
                  <View className="pet-fallback-medallion">
                    <Text className="pet-fallback-medallion-text">点我开盒</Text>
                  </View>
                )}
              </View>
            </View>
            <Text className="pet-gift-hint">
              {giftOpening ? '正在拆开礼盒…' : giftView.tapHint}
            </Text>
            {giftError ? <Text className="pet-gift-error">{giftError}</Text> : null}
          </View>
        ) : null}

        {phase === 'result' && lastAdoption ? (
          <View className="pet-result-stage">
            <View className="pet-result-visual">
              {resultPetUrl && failedImageUrl !== resultPetUrl ? (
                <Image
                  className="pet-hero-image"
                  src={resultPetUrl}
                  mode="aspectFit"
                  onError={() => setFailedImageUrl(resultPetUrl)}
                />
              ) : (
                <View className="pet-fallback-medallion">
                  <Text className="pet-fallback-medallion-text">{lastAdoption.petName}</Text>
                </View>
              )}
            </View>
            <View className="pet-result-name-row">
              <Text className="pet-result-name">{lastAdoption.petName}</Text>
              <View
                className={`pet-rarity-tag${lastAdoption.rarity !== 'normal' ? ' is-rare' : ''}`}
              >
                <Text className="pet-rarity-tag-text">{lastAdoption.rarityLabel}</Text>
              </View>
              <View className="pet-unlock-tag">
                <Text className="pet-unlock-tag-text">{resultTagText}</Text>
              </View>
            </View>
            <Text className="pet-result-quote">{lastAdoption.quote}</Text>
            <Text className="pet-result-progress-line">{progressSummaryText}</Text>
          </View>
        ) : null}
      </View>

      {showFooter ? (
        <View className="widget-footer">
          <View
            className="widget-primary-cta"
            onClick={handleStartQuiz}
          >
            <Text className="widget-primary-cta-text">
              {phase === 'intro'
                ? introView?.ctaText || '开始领养'
                : resultView?.retryText || '再领一只'}
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}
