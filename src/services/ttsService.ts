import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { HANGUL_LIST } from '../data/hangulChart';
import type { LearningLang, SpeechSpeed } from '../types/game';

export interface SpeakResult {
  ok: boolean;
  hintZh?: string;
}

const MISSING_JA_VOICE_HINT =
  '若未來新增的自訂詞彙聽不到聲音，請確認手機已下載 Google 日文離線語音包。';
const MISSING_KO_VOICE_HINT =
  '若未來新增的自訂詞彙聽不到聲音，請確認手機已下載 Google 韓文離線語音包。';

const HANGUL_JAMO_SPOKEN: Record<string, string> = Object.fromEntries(
  HANGUL_LIST.map((h) => [h.char, h.name])
);

let audioPackPromise: Promise<Record<string, string>> | null = null;
let audioPackCache: Record<string, string> | null = null;
let advPackPromise: Promise<Record<string, string>> | null = null;
let advPackCache: Record<string, string> | null = null;

let koCorePackPromise: Promise<Record<string, string>> | null = null;
let koCorePackCache: Record<string, string> | null = null;
let koAdvPackPromise: Promise<Record<string, string>> | null = null;
let koAdvPackCache: Record<string, string> | null = null;

let currentAudioEl: HTMLAudioElement | null = null;
let cachedJaVoice: SpeechSynthesisVoice | null = null;
let cachedKoVoice: SpeechSynthesisVoice | null = null;

function loadAudioPack(): Promise<Record<string, string>> {
  if (audioPackCache) return Promise.resolve(audioPackCache);
  if (!audioPackPromise) {
    audioPackPromise = fetch('./assets/jp_audio_pack.json')
      .then((res) => (res.ok ? res.json() : {}))
      .then((data: Record<string, string>) => {
        audioPackCache = data || {};
        return audioPackCache;
      })
      .catch(() => {
        audioPackCache = {};
        return audioPackCache;
      });
  }
  return audioPackPromise;
}

function loadAdvAudioPack(): Promise<Record<string, string>> {
  if (advPackCache) return Promise.resolve(advPackCache);
  if (!advPackPromise) {
    advPackPromise = fetch('./assets/jp_audio_n3n1.json')
      .then((res) => (res.ok ? res.json() : {}))
      .then((data: Record<string, string>) => {
        advPackCache = data || {};
        return advPackCache;
      })
      .catch(() => {
        advPackCache = {};
        return advPackCache;
      });
  }
  return advPackPromise;
}

export function loadKoCoreAudioPack(): Promise<Record<string, string>> {
  if (koCorePackCache) return Promise.resolve(koCorePackCache);
  if (!koCorePackPromise) {
    koCorePackPromise = fetch('./assets/ko_audio_core.json')
      .then((res) => (res.ok ? res.json() : {}))
      .then((data: Record<string, string>) => {
        koCorePackCache = data || {};
        return koCorePackCache;
      })
      .catch(() => {
        koCorePackCache = {};
        return koCorePackCache;
      });
  }
  return koCorePackPromise;
}

function loadKoAdvAudioPack(): Promise<Record<string, string>> {
  if (koAdvPackCache) return Promise.resolve(koAdvPackCache);
  if (!koAdvPackPromise) {
    koAdvPackPromise = fetch('./assets/ko_audio_adv.json')
      .then((res) => (res.ok ? res.json() : {}))
      .then((data: Record<string, string>) => {
        koAdvPackCache = data || {};
        return koAdvPackCache;
      })
      .catch(() => {
        koAdvPackCache = {};
        return koAdvPackCache;
      });
  }
  return koAdvPackPromise;
}

function pickWebVoice(lang: LearningLang): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) {
    return lang === 'ko' ? cachedKoVoice : cachedJaVoice;
  }
  const prefix = lang === 'ko' ? 'ko' : 'ja';
  const matched = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (matched.length === 0) return null;
  const preferred =
    lang === 'ko'
      ? matched.find((v) => /google|sunhi|heami|yuna|seoyeon/i.test(v.name)) ?? matched[0]
      : matched.find((v) => /google|nanami|haruka|kyoko|o-ren/i.test(v.name)) ?? matched[0];
  if (lang === 'ko') cachedKoVoice = preferred;
  else cachedJaVoice = preferred;
  return preferred;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pickWebVoice('ja');
  pickWebVoice('ko');
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    pickWebVoice('ja');
    pickWebVoice('ko');
  });
}

function resolvePlaybackRate(speed: SpeechSpeed): number {
  return speed === 'slow' ? 0.72 : 1.0;
}

