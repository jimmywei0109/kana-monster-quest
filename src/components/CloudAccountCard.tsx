import React, { useState } from 'react';
import { Cloud, CloudOff, LogIn, LogOut, RefreshCw, UserPlus } from 'lucide-react';
import {
  isCloudConfigured,
  signInCloud,
  signOutCloud,
  signUpCloud,
  type CloudUser,
} from '../services/cloudSync';

export type SyncState = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

interface CloudAccountCardProps {
  user: CloudUser | null;
  syncState: SyncState;
  lastSyncedAt: number | null;
  onAuthSuccess: (user: CloudUser) => void;
  onSignedOut: () => void;
  onManualSync: () => void;
}

export const CloudAccountCard: React.FC<CloudAccountCardProps> = ({
  user,
  syncState,
  lastSyncedAt,
  onAuthSuccess,
  onSignedOut,
  onManualSync,
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!isCloudConfigured) {
    return (
      <div className="panel-card cloud-card">
        <div className="panel-card-head">
          <CloudOff size={18} color="#64748B" />
          <h3>雲端帳號與跨裝置同步（待連接 Supabase）</h3>
        </div>
        <p className="panel-desc">
          雲端多使用者帳號系統與跨裝置自動同步已完成就緒！目前尚未填入 Supabase 連線金鑰，暫以本機離線模式運行；設定好
          <code>VITE_SUPABASE_URL</code> 與 <code>VITE_SUPABASE_ANON_KEY</code> 後即可開啟 Email 註冊登入與自動同步。
        </p>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    if (!email.trim() || password.length < 6) {
      setMessage({ type: 'err', text: '請輸入有效 Email 與至少 6 碼密碼。' });
      return;
    }

    setBusy(true);
    try {
      if (authTab === 'signup') {
        const res = await signUpCloud(email, password, nickname);
        if (res.error) {
          setMessage({ type: 'err', text: res.error });
        } else if (res.needsEmailConfirm) {
          setMessage({
            type: 'ok',
            text: '註冊成功！請到信箱點擊驗證信後即可登入同步進度。',
          });
        } else if (res.user) {
          setMessage({ type: 'ok', text: '註冊並登入成功！正在同步存檔…' });
          onAuthSuccess(res.user);
        }
      } else {
        const res = await signInCloud(email, password);
        if (res.error) {
          setMessage({ type: 'err', text: res.error });
        } else if (res.user) {
          setMessage({ type: 'ok', text: '登入成功！正在比對雲端與本機進度…' });
          onAuthSuccess(res.user);
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setBusy(true);
    try {
      await signOutCloud();
      setMessage(null);
      onSignedOut();
    } finally {
      setBusy(false);
    }
  }

  const syncLabel =
    syncState === 'syncing'
      ? '同步中…'
      : syncState === 'synced'
      ? `已同步至雲端 ✓${
          lastSyncedAt
            ? `（${new Date(lastSyncedAt).toLocaleTimeString('zh-TW', {
                hour: '2-digit',
                minute: '2-digit',
              })}）`
            : ''
        }`
      : syncState === 'offline'
      ? '目前離線，連網後將自動同步'
      : syncState === 'error'
      ? '同步失敗，請點立即同步重試'
      : '等待同步';

  if (user) {
    return (
      <div className="panel-card cloud-card connected">
        <div className="panel-card-head">
          <Cloud size={18} color="#0284C7" />
          <h3>雲端帳號已登入</h3>
          <span className={`cloud-status-pill ${syncState}`}>{syncLabel}</span>
        </div>

        <div className="cloud-user-box">
          <div className="cloud-user-name">{user.nickname}</div>
          <div className="cloud-user-email">{user.email}</div>
        </div>

        <p className="panel-desc">
          每次過關、餵食小怪獸或練習假名都會自動同步到你的專屬雲端存檔，換手機或電腦登入即可無縫接續！
        </p>

        <div className="cloud-actions-row">
          <button
            type="button"
            className="btn-secondary"
            onClick={onManualSync}
            disabled={busy || syncState === 'syncing'}
          >
            <RefreshCw size={14} className={syncState === 'syncing' ? 'spin' : ''} /> 立即同步
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleSignOut}
            disabled={busy}
          >
            <LogOut size={14} /> 登出帳號
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="panel-card cloud-card">
      <div className="panel-card-head">
        <Cloud size={18} color="#0284C7" />
        <h3>雲端帳號與跨裝置同步</h3>
      </div>

      <p className="panel-desc">
        註冊或登入帳號即可在手機、平板與電腦間自動同步所有關卡、怪獸與錯題紀錄（不登入也能照常離線遊玩）。
      </p>

      <div className="cloud-tabs">
        <button
          type="button"
          className={`script-tab ${authTab === 'login' ? 'active' : ''}`}
          onClick={() => {
            setAuthTab('login');
            setMessage(null);
          }}
        >
          <LogIn size={13} /> 登入
        </button>
        <button
          type="button"
          className={`script-tab ${authTab === 'signup' ? 'active' : ''}`}
          onClick={() => {
            setAuthTab('signup');
            setMessage(null);
          }}
        >
          <UserPlus size={13} /> 註冊新帳號
        </button>
      </div>

      <form className="cloud-form" onSubmit={handleSubmit}>
        {authTab === 'signup' && (
          <input
            type="text"
            className="cloud-input"
            placeholder="冒險者暱稱（例：小明）"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={24}
          />
        )}
        <input
          type="email"
          className="cloud-input"
          placeholder="Email 電子信箱"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
        <input
          type="password"
          className="cloud-input"
          placeholder="密碼（至少 6 碼）"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          autoComplete={authTab === 'login' ? 'current-password' : 'new-password'}
        />
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? '處理中…' : authTab === 'login' ? '登入並同步進度' : '註冊並啟用雲端存檔'}
        </button>
      </form>

      {message && (
        <div className={`cloud-msg ${message.type}`}>{message.text}</div>
      )}
    </div>
  );
};
