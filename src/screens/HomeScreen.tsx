import { useState } from 'react';
import {
  Camera,
  FilePlus2,
  Star,
  Clock,
  Search,
  Bell,
  Folder as FolderIcon,
  ChevronRight,
  X,
  FolderPlus,
} from 'lucide-react';

import type {
  Folder,
  Print,
  AppNotification,
  Route,
} from '../types';

interface Props {
  folders: Folder[];
  prints: Print[];
  notifications: AppNotification[];
  navigate: (r: Route) => void;
  onQuickAdd?: () => void;
}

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

  muted: '#657386',
  border: '#263342',
};

const SHADOW = `3px 3px 0px ${MAX.ink}`;
const CARD_SHADOW = `4px 4px 0px ${MAX.ink}`;

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getTwoWeeks(baseDateStr: string) {
  const base = new Date(`${baseDateStr}T12:00:00`);
  const start = new Date(base);

  start.setDate(base.getDate() - base.getDay());

  return Array.from({ length: 14 }, (_, idx) => {
    const d = new Date(start);
    d.setDate(start.getDate() + idx);

    return {
      iso: getLocalDateString(d),
      dayNum: d.getDate(),
      weekday: WEEKDAYS[d.getDay()],
      isSun: d.getDay() === 0,
      isSat: d.getDay() === 6,
    };
  });
}

