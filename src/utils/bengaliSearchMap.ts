export interface BengaliKeywordRule {
  patterns: string[];
  bnLabel: string;
  enTerm: string;
  foleyPrompt?: string;
  foleyDurationSec?: number;
}

export interface BengaliSearchMapping {
  hasMapping: boolean;
  isSoundIntent: boolean;
  rawQuery: string;
  englishQuery: string;
  matchedTerms: Array<{ bn: string; en: string }>;
  foleyPrompt: string | null;
  foleyLabelBn: string;
  foleyLabelEn: string;
  foleyDurationSec: number;
}

const BENGALI_SFX_RULES: BengaliKeywordRule[] = [
  {
    patterns: ['বজ্রপাত', 'বজ্র', 'মেঘের গর্জন', 'মেঘ'],
    bnLabel: 'বজ্রপাত / মেঘ',
    enTerm: 'thunder storm boom sound effect',
    foleyPrompt: 'বৃষ্টি ও গভীর মেঘের গর্জন বজ্রপাত ফোলি সাউন্ড',
    foleyDurationSec: 2.8,
  },
  {
    patterns: ['বৃষ্টি', 'বৃষ্টির'],
    bnLabel: 'বৃষ্টি',
    enTerm: 'rain falling ambience sound effect',
    foleyPrompt: 'ঝিরিঝিরি বৃষ্টি ও মেঘের ন্যাচারাল সাউন্ড',
    foleyDurationSec: 2.8,
  },
  {
    patterns: ['ক্যামেরা', 'শাটার', 'ফটো ক্লিক'],
    bnLabel: 'ক্যামেরা শাটার',
    enTerm: 'camera shutter click sound effect',
    foleyPrompt: 'বাস্তব DSLR ক্যামেরা শাটার ক্লিক ফোলি সাউন্ড',
    foleyDurationSec: 0.7,
  },
  {
    patterns: ['টাইপরাইটার', 'কিবোর্ড', 'টাইপিং'],
    bnLabel: 'টাইপরাইটার / কিবোর্ড',
    enTerm: 'typewriter keyboard click sound effect',
    foleyPrompt: 'দ্রুত টাইপরাইটার ও মেকানিক্যাল কিবোর্ড ক্লিক ফোলি সাউন্ড',
    foleyDurationSec: 1.5,
  },
  {
    patterns: ['ক্লিক', 'বাটন', 'ট্যাপ'],
    bnLabel: 'ক্লিক / বাটন',
    enTerm: 'mouse click button pop sound effect',
    foleyPrompt: 'ক্লিন বাটন ক্লিক ও ক্যামেরা শাটার ফোলি সাউন্ড',
    foleyDurationSec: 0.7,
  },
  {
    patterns: ['কাচ', 'কাঁচ', 'গ্লাস', 'ক্রিস্টাল'],
    bnLabel: 'কাচ / ক্রিস্টাল',
    enTerm: 'glass shatter crystal break sound effect',
    foleyPrompt: 'বাস্তব ক্রিস্টাল কাচ ভেঙে ছড়িয়ে পড়ার ঝনঝন ফোলি সাউন্ড',
    foleyDurationSec: 1.6,
  },
  {
    patterns: ['বাবল', 'পপ', 'ফোঁটা'],
    bnLabel: 'বাবল পপ',
    enTerm: 'bubble pop water drop sound effect',
    foleyPrompt: 'জলের ফোঁটা ও বাবল পপ ট্রানজিশন সাউন্ড',
    foleyDurationSec: 0.75,
  },
  {
    patterns: ['হুশ', 'সোয়াইপ', 'সুইশ'],
    bnLabel: 'হুশ / সুইশ',
    enTerm: 'cinematic whoosh transition sound effect',
    foleyPrompt: 'মুভি ট্রেলার সিনেম্যাটিক হুশ এবং সাব বেস হিট',
    foleyDurationSec: 1.6,
  },
  {
    patterns: ['ধাক্কা', 'বিস্ফোরণ', 'হিট', 'থাম্প'],
    bnLabel: 'হিট / বিস্ফোরণ',
    enTerm: 'cinematic boom bass impact hit sound effect',
    foleyPrompt: 'গভীর সাব বেস থাম্প হিট ও সিনেম্যাটিক ইম্প্যাক্ট',
    foleyDurationSec: 1.8,
  },
  {
    patterns: ['তলোয়ার', 'তরবারি', 'চাকু', 'ব্লেড'],
    bnLabel: 'তলোয়ার / ব্লেড',
    enTerm: 'sword slash metal blade swish sound effect',
    foleyPrompt: 'ধারালো তলোয়ার ও মেটালিক সুইশ রিংগিং ফোলি ইফেক্ট',
    foleyDurationSec: 1.2,
  },
  {
    patterns: ['ঘণ্টা', 'বেল', 'কয়েন', 'নোটিফিকেশন', 'ডিং'],
    bnLabel: 'ঘণ্টা / ডিং',
    enTerm: 'bell notification coin ding chime sound effect',
    foleyPrompt: 'মিষ্টি টু-নোট নোটিফিকেশন ডিং ও কয়েন বেল সাউন্ড',
    foleyDurationSec: 1.1,
  },
  {
    patterns: ['হার্টবিট', 'হৃদস্পন্দন', 'বুক ধড়ফড়'],
    bnLabel: 'হার্টবিট',
    enTerm: 'heartbeat pulse suspense sound effect',
    foleyPrompt: 'গভীর অরিজিনাল হার্টবিট লাব-ডাব পালস সাউন্ড',
    foleyDurationSec: 2.2,
  },
  {
    patterns: ['স্ন্যাপ', 'তুড়ি', 'হুইপ'],
    bnLabel: 'স্ন্যাপ / তুড়ি',
    enTerm: 'finger snap whip crack transition sound effect',
    foleyPrompt: 'তীক্ষ্ণ ফিঙ্গার স্ন্যাপ ও এয়ার হুইপ সাউন্ড',
    foleyDurationSec: 0.75,
  },
  {
    patterns: ['রাইজার', 'লেজার', 'গ্লিচ', 'সাই-ফাই'],
    bnLabel: 'রাইজার / গ্লিচ',
    enTerm: 'sci fi riser laser glitch sound effect',
    foleyPrompt: 'নিয়ন সিন্থ রাইজার ও ডিজিটাল লেজার গ্লিচ সাউন্ড',
    foleyDurationSec: 2.0,
  },
  {
    patterns: ['ভিনাইল', 'লো-ফাই', 'আগুন'],
    bnLabel: 'ভিনাইল / আগুন',
    enTerm: 'fire crackle vinyl static ambience sound effect',
    foleyPrompt: 'অ্যানালগ ভিনাইল ক্র্যাকল ও সফট অ্যাম্বিয়েন্স',
    foleyDurationSec: 2.8,
  },
  {
    patterns: ['হাসি', 'হাসির', 'মজার', 'ফানি'],
    bnLabel: 'হাসি / ফানি',
    enTerm: 'funny laugh crowd meme sound effect',
  },
  {
    patterns: ['হাততালি', 'তালি', 'ক্ল্যাপ'],
    bnLabel: 'হাততালি',
    enTerm: 'applause clapping crowd sound effect',
  },
  {
    patterns: ['বাতাস', 'ঝড়'],
    bnLabel: 'বাতাস / ঝড়',
    enTerm: 'wind blowing storm whoosh sound effect',
    foleyPrompt: 'সিনেম্যাটিক হুশ ও গভীর বাতাস ফোলি সাউন্ড',
    foleyDurationSec: 2.2,
  },
  {
    patterns: ['পানি', 'জল', 'স্রোত'],
    bnLabel: 'পানি / জল',
    enTerm: 'water splash drop flowing sound effect',
    foleyPrompt: 'জলের ফোঁটা ও বাবল পপ সাউন্ড',
    foleyDurationSec: 1.0,
  },
  {
    patterns: ['পাখি', 'প্রকৃতি', 'জঙ্গল'],
    bnLabel: 'পাখি / প্রকৃতি',
    enTerm: 'birds chirping forest nature sound effect',
  },
  {
    patterns: ['গাড়ি', 'হর্ন', 'ইঞ্জিন'],
    bnLabel: 'গাড়ি / হর্ন',
    enTerm: 'car engine horn pass by sound effect',
  },
  {
    patterns: ['ভয়ের', 'ভৌতিক', 'হরর', 'সাসপেন্স'],
    bnLabel: 'ভৌতিক / সাসপেন্স',
    enTerm: 'horror suspense creepy drone sound effect',
    foleyPrompt: 'সাসপেন্স হার্টবিট ও গভীর ডার্ক রাইজার সাউন্ড',
    foleyDurationSec: 2.4,
  },
  {
    patterns: ['মিউজিক', 'ব্যাকগ্রাউন্ড', 'বিজিএম', 'সিনেম্যাটিক'],
    bnLabel: 'সিনেম্যাটিক বিজিএম',
    enTerm: 'cinematic background music royalty free',
  },
];

