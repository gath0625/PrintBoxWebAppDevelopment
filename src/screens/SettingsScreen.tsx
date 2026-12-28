import { useEffect, useState } from 'react';
import {
  Palette,
  Bell,
  Database,
  RotateCcw,
  LayoutGrid,
  List,
  UserRound,
} from 'lucide-react';
import type { Print, Folder } from '../types';

interface Props {
  prints?: Print[];
  folders?: Folder[];
  user?: import('@supabase/supabase-js').User | null;
  authLoading?: boolean;
  onGoogleLogin?: () => void;
  onLogout?: () => void;
}

type Settings = {
  fontSize: 'small' | 'medium' | 'large';
  defaultView: 'grid' | 'list';
  deadlineNotifications: boolean;
  reminderTiming: '1' | '3' | '7';
};

const KEY = 'printbox-settings-v1';

const DEFAULT_SETTINGS: Settings = {
  fontSize: 'medium',
  defaultView: 'grid',
  deadlineNotifications: true,
  reminderTiming: '3',
};

const MAX = {
  bg: '#F2F4F7',
  card: '#FFFFFF',
  ink: '#263342',

  terracotta: '#B85C49',
  slate: '#A9BEDB',
  ochre: '#E8CD83',
  goldBadge: '#B88B38',
  sage: '#587653',
  mauve: '#80668B',

  peachTint: '#F9E6E0',
  slateTint: '#E5EDF7',
  mauveTint: '#EEE7F2',
  ochreTint: '#F8F0D9',
  sageTint: '#E8F0E5',

  softGray: '#F7F8FA',
  muted: '#657386',
  border: '#263342',
};

const SHADOW = `3px 3px 0px ${MAX.ink}`;
const CARD_SHADOW = `4px 4px 0px ${MAX.ink}`;

function GoogleLogo({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.26v3.1C3.22 21.3 7.28 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.62H1.26A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.26 5.38l4.02-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.28 0 3.22 2.7 1.26 6.62l4.02 3.1c.95-2.85 3.6-4.97 6.72-4.97z"
      />
    </svg>
  );
}