function HeaderIllustration() {
  return (
    <svg
      width="84"
      height="38"
      viewBox="0 0 84 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="22" y="5" width="22" height="28" rx="4" fill={MAX.ink} />
      <rect
        x="20.5"
        y="3.5"
        width="22"
        height="28"
        rx="4"
        fill={MAX.ochreTint}
        stroke={MAX.ink}
        strokeWidth="2"
      />
      <rect x="5" y="8" width="22" height="28" rx="4" fill={MAX.ink} />
      <rect
        x="3.5"
        y="6.5"
        width="22"
        height="28"
        rx="4"
        fill={MAX.card}
        stroke={MAX.ink}
        strokeWidth="2"
      />
      <line
        x1="8"
        y1="13.5"
        x2="21"
        y2="13.5"
        stroke={MAX.ink}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <line
        x1="8"
        y1="18.5"
        x2="19.5"
        y2="18.5"
        stroke={MAX.ink}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="58" cy="20" r="11" fill={MAX.ink} />
      <circle
        cx="56.5"
        cy="18.5"
        r="11"
        fill={MAX.sage}
        stroke={MAX.ink}
        strokeWidth="2"
      />
      <path
        d="M52 18.8L55.1 21.9L61.3 15.5"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function HomeScreen({
  folders,
  prints,
  notifications,
  navigate,
}: Props) {
  const TODAY = getLocalDateString();

  const [selectedDate, setSelectedDate] = useState(TODAY);
  const [showCreateMenu, setShowCreateMenu] = useState(false);

  const days = getTwoWeeks(TODAY);

  const pendingPrints = prints.filter((p) => p.status !== 'submitted');
  const submittedPrints = prints.filter((p) => p.status === 'submitted');
  const favoriteCount = prints.filter((p) => p.isFavorite).length;
  const unreadCount = notifications.filter((n) => !n.read && !n.isRead).length;

  const totalCount = prints.length;
  const completionRate =
    totalCount > 0 ? Math.round((submittedPrints.length / totalCount) * 100) : 0;

  const currentDate = new Date(`${TODAY}T12:00:00`);
  const monthLabel = `${currentDate.getFullYear()}年${currentDate.getMonth() + 1}月`;

  const quickActions = [
    {
      label: '撮影',
      icon: Camera,
      bg: MAX.peachTint,
      badge: MAX.terracotta,
      action: () => navigate({ name: 'capture' }),
    },
    {
      label: '作成',
      icon: FilePlus2,
      bg: MAX.slateTint,
      badge: '#59799F',
      action: () => setShowCreateMenu(true),
    },
    {
      label: 'お気に入り',
      icon: Star,
      bg: MAX.ochreTint,
      badge: MAX.goldBadge,
      action: () => navigate({ name: 'favorites' }),
    },
    {
      label: '未提出',
      icon: Clock,
      bg: MAX.mauveTint,
      badge: MAX.mauve,
      action: () => navigate({ name: 'pending' }),
    },
  ];

  const statBadges = [
    {
      label: '未提出',
      count: pendingPrints.length,
      color: MAX.terracotta,
      onClick: () => navigate({ name: 'pending' }),
    },
    {
      label: '完了',
      count: submittedPrints.length,
      color: MAX.sage,
      onClick: () => navigate({ name: 'completed' }),
    },
    {
      label: '★',
      count: favoriteCount,
      color: MAX.goldBadge,
      onClick: () => navigate({ name: 'favorites' }),
    },
  ];

  return (
    <main
      className="min-h-full px-4 pb-12 pt-7"
      style={{
        backgroundColor: MAX.bg,
        color: MAX.ink,
        backgroundImage:
          'radial-gradient(#26334212 1px, transparent 1px)',
        backgroundSize: '14px 14px',
      }}
    >
      {/* HEADER */}
      <header
        className="mb-5 rounded-2xl border-2 px-4 py-3.5"
        style={{
          backgroundColor: MAX.slate,
          borderColor: MAX.ink,
          boxShadow: CARD_SHADOW,
        }}
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span
            className="inline-block rounded-md border-2 px-2 py-0.5 text-[10px] font-black tracking-wider"
            style={{
              backgroundColor: MAX.ochre,
              borderColor: MAX.ink,
              color: MAX.ink,
              boxShadow: `2px 2px 0px ${MAX.ink}`,
            }}
          >
            QUICKPRINT
          </span>

          <div className="flex gap-2">
            <button
              type="button"
              aria-label="検索"
              onClick={() => navigate({ name: 'search' })}
              className="flex h-8 w-8 items-center justify-center rounded-xl border-2 transition-transform active:translate-x-0.5 active:translate-y-0.5"
              style={{
                backgroundColor: MAX.card,
                borderColor: MAX.ink,
                boxShadow: SHADOW,
                color: MAX.ink,
              }}
            >
              <Search size={16} />
            </button>

            <button
              type="button"
              aria-label="通知"
              onClick={() => navigate({ name: 'notifications' })}
              className="relative flex h-8 w-8 items-center justify-center rounded-xl border-2 transition-transform active:translate-x-0.5 active:translate-y-0.5"
              style={{
                backgroundColor: MAX.card,
                borderColor: MAX.ink,
                boxShadow: SHADOW,
                color: MAX.ink,
              }}
            >
              <Bell size={16} />

              {unreadCount > 0 && (
                <span
                  className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full border px-1 text-[9px] font-black"
                  style={{
                    backgroundColor: MAX.terracotta,
                    borderColor: MAX.ink,
                    color: '#FFFFFF',
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="mb-2.5 flex items-center gap-3">
          <HeaderIllustration />

          <div
            className="min-w-0 flex-1 rounded-xl border-2 px-2.5 py-1.5"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
              boxShadow: `2px 2px 0px ${MAX.ink}`,
            }}
          >
            <div className="mb-1 flex items-center justify-between text-[10px] font-black">
              <span>達成度</span>
              <span className="tabular-nums">
                {submittedPrints.length}/{totalCount} ({completionRate}%)
              </span>
            </div>
            <div
              className="h-2.5 w-full overflow-hidden rounded-full border"
              style={{
                backgroundColor: MAX.bg,
                borderColor: MAX.ink,
              }}
            >
              <div
                className="h-full transition-all"
                style={{
                  width: `${completionRate}%`,
                  backgroundColor: MAX.sage,
                }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-1.5">
          {statBadges.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className="cursor-pointer rounded-lg border-2 px-2 py-0.5 text-[10px] font-black transition-transform hover:brightness-95 active:translate-x-0.5 active:translate-y-0.5"
              style={{
                backgroundColor: item.color,
                borderColor: MAX.ink,
                color: '#FFFFFF',
                boxShadow: `2px 2px 0px ${MAX.ink}`,
              }}
            >
              {item.label} {item.count}
            </button>
          ))}
        </div>
      </header>

      {/* CALENDAR */}
      <section
        className="mb-5 rounded-2xl border-2 p-3.5"
        style={{
          backgroundColor: MAX.card,
          borderColor: MAX.ink,
          boxShadow: `4px 4px 0px ${MAX.slate}`,
        }}
      >
        <div className="mb-3 flex items-center justify-between">
          <div
            className="rounded-md border px-2 py-1 text-[10px] font-black"
            style={{
              backgroundColor: MAX.slate,
              borderColor: MAX.ink,
              color: MAX.ink,
            }}
          >
            {monthLabel}
          </div>

          <button
            type="button"
            onClick={() => navigate({ name: 'schedule' })}
            className="flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-black"
            style={{
              backgroundColor: MAX.slateTint,
              borderColor: MAX.ink,
              color: MAX.ink,
            }}
          >
            予定表
            <ChevronRight size={12} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((d) => {
            const isSelected = d.iso === selectedDate;
            const isToday = d.iso === TODAY;

            const hasDue = prints.some(
              (p) => p.dueDate === d.iso && p.status !== 'submitted'
            );

            return (
              <button
                type="button"
                key={d.iso}
                onClick={() => setSelectedDate(d.iso)}
                aria-pressed={isSelected}
                aria-label={`${d.iso} ${d.weekday}曜日`}
                className="flex min-w-0 flex-col items-center rounded-xl border py-2 transition-all active:scale-95"
                style={{
                  backgroundColor: isSelected
                    ? MAX.terracotta
                    : isToday
                      ? MAX.ochreTint
                      : d.isSun
                        ? MAX.peachTint
                        : d.isSat
                          ? MAX.slateTint
                          : '#F7F8FA',
                  borderColor: MAX.ink,
                  color: isSelected ? '#FFFFFF' : MAX.ink,
                  boxShadow: isSelected ? `2px 2px 0px ${MAX.ink}` : 'none',
                }}
              >
                <span className="text-[9px] font-black">{d.weekday}</span>
                <span className="text-xs font-black tabular-nums">
                  {d.dayNum}
                </span>
                <span
                  className="mt-1 h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: hasDue
                      ? isSelected
                        ? '#FFFFFF'
                        : MAX.sage
                      : 'transparent',
                  }}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section className="mb-6">
        <div className="grid grid-cols-4 gap-2">
          {quickActions.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="flex min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border-2 py-3 transition-transform active:translate-x-0.5 active:translate-y-0.5"
                style={{
                  backgroundColor: item.bg,
                  borderColor: MAX.ink,
                  boxShadow: SHADOW,
                  color: MAX.ink,
                }}
              >
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl border"
                  style={{
                    backgroundColor: item.badge,
                    borderColor: MAX.ink,
                    color: '#FFFFFF',
                  }}
                >
                  <Icon size={17} strokeWidth={2.2} />
                </span>

                <span className="whitespace-nowrap text-[10px] font-black">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* FOLDERS */}
      <section
        className="rounded-2xl border-2 p-4"
        style={{
          backgroundColor: MAX.sageTint,
          borderColor: MAX.ink,
          boxShadow: `4px 4px 0px ${MAX.sage}`,
        }}
      >
        <div className="mb-3 flex items-center justify-between">
          <span
            className="rounded-md border px-2 py-1 text-[10px] font-black"
            style={{
              backgroundColor: MAX.sage,
              borderColor: MAX.ink,
              color: '#FFFFFF',
            }}
          >
            フォルダ（{folders.length}）
          </span>

          <button
            type="button"
            onClick={() => navigate({ name: 'folders' })}
            className="rounded-lg border px-2.5 py-1 text-[10px] font-black"
            style={{
              backgroundColor: MAX.slate,
              borderColor: MAX.ink,
              color: MAX.ink,
            }}
          >
            一覧へ
          </button>
        </div>

        {folders.length === 0 ? (
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2"
                style={{
                  backgroundColor: MAX.card,
                  borderColor: MAX.ink,
                }}
              >
                <FolderIcon size={19} />
              </span>

              <div className="min-w-0">
                <p className="text-xs font-black">
                  フォルダがまだありません
                </p>
                <p
                  className="mt-0.5 text-[10px] font-bold"
                  style={{ color: MAX.muted }}
                >
                  教科ごとに整理できます
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate({ name: 'folders' })}
              className="shrink-0 rounded-xl border-2 px-3 py-2 text-xs font-black transition-transform active:translate-y-0.5"
              style={{
                backgroundColor: MAX.slate,
                borderColor: MAX.ink,
                color: MAX.ink,
                boxShadow: SHADOW,
              }}
            >
              作成
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {folders.slice(0, 4).map((folder, idx) => {
              const colors = [
                MAX.slateTint,
                MAX.peachTint,
                MAX.mauveTint,
                MAX.ochreTint,
              ];

              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() =>
                    navigate({
                      name: 'folder-detail',
                      folderId: folder.id,
                    })
                  }
                  className="flex items-center justify-between rounded-xl border-2 p-3 text-left"
                  style={{
                    backgroundColor: colors[idx % colors.length],
                    borderColor: MAX.ink,
                  }}
                >
                  <span className="truncate text-xs font-black">
                    {folder.name}
                  </span>

                  <ChevronRight size={14} />
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* CREATE SELECTION MENU */}
      {showCreateMenu && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <button
            type="button"
            aria-label="閉じる"
            className="absolute inset-0 h-full w-full bg-[#263342]/45"
            onClick={() => setShowCreateMenu(false)}
          />

          <div
            className="relative z-10 w-full max-w-[430px] rounded-t-3xl border-x-2 border-t-2 p-5"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
              color: MAX.ink,
              boxShadow: `0px -4px 0px ${MAX.ink}`,
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-black">何を作成する？</p>
                <p
                  className="mt-0.5 text-[11px] font-bold"
                  style={{ color: MAX.muted }}
                >
                  フォルダかプリントを選んでね
                </p>
              </div>

              <button
                type="button"
                aria-label="閉じる"
                onClick={() => setShowCreateMenu(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl border-2"
                style={{
                  backgroundColor: MAX.bg,
                  borderColor: MAX.ink,
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowCreateMenu(false);
                  navigate({ name: 'folders' });
                }}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 py-4 text-xs font-black transition-transform active:translate-x-0.5 active:translate-y-0.5"
                style={{
                  backgroundColor: MAX.sageTint,
                  borderColor: MAX.ink,
                  boxShadow: SHADOW,
                }}
              >
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl border"
                  style={{
                    backgroundColor: MAX.sage,
                    borderColor: MAX.ink,
                    color: '#FFFFFF',
                  }}
                >
                  <FolderPlus size={18} />
                </span>
                <span>フォルダを作る</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowCreateMenu(false);
                  navigate({ name: 'create' });
                }}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 py-4 text-xs font-black transition-transform active:translate-x-0.5 active:translate-y-0.5"
                style={{
                  backgroundColor: MAX.slateTint,
                  borderColor: MAX.ink,
                  boxShadow: SHADOW,
                }}
              >
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl border"
                  style={{
                    backgroundColor: '#59799F',
                    borderColor: MAX.ink,
                    color: '#FFFFFF',
                  }}
                >
                  <FilePlus2 size={18} />
                </span>
                <span>プリントを追加</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}