const SOUND_INTENT_HINTS_BN = [
  'সাউন্ড',
  'শব্দ',
  'ইফেক্ট',
  'আওয়াজ',
  'রিংটোন',
  'ভয়েস',
  'রিলস',
  'ট্রানজিশন',
  'sfx',
  'sound',
  'audio',
];

export function mapBengaliSfxQuery(rawInput: string): BengaliSearchMapping {
  const rawQuery = rawInput.trim();
  if (!rawQuery) {
    return {
      hasMapping: false,
      isSoundIntent: false,
      rawQuery: '',
      englishQuery: '',
      matchedTerms: [],
      foleyPrompt: null,
      foleyLabelBn: '',
      foleyLabelEn: '',
      foleyDurationSec: 1.6,
    };
  }

  const lower = rawQuery.toLowerCase();
  const matchedTerms: Array<{ bn: string; en: string }> = [];
  const englishParts: string[] = [];
  let bestFoley: BengaliKeywordRule | null = null;

  for (const rule of BENGALI_SFX_RULES) {
    const hit = rule.patterns.some((p) => lower.includes(p.toLowerCase()));
    if (hit) {
      matchedTerms.push({ bn: rule.bnLabel, en: rule.enTerm });
      englishParts.push(rule.enTerm);
      if (!bestFoley && rule.foleyPrompt) {
        bestFoley = rule;
      }
    }
  }

  const hasSoundWord = SOUND_INTENT_HINTS_BN.some((h) => lower.includes(h));
  const hasBengaliChars = /[\u0980-\u09FF]/.test(rawQuery);
  const isSoundIntent = matchedTerms.length > 0 || (hasBengaliChars && hasSoundWord);

  let englishQuery = englishParts.join(' ').trim();
  if (!englishQuery && isSoundIntent) {
    englishQuery = `${rawQuery} free sound effect mp3 wav`;
  } else if (englishQuery) {
    englishQuery = `${englishQuery} free mp3 wav`;
  }

  return {
    hasMapping: matchedTerms.length > 0,
    isSoundIntent,
    rawQuery,
    englishQuery: englishQuery || rawQuery,
    matchedTerms,
    foleyPrompt: bestFoley?.foleyPrompt || null,
    foleyLabelBn: bestFoley?.bnLabel || matchedTerms[0]?.bn || '',
    foleyLabelEn: bestFoley?.enTerm || matchedTerms[0]?.en || '',
    foleyDurationSec: bestFoley?.foleyDurationSec || 1.6,
  };
}
