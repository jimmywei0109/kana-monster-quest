import React, { useState } from 'react';
import { Cloud, LogIn, Sparkles, UserPlus } from 'lucide-react';
import {
  signInCloud,
  signUpCloud,
  type CloudUser,
} from '../services/cloudSync';

interface LoginScreenProps {
  onAuthSuccess: (user: CloudUser) => void;
  onContinueAsGuest: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onAuthSuccess,
  onContinueAsGuest,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!email.trim() || password.length < 6) {
      setMsg({ type: 'err', text: '請輸入有效的 Email 與至少 6 碼密碼。' });
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signup') {
        const res = await signUpCloud(email, password, nickname);
        if (res.error) {
          setMsg({ type: 'err', text: res.error });
        } else if (res.needsEmailConfirm) {
          setMsg({
            type: 'ok',
            text: '註冊成功！請到信箱點擊驗證連結後，再切換回「登入冒險」即可開始！',
          });
        } else if (res.user) {
          onAuthSuccess(res.user);
        }
      } else {
        const res = await signInCloud(email, password);
        if (res.error) {
          setMsg({ type: 'err', text: res.error });
        } else if (res.user) {
          onAuthSuccess(res.user);
        }
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-screen">
      {/* Upper Storybook Meadow Hero */}
      <div
        className="login-hero"
        style={{ backgroundImage: "url('./assets/bg_meadow.jpg')" }}
      >
        <div className="login-hero-fade" />
        <div className="login-title-block">
          <div className="login-kicker">
            <Sparkles size={13} /> 五十音 → N1 全 105 關日語 RPG
          </div>
          <h1 className="login-logo">假名小怪獸</h1>
          <p className="login-subtitle">手寫筆順・真人發音・雲端跨裝置同步</p>
        </div>

        <div className="login-mascots">
          <img
            src="./assets/monster_kitsunego.png"
            alt="語葉小狐"
            className="login-mascot side-left"
          />
          <img
            src="./assets/monster_mochikana.png"
            alt="麻糬假名獸"
            className="login-mascot center"
          />
          <img
            src="./assets/monster_ryuki.png"
            alt="極意小龍"
            className="login-mascot side-right"
          />
        </div>
      </div>

      {/* Lower Auth Card */}
      <div className="login-body">
        <div className="login-card">
          <div className="login-mode-tabs">
            <button
              type="button"
              className={`login-tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setMsg(null);
              }}
            >
              <LogIn size={15} /> 登入冒險
            </button>
            <button
              type="button"
              className={`login-tab-btn ${mode === 'signup' ? 'active' : ''}`}
              onClick={() => {
                setMode('signup');
                setMsg(null);
              }}
            >
              <UserPlus size={15} /> 註冊新帳號
            </button>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <div className="login-field">
                <label>冒險者暱稱</label>
                <input
                  type="text"
                  className="cloud-input"
                  placeholder="例：小明、さくら"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={24}
                />
              </div>
            )}

            <div className="login-field">
              <label>Email 電子信箱</label>
              <input
                type="email"
                className="cloud-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="login-field">
              <label>密碼</label>
              <input
                type="password"
                className="cloud-input"
                placeholder="至少 6 碼"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </div>

            <button type="submit" className="btn-primary login-submit" disabled={busy}>
              <Cloud size={17} />
              {busy
                ? '連線中…'
                : mode === 'login'
                ? '登入並同步進度'
                : '建立帳號開始冒險'}
            </button>
          </form>

          {msg && <div className={`cloud-msg ${msg.type}`}>{msg.text}</div>}
        </div>

        <button
          type="button"
          className="login-guest-btn"
          onClick={onContinueAsGuest}
        >
          先以訪客離線試玩（稍後可隨時登入） →
        </button>
      </div>
    </div>
  );
};
