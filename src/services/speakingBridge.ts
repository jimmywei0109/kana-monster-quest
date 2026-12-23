import type { SpeakingChallenge } from '../types/game';

/**
 * Reserved Speaking Module Interface (v2 Expansion Hook)
 * ------------------------------------------------------
 * V1 is intentionally visual-only (Reading + Handwriting).
 * When upgrading to v2 Speaking Practice on Android, implement
 * `AndroidSpeechEngine` using `@capacitor-community/speech-recognition`
 * or a cloud/on-device Whisper/Gemini provider and register it here.
 */
export interface SpeakingEvaluationResult {
  recognizedText: string;
  similarityScore: number; // 0..100
  passed: boolean;
  feedbackZh: string;
}

export interface SpeakingEngine {
  readonly id: string;
  readonly isAvailable: boolean;
  requestMicrophonePermission(): Promise<boolean>;
  evaluateSpeech(challenge: SpeakingChallenge): Promise<SpeakingEvaluationResult>;
  stop(): Promise<void>;
}

class PlaceholderSpeakingEngine implements SpeakingEngine {
  readonly id = 'v1-placeholder';
  readonly isAvailable = false;

  async requestMicrophonePermission(): Promise<boolean> {
    return false;
  }

  async evaluateSpeech(_challenge: SpeakingChallenge): Promise<SpeakingEvaluationResult> {
    return {
      recognizedText: '',
      similarityScore: 0,
      passed: false,
      feedbackZh: '口說練習模組將於下一版本啟用，目前已預留完整介面。',
    };
  }

  async stop(): Promise<void> {
    // no-op
  }
}

let activeEngine: SpeakingEngine = new PlaceholderSpeakingEngine();

export function registerSpeakingEngine(engine: SpeakingEngine): void {
  activeEngine = engine;
}

export function getSpeakingEngine(): SpeakingEngine {
  return activeEngine;
}
