import type {
  PetCatalogItem,
  PetRarity,
  PetSpecies,
  QuizQuestion,
} from '../card-data/card-data.types';

export const PITY_THRESHOLD = 4;

/**
 * 资源 URL 占位表。待全部素材压缩并交平台上传后，将返回的永久 https 地址填入此处。
 */
export const PET_ASSET_URLS = {
  giftBox: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/104c53efc40c.webp',
  giftBoxAltFace: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/104c53efc40c.webp',
  sparkle: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/b67d064aa868.webp',
  pets: {
    'cat-peach': {
      imageUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/d1f209a44448.webp',
      thumbUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/d30e1210ca88.webp',
    },
    'cat-cream': {
      imageUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/eaf8d96f246d.webp',
      thumbUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/3ef2acdd1414.webp',
    },
    'cat-cookie': {
      imageUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/947ee594d17b.webp',
      thumbUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/dca5eb1fb4f8.webp',
    },
    'cat-mochi': {
      imageUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/74ab88eb36d4.webp',
      thumbUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/9bb8ec8fb2a1.webp',
    },
    'cat-cloud': {
      imageUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/1198f5c2991b.webp',
      thumbUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/e2024b569702.webp',
    },
    'dog-sunny': {
      imageUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/bc396fdbe241.webp',
      thumbUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/0b00ce7f67b3.webp',
    },
    'dog-latte': {
      imageUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/454d4d97aa73.webp',
      thumbUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/e0fbcb2fa6d9.webp',
    },
    'dog-berry': {
      imageUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/b6cbe70d3609.webp',
      thumbUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/c5520f7ad62e.webp',
    },
    'dog-pudding': {
      imageUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/3f74846cf7ef.webp',
      thumbUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/9bf8cb185a89.webp',
    },
    'cat-star': {
      imageUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/59daa06d1313.webp',
      thumbUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/d97639868dce.webp',
    },
    'dog-rainbow': {
      imageUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/16cc34a5c2b8.webp',
      thumbUrl: 'https://lf-aihub.douyinpic.com/obj/developer/card_7717209345557007119_ext/2dbe8b907767.webp',
    },
  } as Record<string, { imageUrl: string; thumbUrl: string }>,
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1_weather',
    title: '今天窗外是什么天气？',
    options: [
      { id: 'sunny', label: '暖洋洋晴天' },
      { id: 'cloudy', label: '软绵绵多云' },
      { id: 'rainy', label: '淅沥沥雨天' },
    ],
  },
  {
    id: 'q2_mood',
    title: '你现在的状态更像？',
    options: [
      { id: 'energetic', label: '元气满满' },
      { id: 'sleepy', label: '有点犯困' },
      { id: 'daydream', label: '想发会儿呆' },
    ],
  },
  {
    id: 'q3_snack',
    title: '此刻最想吃的小零食？',
    options: [
      { id: 'cake', label: '奶油小蛋糕' },
      { id: 'cookie', label: '黄油脆饼干' },
      { id: 'daifuku', label: '草莓大福' },
    ],
  },
  {
    id: 'q4_drink',
    title: '搭配的饮品选哪杯？',
    options: [
      { id: 'americano', label: '冰美式咖啡' },
      { id: 'milktea', label: '热乎乎奶茶' },
      { id: 'juice', label: '鲜榨果茶' },
    ],
  },
];

export interface PetDefinition {
  id: string;
  name: string;
  species: PetSpecies;
  rarity: PetRarity;
  rarityLabel: string;
  tagline: string;
  accentColor: string;
  quotes: string[];
  affinityTags: string[];
}