function loadSettings(): Settings {
  try {
    const value = localStorage.getItem(KEY);
    if (!value) return DEFAULT_SETTINGS;

    const parsed = JSON.parse(value);

    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      fontSize: ['small', 'medium', 'large'].includes(parsed.fontSize)
        ? parsed.fontSize
        : 'medium',
      defaultView: ['grid', 'list'].includes(parsed.defaultView)
        ? parsed.defaultView
        : 'grid',
      reminderTiming: ['1', '3', '7'].includes(parsed.reminderTiming)
        ? parsed.reminderTiming
        : '3',
      deadlineNotifications:
        typeof parsed.deadlineNotifications === 'boolean'
          ? parsed.deadlineNotifications
          : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function Section({
  icon,
  title,
  iconBg = MAX.slateTint,
  accentColor = MAX.slate,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  iconBg?: string;
  accentColor?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className="overflow-hidden rounded-2xl border-2"
      style={{
        backgroundColor: MAX.card,
        borderColor: MAX.ink,
        boxShadow: `4px 4px 0px ${accentColor}`,
      }}
    >
      <div className="flex items-center gap-3 px-4 py-4">
        <span
          className="flex h-9 w-9 items-center justify-center rounded-xl border-2"
          style={{
            backgroundColor: iconBg,
            borderColor: MAX.ink,
            color: MAX.ink,
          }}
        >
          {icon}
        </span>
        <h2 className="text-sm font-black" style={{ color: MAX.ink }}>
          {title}
        </h2>
      </div>

      <div className="px-4">{children}</div>
    </section>
  );
}

function Row({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="flex min-h-14 items-center justify-between gap-3 border-t-2 py-3"
      style={{ borderColor: MAX.softGray }}
    >
      <span className="text-sm font-bold" style={{ color: MAX.ink }}>
        {title}
      </span>
      {children}
    </div>
  );
}

function Option({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-xl border-2 px-3 py-2 text-xs font-black transition-transform active:scale-95"
      style={{
        borderColor: MAX.ink,
        backgroundColor: active ? MAX.sage : MAX.softGray,
        color: active ? MAX.card : MAX.ink,
      }}
    >
      {children}
    </button>
  );
}

export default function SettingsScreen({
  prints = [],
  folders = [],
  user = null,
  authLoading = true,
  onGoogleLogin = () => {},
  onLogout = () => {},
}: Props) {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
      // 設定の保存が利用できない場合は画面内の設定のみ反映
    }
  }, [settings]);

  function update<K extends keyof Settings>(
    key: K,
    value: Settings[K],
  ) {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function reset() {
    setSettings(DEFAULT_SETTINGS);
    setConfirmReset(false);
  }

  return (
    <main
      className="min-h-full px-4 pb-12 pt-7"
      style={{
        backgroundColor: MAX.bg,
        color: MAX.ink,
        backgroundImage: 'radial-gradient(#26334212 1px, transparent 1px)',
        backgroundSize: '14px 14px',
      }}
    >
      <header
        className="mb-5 rounded-2xl border-2 p-4"
        style={{
          backgroundColor: MAX.slate,
          borderColor: MAX.ink,
          boxShadow: CARD_SHADOW,
        }}
      >
        <p className="mb-1 text-xs font-bold" style={{ color: MAX.ink }}>
          アプリの表示や通知を調整
        </p>
        <h1 className="text-3xl font-black tracking-tight">設定</h1>
      </header>

      <div className="flex flex-col gap-4">
        <Section
          icon={<UserRound size={19} strokeWidth={2.2} />}
          title="アカウント"
          iconBg={MAX.slateTint}
          accentColor={MAX.slate}
        >
          {authLoading ? (
            <p
              className="border-t-2 py-3 text-sm font-bold"
              style={{ borderColor: MAX.softGray, color: MAX.muted }}
            >
              ログイン状態を確認中...
            </p>
          ) : user ? (
            <div
              className="border-t-2 py-3"
              style={{ borderColor: MAX.softGray }}
            >
              <p className="mb-3 break-all text-sm font-bold" style={{ color: MAX.ink }}>
                ログイン中：{user.email ?? 'メールアドレスなし'}
              </p>

              <button
                type="button"
                onClick={onLogout}
                className="w-full rounded-xl border-2 py-3 text-xs font-black transition-transform active:translate-x-0.5 active:translate-y-0.5"
                style={{
                  backgroundColor: MAX.peachTint,
                  borderColor: MAX.ink,
                  color: MAX.terracotta,
                  boxShadow: SHADOW,
                }}
              >
                ログアウト
              </button>
            </div>
          ) : (
            <div
              className="border-t-2 py-3"
              style={{ borderColor: MAX.softGray }}
            >
              <p
                className="mb-3 text-xs font-bold"
                style={{ color: MAX.muted }}
              >
                Googleアカウントでログインできます。
              </p>

              <button
                type="button"
                onClick={onGoogleLogin}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl border-2 py-3 text-xs font-black transition-transform active:translate-x-0.5 active:translate-y-0.5"
                style={{
                  backgroundColor: MAX.sage,
                  borderColor: MAX.ink,
                  color: MAX.card,
                  boxShadow: SHADOW,
                }}
              >
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full border"
                  style={{
                    backgroundColor: MAX.card,
                    borderColor: MAX.ink,
                  }}
                >
                  <GoogleLogo size={14} />
                </span>
                Googleでログイン
              </button>
            </div>
          )}
        </Section>

        <Section
          icon={<Palette size={19} strokeWidth={2.2} />}
          title="表示設定"
          iconBg={MAX.ochreTint}
          accentColor={MAX.goldBadge}
        >
          <Row title="文字サイズ">
            <div className="flex gap-1.5">
              <Option
                active={settings.fontSize === 'small'}
                onClick={() => update('fontSize', 'small')}
              >
                小
              </Option>

              <Option
                active={settings.fontSize === 'medium'}
                onClick={() => update('fontSize', 'medium')}
              >
                標準
              </Option>

              <Option
                active={settings.fontSize === 'large'}
                onClick={() => update('fontSize', 'large')}
              >
                大
              </Option>
            </div>
          </Row>

          <Row title="一覧表示">
            <div className="flex gap-1.5">
              <Option
                active={settings.defaultView === 'grid'}
                onClick={() => update('defaultView', 'grid')}
              >
                <LayoutGrid size={14} />
                グリッド
              </Option>

              <Option
                active={settings.defaultView === 'list'}
                onClick={() => update('defaultView', 'list')}
              >
                <List size={14} />
                リスト
              </Option>
            </div>
          </Row>
        </Section>

        <Section
          icon={<Bell size={19} strokeWidth={2.2} />}
          title="通知設定"
          iconBg={MAX.mauveTint}
          accentColor={MAX.mauve}
        >
          <Row title="提出期限のお知らせ">
            <button
              type="button"
              role="switch"
              aria-checked={settings.deadlineNotifications}
              aria-label="提出期限のお知らせ"
              onClick={() =>
                update(
                  'deadlineNotifications',
                  !settings.deadlineNotifications,
                )
              }
              className="relative h-7 w-12 rounded-full border-2 transition-colors"
              style={{
                backgroundColor: settings.deadlineNotifications
                  ? MAX.sage
                  : MAX.softGray,
                borderColor: MAX.ink,
              }}
            >
              <span
                className="absolute top-0.5 h-5 w-5 rounded-full border transition-all"
                style={{
                  backgroundColor: MAX.card,
                  borderColor: MAX.ink,
                  left: settings.deadlineNotifications ? 22 : 2,
                }}
              />
            </button>
          </Row>

          <Row title="通知タイミング">
            <select
              value={settings.reminderTiming}
              disabled={!settings.deadlineNotifications}
              onChange={(event) =>
                update(
                  'reminderTiming',
                  event.target.value as Settings['reminderTiming'],
                )
              }
              className="rounded-xl border-2 px-3 py-2 text-xs font-black outline-none disabled:opacity-40"
              style={{
                borderColor: MAX.ink,
                backgroundColor: MAX.softGray,
                color: MAX.ink,
              }}
            >
              <option value="1">1日前</option>
              <option value="3">3日前</option>
              <option value="7">7日前</option>
            </select>
          </Row>

          <p
            className="pb-3 text-xs font-bold"
            style={{ color: MAX.muted }}
          >
            通知機能は未実装
          </p>
        </Section>

        <Section
          icon={<Database size={19} strokeWidth={2.2} />}
          title="データ管理"
          iconBg={MAX.sageTint}
          accentColor={MAX.sage}
        >
          <Row title="プリント">
            <span
              className="rounded-md border px-2.5 py-0.5 text-xs font-black tabular-nums"
              style={{
                backgroundColor: MAX.slateTint,
                borderColor: MAX.ink,
                color: MAX.ink,
              }}
            >
              {prints.length} 件
            </span>
          </Row>

          <Row title="フォルダ">
            <span
              className="rounded-md border px-2.5 py-0.5 text-xs font-black tabular-nums"
              style={{
                backgroundColor: MAX.sageTint,
                borderColor: MAX.ink,
                color: MAX.ink,
              }}
            >
              {folders.length} 件
            </span>
          </Row>
        </Section>

        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 py-3.5 text-xs font-black transition-transform active:translate-x-0.5 active:translate-y-0.5"
          style={{
            backgroundColor: MAX.peachTint,
            borderColor: MAX.ink,
            color: MAX.terracotta,
            boxShadow: `4px 4px 0px ${MAX.terracotta}`,
          }}
        >
          <RotateCcw size={16} strokeWidth={2.2} />
          設定をリセット
        </button>
      </div>

      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-5"
          style={{ backgroundColor: 'rgba(38, 51, 66, 0.45)' }}
        >
          <div
            className="w-full max-w-sm rounded-2xl border-2 p-6"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
              boxShadow: `5px 5px 0px ${MAX.ink}`,
            }}
          >
            <h2 className="text-base font-black" style={{ color: MAX.ink }}>
              設定をリセットしますか？
            </h2>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 rounded-xl border-2 py-3 text-xs font-black transition-transform active:scale-95"
                style={{
                  backgroundColor: MAX.softGray,
                  borderColor: MAX.ink,
                  color: MAX.ink,
                }}
              >
                キャンセル
              </button>

              <button
                type="button"
                onClick={reset}
                className="flex-1 rounded-xl border-2 py-3 text-xs font-black transition-transform active:scale-95"
                style={{
                  backgroundColor: MAX.terracotta,
                  borderColor: MAX.ink,
                  color: MAX.card,
                }}
              >
                リセット
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}