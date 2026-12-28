import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import type { SpeechSpeed } from '../types/game';

export interface SpeakResult {
  ok: boolean;
  hintZh?: string;
}

const MISSING_VOICE_HINT =
  '若未來新增的自訂詞彙聽不到聲音，請確認手機已下載 Google 日文離線語音包。';

let audioPackPromise: Promise<Record<string, string>> | null = null;
let audioPackCache: Record<string, string> | null = null;
let advPackPromise: Promise<Record<string, string>> | null = null;
let advPackCache: Record<string, string> | null = null;
let currentAudioEl: HTMLAudioElement | null = null;
let cachedJaVoice: SpeechSynthesisVoice | null = null;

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

// Preload offline Japanese voice pack in the background on app boot
if (typeof window !== 'undefined') {
  loadAudioPack().catch(() => {});
}

function pickWebJapaneseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return cachedJaVoice;
  const jaVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ja'));
  if (jaVoices.length === 0) return null;
  const preferred =
    jaVoices.find((v) => /google|nanami|haruka|kyoko|o-ren/i.test(v.name)) ??
    jaVoices[0];
  cachedJaVoice = preferred;
  return preferred;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pickWebJapaneseVoice();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    pickWebJapaneseVoice();
  });
}

function resolvePlaybackRate(speed: SpeechSpeed): number {
  return speed === 'slow' ? 0.72 : 1.0;
}

function resolveTtsRate(speed: SpeechSpeed): number {
  return speed === 'slow' ? 0.68 : 0.96;
}

/**
 * Maps a single Katakana character (ア..ン) to its phonetically identical Hiragana (あ..ん)
 * so all 92 kana share the crisp bundled 46-sound neural audio clips seamlessly.
 */
function katakanaCharToHiragana(ch: string): string {
  if (ch.length !== 1) return ch;
  const code = ch.charCodeAt(0);
  if (code >= 0x30a1 && code <= 0x30f6) {
    return String.fromCharCode(code - 0x60);
  }
  return ch;
}

export function getSpeakTextForWrite(char: string, reading: string): string {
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

export async function speakJapanese(
  rawText: string,
  speed: SpeechSpeed = 'normal'
): Promise<SpeakResult> {
  const text = rawText.trim();
  if (!text) return { ok: false };

  await stopSpeaking();

  // 1. Primary: 100% offline bundled neural Japanese voice packs (core + lazy-loaded N3-N1 pack)
  const pack = await loadAudioPack();
  const normalizedKey = katakanaCharToHiragana(text);
  let clipB64 = pack[text] ?? pack[normalizedKey];
  if (!clipB64) {
    const advPack = await loadAdvAudioPack();
    clipB64 = advPack[text] ?? advPack[normalizedKey];
  }
  if (clipB64) {
    const played = await playBundledBase64Mp3(clipB64, speed);
    if (played) {
      return { ok: true };
    }
  }

  // 2. Fallback for future unbundled words: Native Android/iOS Capacitor TTS
  const rate = resolveTtsRate(speed);
  if (Capacitor.isNativePlatform()) {
    try {
      await TextToSpeech.speak({
        text,
        lang: 'ja-JP',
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

  // 3. Fallback: Web Speech API (only if a Japanese voice is installed on the device)
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const voice = pickWebJapaneseVoice();
    if (voice) {
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'ja-JP';
        utter.voice = voice;
        utter.rate = rate;
        utter.pitch = 1.0;
        window.speechSynthesis.speak(utter);
        return { ok: true };
      } catch {
        return { ok: false, hintZh: MISSING_VOICE_HINT };
      }
    }
  }

  return { ok: false, hintZh: MISSING_VOICE_HINT };
}
