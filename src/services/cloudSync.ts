import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { SaveData } from '../types/game';
import { hydrateSave } from './storage';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

export const isCloudConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient | null {
  if (!isCloudConfigured) return null;
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}

export interface CloudUser {
  id: string;
  email: string;
  nickname: string;
}

function mapUser(u: User | null): CloudUser | null {
  if (!u) return null;
  const metaName =
    typeof u.user_metadata?.nickname === 'string' ? u.user_metadata.nickname : '';
  return {
    id: u.id,
    email: u.email ?? '',
    nickname: metaName || (u.email ? u.email.split('@')[0] : '冒險者'),
  };
}

function normalizeError(msg: string): string {
  const lower = msg.toLowerCase();
  if (lower.includes('invalid login credentials')) return 'Email 或密碼不正確，請再檢查一次。';
  if (lower.includes('user already registered')) return '這個 Email 已經註冊過了，請直接切換到「登入」。';
  if (lower.includes('password should be at least')) return '密碼長度至少需要 6 個字元喔！';
  if (lower.includes('email not confirmed'))
    return '請先到信箱點擊驗證信，或在 Supabase 後台關閉 Confirm Email 後再登入。';
  if (lower.includes('invalid email')) return 'Email 格式不正確。';
  return msg;
}

export async function getCloudUser(): Promise<CloudUser | null> {
  const sb = getClient();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return mapUser(data.user ?? null);
}

export function subscribeAuthState(cb: (user: CloudUser | null) => void): () => void {
  const sb = getClient();
  if (!sb) return () => {};
  const { data } = sb.auth.onAuthStateChange((_event, session) => {
    cb(mapUser(session?.user ?? null));
  });
  return () => data.subscription.unsubscribe();
}

export async function signUpCloud(
  email: string,
  password: string,
  nickname: string
): Promise<{ user: CloudUser | null; needsEmailConfirm?: boolean; error?: string }> {
  const sb = getClient();
  if (!sb) return { user: null, error: '尚未設定 Supabase 雲端連線資訊。' };

  const { data, error } = await sb.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { nickname: nickname.trim() || '冒險者' },
    },
  });
  if (error) return { user: null, error: normalizeError(error.message) };
  if (!data.session && data.user) {
    return { user: mapUser(data.user), needsEmailConfirm: true };
  }
  return { user: mapUser(data.user ?? null) };
}

export async function signInCloud(
  email: string,
  password: string
): Promise<{ user: CloudUser | null; error?: string }> {
  const sb = getClient();
  if (!sb) return { user: null, error: '尚未設定 Supabase 雲端連線資訊。' };

  const { data, error } = await sb.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) return { user: null, error: normalizeError(error.message) };
  return { user: mapUser(data.user ?? null) };
}

export async function signOutCloud(): Promise<void> {
  const sb = getClient();
  if (!sb) return;
  await sb.auth.signOut();
}

export interface CloudSaveRow {
  save: SaveData;
  updatedAtMs: number;
}

export async function pullCloudSave(
  userId: string
): Promise<{ row: CloudSaveRow | null; error?: string }> {
  const sb = getClient();
  if (!sb) return { row: null, error: '尚未設定雲端連線。' };

  const { data, error } = await sb
    .from('player_saves')
    .select('save_json, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) return { row: null, error: error.message };
  if (!data || !data.save_json) return { row: null };

  const parsed = data.save_json as Partial<SaveData>;
  const updatedAtMs = data.updated_at
    ? new Date(data.updated_at).getTime()
    : parsed.updatedAt ?? Date.now();

  const merged: SaveData = {
    ...hydrateSave(parsed),
    updatedAt: Math.max(parsed.updatedAt ?? 0, updatedAtMs),
  };

  return { row: { save: merged, updatedAtMs } };
}

function computeJaLevel(islands: string[]): string {
  if (islands.includes('n1')) return 'N1';
  if (islands.includes('n2')) return 'N2';
  if (islands.includes('n3')) return 'N3';
  if (islands.includes('n4')) return 'N4';
  if (islands.includes('n5')) return 'N5';
  return '五十音';
}

function computeKoLevel(islands: string[]): string {
  if (islands.includes('n1')) return 'T6';
  if (islands.includes('n2')) return 'T4';
  if (islands.includes('n3')) return 'T3';
  if (islands.includes('n4')) return 'T2';
  if (islands.includes('n5')) return 'T1';
  return '한글';
}

function computeHighestLevel(save: SaveData): string {
  const ja = computeJaLevel(save.unlockedIslands ?? []);
  const koHas =
    save.ko &&
    (Object.keys(save.ko.clearedStages ?? {}).length > 0 ||
      (save.ko.unlockedIslands?.length ?? 1) > 1 ||
      (save.ko.totalWrites ?? 0) > 0);
  if (!koHas) return ja;
  const ko = computeKoLevel(save.ko?.unlockedIslands ?? []);
  return `日${ja} · 韓${ko}`;
}

export async function pushCloudSave(
  userId: string,
  save: SaveData,
  email = ''
): Promise<{ ok: boolean; error?: string }> {
  const sb = getClient();
  if (!sb) return { ok: false, error: '尚未設定雲端連線。' };

  const nowIso = new Date(save.updatedAt || Date.now()).toISOString();
  const jaCleared = Object.values(save.clearedStages ?? {});
  const koCleared = Object.values(save.ko?.clearedStages ?? {});
  const clearedStages = jaCleared.length + koCleared.length;
  const totalStars =
    jaCleared.reduce((sum, r) => sum + (r.stars || 0), 0) +
    koCleared.reduce((sum, r) => sum + (r.stars || 0), 0);

  const richPayload = {
    user_id: userId,
    player_name: save.playerName || '冒險者',
    email,
    highest_level: computeHighestLevel(save),
    cleared_stages: clearedStages,
    total_stars: totalStars,
    total_writes: (save.totalWrites || 0) + (save.ko?.totalWrites || 0),
    total_reads: (save.totalReads || 0) + (save.ko?.totalReads || 0),
    streak_days: save.streakDays || 1,
    save_json: save,
    updated_at: nowIso,
  };

  const { error } = await sb
    .from('player_saves')
    .upsert(richPayload, { onConflict: 'user_id' });

  if (!error) return { ok: true };

  // Fallback if SQL migration for summary columns hasn't been executed yet
  if (
    error.code === '42703' ||
    error.code === 'PGRST204' ||
    error.message.toLowerCase().includes('column')
  ) {
    const fallback = await sb.from('player_saves').upsert(
      {
        user_id: userId,
        player_name: save.playerName || '冒險者',
        save_json: save,
        updated_at: nowIso,
      },
      { onConflict: 'user_id' }
    );
    if (!fallback.error) return { ok: true };
    return { ok: false, error: fallback.error.message };
  }

  return { ok: false, error: error.message };
}