function resolveTtsRate(speed: SpeechSpeed): number {
  return speed === 'slow' ? 0.68 : 0.96;
}

function katakanaCharToHiragana(ch: string): string {
  if (ch.length !== 1) return ch;
  const code = ch.charCodeAt(0);
  if (code >= 0x30a1 && code <= 0x30f6) {
    return String.fromCharCode(code - 0x60);
  }
  return ch;
}

export function getSpeakTextForWrite(
  char: string,
  reading: string,
  lang: LearningLang = 'ja'
): string {
  if (lang === 'ko') {
    if (HANGUL_JAMO_SPOKEN[char]) {
      return HANGUL_JAMO_SPOKEN[char];
    }
    return char;
  }
  const code = char.charCodeAt(0);
  if ((code >= 0x3040 && code <= 0x309f) || (code >= 0x30a0 && code <= 0x30ff)) {
    return char;
  }
  const primary = reading
    .split(/[/・]/)[0]
    ?.replace(/[()（）\s]/g, '')
    .trim();
  if (primary && /[\u3040-\u30ff]/.test(primary)) {
    return primary;
  }
  return char;
}

export async function stopSpeaking(): Promise<void> {
  if (currentAudioEl) {
    try {
      currentAudioEl.pause();
      currentAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    currentAudioEl = null;
  }
  if (Capacitor.isNativePlatform()) {
    try {
      await TextToSpeech.stop();
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

async function playBundledBase64Mp3(b64: string, speed: SpeechSpeed): Promise<boolean> {
  try {
    const audio = new Audio(`data:audio/mpeg;base64,${b64}`);
    audio.playbackRate = resolvePlaybackRate(speed);
    currentAudioEl = audio;
    await audio.play();
    return true;
  } catch {
    return false;
  }
}

export async function speakText(
  rawText: string,
  speed: SpeechSpeed = 'normal',
  lang: LearningLang = 'ja'
): Promise<SpeakResult> {
  const trimmed = rawText.trim();
  if (!trimmed) return { ok: false };

  await stopSpeaking();

  const text = lang === 'ko' && HANGUL_JAMO_SPOKEN[trimmed] ? HANGUL_JAMO_SPOKEN[trimmed] : trimmed;

  // 1. Primary: 100% offline bundled neural voice packs
  let clipB64: string | undefined;
  if (lang === 'ko') {
    const core = await loadKoCoreAudioPack();
    const compact = text.replace(/\s+/g, ' ');
    const nospace = text.replace(/\s+/g, '');
    clipB64 = core[trimmed] ?? core[text] ?? core[compact] ?? core[nospace];
    if (!clipB64) {
      const adv = await loadKoAdvAudioPack();
      clipB64 = adv[trimmed] ?? adv[text] ?? adv[compact] ?? adv[nospace];
    }
  } else {
    const pack = await loadAudioPack();
    const normalizedKey = katakanaCharToHiragana(text);
    clipB64 = pack[text] ?? pack[normalizedKey];
    if (!clipB64) {
      const advPack = await loadAdvAudioPack();
      clipB64 = advPack[text] ?? advPack[normalizedKey];
    }
  }

  if (clipB64) {
    const played = await playBundledBase64Mp3(clipB64, speed);
    if (played) {
      return { ok: true };
    }
  }

  // 2. Fallback: Native Android/iOS Capacitor TTS
  const bcp47 = lang === 'ko' ? 'ko-KR' : 'ja-JP';
  const rate = resolveTtsRate(speed);
  if (Capacitor.isNativePlatform()) {
    try {
      await TextToSpeech.speak({
        text,
        lang: bcp47,
        rate,
        pitch: 1.0,
        volume: 1.0,
        category: 'ambient',
      });
      return { ok: true };
    } catch {
      // continue to Web Speech fallback
    }
  }

  // 3. Fallback: Web Speech API
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const voice = pickWebVoice(lang);
    if (voice) {
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = bcp47;
        utter.voice = voice;
        utter.rate = rate;
        utter.pitch = 1.0;
        window.speechSynthesis.speak(utter);
        return { ok: true };
      } catch {
        return { ok: false, hintZh: lang === 'ko' ? MISSING_KO_VOICE_HINT : MISSING_JA_VOICE_HINT };
      }
    }
  }

  return { ok: false, hintZh: lang === 'ko' ? MISSING_KO_VOICE_HINT : MISSING_JA_VOICE_HINT };
}

export async function speakJapanese(
  rawText: string,
  speed: SpeechSpeed = 'normal'
): Promise<SpeakResult> {
  return speakText(rawText, speed, 'ja');
}