export const PET_DEFINITIONS: PetDefinition[] = [
  {
    id: 'cat-peach',
    name: '蜜桃喵',
    species: 'cat',
    rarity: 'normal',
    rarityLabel: '常规款',
    tagline: '耳尖带点蜜桃粉，最喜欢晒着窗边暖阳打盹',
    accentColor: '#F3B3A6',
    affinityTags: ['sunny', 'daifuku', 'juice'],
    quotes: [
      '今天也慢慢来，甜味正在来的路上。',
      '把烦恼折成小纸船，顺着晚风漂走吧。',
      '累了就靠着我打个盹，不急着赶路。',
    ],
  },
  {
    id: 'cat-cream',
    name: '奶油喵',
    species: 'cat',
    rarity: 'normal',
    rarityLabel: '常规款',
    tagline: '抱着弯弯月亮抱枕的奶白暹罗，陪你慢慢放空',
    accentColor: '#F5D69B',
    affinityTags: ['cloudy', 'cake', 'milktea'],
    quotes: [
      '给自己留一块发呆的时间，心情会变松软。',
      '小铃铛响一下，是在提醒你记得多喝水。',
      '哪怕只是一口甜食，也能点亮半个下午。',
    ],
  },
  {
    id: 'cat-cookie',
    name: '饼干喵',
    species: 'cat',
    rarity: 'normal',
    rarityLabel: '常规款',
    tagline: '怀里抱着一条金黄小鱼的三花小吃货，元气又暖心',
    accentColor: '#DDA87A',
    affinityTags: ['energetic', 'cookie', 'americano'],
    quotes: [
      '咔嚓咬一口脆饼干，把小事一件件清掉吧。',
      '今天也很认真生活，值得加一块小饼干。',
      '别小看今天的自己，每一步都在悄悄发光。',
    ],
  },
  {
    id: 'cat-mochi',
    name: '麻薯喵',
    species: 'cat',
    rarity: 'normal',
    rarityLabel: '常规款',
    tagline: '裹着淡紫小毯子抱紧软枕的糯米团子，一抱就解压',
    accentColor: '#F6C2BA',
    affinityTags: ['sleepy', 'daifuku', 'milktea'],
    quotes: [
      '允许自己今天慢半拍，软绵绵也没关系。',
      '伸个大懒腰吧，紧绷的肩膀需要放个假。',
      '把被窝暖热，今晚一定会睡个香香的好觉。',
    ],
  },
  {
    id: 'cat-cloud',
    name: '云朵喵',
    species: 'cat',
    rarity: 'normal',
    rarityLabel: '常规款',
    tagline: '系着天蓝蝴蝶结的蓬松蓝灰小猫，默默为你加油',
    accentColor: '#B8D4E3',
    affinityTags: ['cloudy', 'daydream', 'americano'],
    quotes: [
      '云会慢慢飘散，心里的小纠结也会的。',
      '抬头看看窗外的天色，深呼吸三秒钟。',
      '不用讨好所有人，做自己最舒服的样子。',
    ],
  },
  {
    id: 'dog-sunny',
    name: '暖阳汪',
    species: 'dog',
    rarity: 'normal',
    rarityLabel: '常规款',
    tagline: '戴着酷酷墨镜比耶的暖阳柴犬，元气直接拉满',
    accentColor: '#F5C469',
    affinityTags: ['sunny', 'energetic', 'juice'],
    quotes: [
      '汪！今天也要带着好胃口去迎接新故事。',
      '阳光已经铺好了路，放心迈出第一步吧。',
      '不管多忙，别忘了对镜子里的自己笑一下。',
    ],
  },
  {
    id: 'dog-latte',
    name: '拿铁汪',
    species: 'dog',
    rarity: 'normal',
    rarityLabel: '常规款',
    tagline: '头顶稳稳顶着一杯冰咖的柯基小可爱，温柔又提神',
    accentColor: '#C89B7B',
    affinityTags: ['cloudy', 'cookie', 'americano'],
    quotes: [
      '像一杯刚做好的热拿铁，温柔又刚好提神。',
      '不用急着一次做完，先完成最顺手的那件。',
      '在自己的节奏里前进，就已经很棒了。',
    ],
  },
  {
    id: 'dog-berry',
    name: '莓莓汪',
    species: 'dog',
    rarity: 'normal',
    rarityLabel: '常规款',
    tagline: '顶着草莓奶油小蛋糕的微笑萨摩耶，甜度满分',
    accentColor: '#F29EB0',
    affinityTags: ['rainy', 'daifuku', 'juice'],
    quotes: [
      '微小又确定的小确幸，正躲在今天的细节里。',
      '心里藏着甜味的人，走到哪都自带柔光。',
      '今天很适合夸自己一句：已经做得很好啦。',
    ],
  },
  {
    id: 'dog-pudding',
    name: '布丁汪',
    species: 'dog',
    rarity: 'normal',
    rarityLabel: '常规款',
    tagline: '戴着鹅黄渔夫帽背小挎包的泰迪小狗，陪你慢慢散步',
    accentColor: '#EFC26B',
    affinityTags: ['sleepy', 'cake', 'milktea'],
    quotes: [
      'Q弹的一天，碰到小磕绊也能轻轻弹开。',
      '累的时候就吃点甜的，情绪需要被温柔照顾。',
      '别想太多啦，下班后去吹吹喜欢的晚风吧。',
    ],
  },
  {
    id: 'cat-star',
    name: '星星喵',
    species: 'cat',
    rarity: 'hidden',
    rarityLabel: '隐藏款',
    tagline: '戴着星光紫猫耳耳机的小猫，只在雨天发呆时悄悄出现',
    accentColor: '#C3B1E1',
    affinityTags: [],
    quotes: [
      '雨声是最好的白噪音，你被温柔接住了。',
      '发呆不是虚度，是心灵在悄悄整理碎片。',
      '你在安静角落发光的样子，星星一直看得见。',
    ],
  },
  {
    id: 'dog-rainbow',
    name: '彩虹汪',
    species: 'dog',
    rarity: 'rare',
    rarityLabel: '稀有隐藏款',
    tagline: '头顶小彩虹的奶白小狗，把七彩好心情分你一半',
    accentColor: '#F4A29E',
    affinityTags: [],
    quotes: [
      '满格能量收到！今天是专属你的高光时刻。',
      '你积攒的每一次耐心，都换成了头顶的小彩虹。',
      '勇敢去试吧，温暖和惊喜正在前方集合。',
    ],
  },
];

export const PET_BY_ID = new Map<string, PetDefinition>(
  PET_DEFINITIONS.map((item) => [item.id, item]),
);

export function toCatalogItem(def: PetDefinition): PetCatalogItem {
  const urls = PET_ASSET_URLS.pets[def.id] || { imageUrl: '', thumbUrl: '' };
  return {
    id: def.id,
    name: def.name,
    species: def.species,
    rarity: def.rarity,
    rarityLabel: def.rarityLabel,
    tagline: def.tagline,
    imageUrl: urls.imageUrl,
    thumbUrl: urls.thumbUrl,
    accentColor: def.accentColor,
  };
}

export function validateAnswers(raw: unknown): Record<string, string> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const input = raw as Record<string, unknown>;
  const cleaned: Record<string, string> = {};
  for (const question of QUIZ_QUESTIONS) {
    const val = input[question.id];
    if (typeof val !== 'string') {
      return null;
    }
    const valid = question.options.some((opt) => opt.id === val);
    if (!valid) {
      return null;
    }
    cleaned[question.id] = val;
  }
  return cleaned;
}

export interface AdoptionDecision {
  pet: PetDefinition;
  quote: string;
  triggerType: 'normal' | 'easter_egg' | 'pity';
  nextPityCount: number;
}

export function pickAdoptedPet(
  answers: Record<string, string>,
  unlockedPetIds: string[],
  currentPityCount: number,
): AdoptionDecision {
  const unlockedSet = new Set(unlockedPetIds);
  const answerValues = new Set(Object.values(answers));

  // 1. 保底优先：累计非隐藏领养达到 4 次，且仍有未解锁的隐藏/稀有款
  const lockedRareOrder = ['dog-rainbow', 'cat-star'].filter((id) => !unlockedSet.has(id));
  if (currentPityCount >= PITY_THRESHOLD && lockedRareOrder.length > 0) {
    const pityPet = PET_BY_ID.get(lockedRareOrder[0])!;
    const quote = pityPet.quotes[Math.floor(Math.random() * pityPet.quotes.length)];
    return {
      pet: pityPet,
      quote,
      triggerType: 'pity',
      nextPityCount: 0,
    };
  }

  // 2. 特定组合彩蛋判定
  const isStarCatEgg =
    answers.q1_weather === 'rainy' &&
    answers.q2_mood === 'daydream' &&
    answers.q4_drink === 'milktea';

  const isRainbowDogEgg =
    answers.q1_weather === 'sunny' &&
    answers.q2_mood === 'energetic' &&
    answers.q3_snack === 'daifuku';

  let eggPetId: string | null = null;
  if (isStarCatEgg) eggPetId = 'cat-star';
  if (isRainbowDogEgg) eggPetId = 'dog-rainbow';

  if (eggPetId && !unlockedSet.has(eggPetId)) {
    const eggPet = PET_BY_ID.get(eggPetId)!;
    const quote = eggPet.quotes[Math.floor(Math.random() * eggPet.quotes.length)];
    return {
      pet: eggPet,
      quote,
      triggerType: 'easter_egg',
      nextPityCount: 0,
    };
  }

  // 3. 普通款加权随机（优先尚未解锁的常规萌宠 + 答案贴合度加权）
  const normalPets = PET_DEFINITIONS.filter((pet) => pet.rarity === 'normal');
  const weights = normalPets.map((pet) => {
    const matchCount = pet.affinityTags.filter((tag) => answerValues.has(tag)).length;
    const uncollectedBoost = unlockedSet.has(pet.id) ? 1 : 3;
    return (1 + matchCount * 2) * uncollectedBoost;
  });

  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  let cursor = Math.random() * totalWeight;
  let chosen = normalPets[0];
  for (let i = 0; i < normalPets.length; i += 1) {
    cursor -= weights[i];
    if (cursor <= 0) {
      chosen = normalPets[i];
      break;
    }
  }

  const quote = chosen.quotes[Math.floor(Math.random() * chosen.quotes.length)];
  const stillHasLockedHidden = lockedRareOrder.length > 0;
  const nextPityCount = stillHasLockedHidden
    ? Math.min(PITY_THRESHOLD, currentPityCount + 1)
    : 0;

  return {
    pet: chosen,
    quote,
    triggerType: 'normal',
    nextPityCount,
  };
}
