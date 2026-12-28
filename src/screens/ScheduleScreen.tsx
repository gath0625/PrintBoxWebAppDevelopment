import { useState } from 'react';
import { Folder as FolderIcon, CalendarCheck, FileText } from 'lucide-react';
import type { Folder, Print, AppNotification, Route } from '../types';

interface Props {
  folders: Folder[];
  prints: Print[];
  notifications: AppNotification[];
  navigate: (r: Route) => void;
  goBack: () => void;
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

  softGray: '#F7F8FA',
  muted: '#657386',
  border: '#263342',
};

const SHADOW = `3px 3px 0px ${MAX.ink}`;
const CARD_SHADOW = `4px 4px 0px ${MAX.ink}`;

const DAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'];

type SeasonKey = 'spring' | 'summer' | 'autumn' | 'winter';

interface SeasonTheme {
  accent: string;
  accentText: string;
  softTint: string;
  shadowColor: string;
  dotColor: string;
  patternImage: string;
}

const SEASON_THEMES: Record<SeasonKey, SeasonTheme> = {
  spring: {
    accent: '#C47D8B',
    accentText: '#FFFFFF',
    softTint: '#F8E8EC',
    shadowColor: MAX.sage,
    dotColor: MAX.sage,
    patternImage: 'radial-gradient(#C47D8B28 1.5px, transparent 1.5px)',
  },
  summer: {
    accent: '#6E94B8',
    accentText: '#FFFFFF',
    softTint: '#E3EEF7',
    shadowColor: MAX.slate,
    dotColor: '#4A7C6F',
    patternImage:
      'repeating-linear-gradient(-45deg, #6E94B814 0px, #6E94B814 2px, transparent 2px, transparent 10px)',
  },
  autumn: {
    accent: MAX.terracotta,
    accentText: '#FFFFFF',
    softTint: MAX.peachTint,
    shadowColor: MAX.ochre,
    dotColor: MAX.goldBadge,
    patternImage: 'radial-gradient(#B85C4924 1.5px, transparent 1.5px)',
  },
  winter: {
    accent: '#6E7FA3',
    accentText: '#FFFFFF',
    softTint: '#E7ECF5',
    shadowColor: MAX.mauve,
    dotColor: MAX.mauve,
    patternImage:
      'radial-gradient(#6E7FA330 1.5px, transparent 1.5px), radial-gradient(#A9BEDB35 1px, transparent 1px)',
  },
};

function getSeason(month1to12: number): SeasonKey {
  if (month1to12 >= 3 && month1to12 <= 5) return 'spring';
  if (month1to12 >= 6 && month1to12 <= 8) return 'summer';
  if (month1to12 >= 9 && month1to12 <= 11) return 'autumn';
  return 'winter';
}

function SeasonMotif({ season, size = 20 }: { season: SeasonKey; size?: number }) {
  if (season === 'winter') {
    // 太枠・幾何学雪だるま
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="15.5" r="5.5" fill="#FFFFFF" stroke="#263342" strokeWidth="2" />
        <circle cx="12" cy="8" r="3.8" fill="#FFFFFF" stroke="#263342" strokeWidth="2" />
        <path d="M9 4.5H15L14 2.5H10L9 4.5Z" fill="#B85C49" stroke="#263342" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="10.8" cy="7.6" r="0.8" fill="#263342" />
        <circle cx="13.2" cy="7.6" r="0.8" fill="#263342" />
        <path d="M9.2 11.2H14.8" stroke="#6E7FA3" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (season === 'spring') {
    // 幾何学さくら
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <g stroke="#263342" strokeWidth="1.8" fill="#F8E8EC">
          <circle cx="12" cy="6.5" r="3.2" />
          <circle cx="17.2" cy="10.3" r="3.2" />
          <circle cx="15.2" cy="16.4" r="3.2" />
          <circle cx="8.8" cy="16.4" r="3.2" />
          <circle cx="6.8" cy="10.3" r="3.2" />
        </g>
        <circle cx="12" cy="12" r="2.4" fill="#C47D8B" stroke="#263342" strokeWidth="1.6" />
      </svg>
    );
  }

  if (season === 'summer') {
    // ミニマル太陽
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" fill="#E8CD83" stroke="#263342" strokeWidth="2" />
        <g stroke="#263342" strokeWidth="2" strokeLinecap="round">
          <path d="M12 3V5" />
          <path d="M12 19V21" />
          <path d="M3 12H5" />
          <path d="M19 12H21" />
          <path d="M5.6 5.6L7 7" />
          <path d="M17 17L18.4 18.4" />
          <path d="M18.4 5.6L17 7" />
          <path d="M7 17L5.6 18.4" />
        </g>
      </svg>
    );
  }

  // 秋：幾何学リーフ
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3L14.5 8L19.5 7.5L16.5 12L19.5 15.5L14 15.5L12 18.5L10 15.5L4.5 15.5L7.5 12L4.5 7.5L9.5 8L12 3Z"
        fill="#B85C49"
        stroke="#263342"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M12 18.5V21.5" stroke="#263342" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function getLocalDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function daysUntil(dateStr: string, todayStr: string): number {
  const a = new Date(`${dateStr}T12:00:00`).getTime();
  const b = new Date(`${todayStr}T12:00:00`).getTime();
  return Math.round((a - b) / 86400000);
}

export default function ScheduleScreen({ folders, prints, navigate }: Props) {
  const TODAY = getLocalDateString();
  const todayDate = new Date(`${TODAY}T12:00:00`);
  const [viewYear, setViewYear] = useState(todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayDate.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(TODAY);

  const seasonKey = getSeason(viewMonth + 1);
  const season = SEASON_THEMES[seasonKey];

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  const firstDay = new Date(viewYear, viewMonth, 1);
  const lastDay = new Date(viewYear, viewMonth + 1, 0);
  const startPad = firstDay.getDay();
  const totalCells = startPad + lastDay.getDate();
  const rows = Math.ceil(totalCells / 7);

  const deadlineDates = new Set(
    prints.filter((p) => p.dueDate && p.status !== 'submitted').map((p) => p.dueDate!)
  );

  const selectedPrints = prints.filter(
    (p) => p.dueDate === selectedDate && p.status !== 'submitted'
  );

  function fmtShort(dateStr: string): string {
    const [, m, d] = dateStr.split('-');
    return `${Number(m)}月${Number(d)}日`;
  }

  const upcomingPrints = prints
    .filter((p) => p.dueDate && p.status !== 'submitted')
    .sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : 1))
    .slice(0, 5);

  return (
    <div
      className="min-h-full px-4 pb-12 pt-7"
      style={{
        backgroundColor: MAX.bg,
        color: MAX.ink,
        backgroundImage: 'radial-gradient(#26334212 1px, transparent 1px)',
        backgroundSize: '14px 14px',
      }}
    >
      {/* Header Banner */}
      <header
        className="mb-5 rounded-2xl border-2 p-4"
        style={{
          backgroundColor: MAX.slate,
          borderColor: MAX.ink,
          boxShadow: CARD_SHADOW,
        }}
      >
        <div className="mb-1 flex items-center justify-between">
          <span
            className="rounded-md border px-2 py-0.5 text-[10px] font-black"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
              color: MAX.ink,
            }}
          >
            カレンダー管理
          </span>
          <span className="text-[11px] font-bold" style={{ color: MAX.ink }}>
            期限を確認する
          </span>
        </div>
        <h1 className="text-3xl font-black tracking-tight">予定</h1>
      </header>

      {/* Calendar */}
      <section
        className="relative mb-5 overflow-hidden rounded-2xl border-2 p-4 transition-colors"
        style={{
          backgroundColor: MAX.card,
          borderColor: MAX.ink,
          boxShadow: `4px 4px 0px ${season.shadowColor}`,
          backgroundImage: season.patternImage,
          backgroundSize: '16px 16px',
        }}
      >
        {/* Month nav */}
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="前の月へ"
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 text-lg font-black transition-transform active:translate-x-0.5 active:translate-y-0.5"
            style={{
              backgroundColor: season.softTint,
              borderColor: MAX.ink,
              boxShadow: `2px 2px 0px ${MAX.ink}`,
            }}
          >
            ‹
          </button>

          <div className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl border-2"
              style={{
                backgroundColor: season.softTint,
                borderColor: MAX.ink,
                boxShadow: `2px 2px 0px ${MAX.ink}`,
              }}
            >
              <SeasonMotif season={seasonKey} size={18} />
            </span>
            <span
              className="rounded-lg border-2 px-3 py-1 text-xs font-black"
              style={{
                backgroundColor: season.softTint,
                borderColor: MAX.ink,
                color: MAX.ink,
              }}
            >
              {viewYear}年{viewMonth + 1}月
            </span>
          </div>

          <button
            type="button"
            onClick={nextMonth}
            aria-label="次の月へ"
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 text-lg font-black transition-transform active:translate-x-0.5 active:translate-y-0.5"
            style={{
              backgroundColor: season.softTint,
              borderColor: MAX.ink,
              boxShadow: `2px 2px 0px ${MAX.ink}`,
            }}
          >
            ›
          </button>
        </div>

        {/* Day headers */}
        <div className="mb-1.5 grid grid-cols-7">
          {DAY_LABELS.map((d, i) => (
            <div
              key={d}
              className="py-1 text-center text-[11px] font-black"
              style={{
                color: i === 0 ? MAX.terracotta : i === 6 ? '#4A6B94' : MAX.muted,
              }}
            >
              {d}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: rows * 7 }, (_, i) => {
            const dayNum = i - startPad + 1;
            if (dayNum < 1 || dayNum > lastDay.getDate()) {
              return <div key={i} />;
            }
            const ds = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const isToday = ds === TODAY;
            const isSelected = ds === selectedDate;
            const hasDeadline = deadlineDates.has(ds);
            const col = i % 7;
            const isSun = col === 0;
            const isSat = col === 6;

            return (
              <div key={i} className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setSelectedDate(ds)}
                  className="flex w-full flex-col items-center rounded-xl border py-1.5 transition-transform active:scale-95"
                  style={{
                    backgroundColor: isSelected
                      ? season.accent
                      : isToday
                        ? MAX.ochreTint
                        : isSun
                          ? MAX.peachTint
                          : isSat
                            ? MAX.slateTint
                            : MAX.card,
                    borderColor: MAX.ink,
                    color: isSelected ? season.accentText : MAX.ink,
                    boxShadow: isSelected ? `2px 2px 0px ${MAX.ink}` : 'none',
                  }}
                >
                  <span className="text-xs font-black tabular-nums leading-tight">
                    {dayNum}
                  </span>
                  <span
                    className="mt-1 h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: hasDeadline
                        ? isSelected
                          ? season.accentText
                          : season.dotColor
                        : 'transparent',
                    }}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Selected day prints */}
      <section className="mb-5">
        <div className="mb-2.5 flex items-center justify-between px-1">
          <span
            className="rounded-md border px-2.5 py-1 text-[11px] font-black"
            style={{
              backgroundColor: MAX.terracotta,
              borderColor: MAX.ink,
              color: MAX.card,
            }}
          >
            {fmtShort(selectedDate)} の提出物
          </span>
        </div>

        {selectedPrints.length === 0 ? (
          <div
            className="flex flex-col items-center rounded-2xl border-2 p-7 text-center"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
              boxShadow: `4px 4px 0px ${MAX.terracotta}`,
            }}
          >
            <div
              className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl border-2"
              style={{
                backgroundColor: MAX.sageTint,
                borderColor: MAX.ink,
                color: MAX.sage,
              }}
            >
              <CalendarCheck size={22} strokeWidth={2.2} />
            </div>
            <p className="text-sm font-black">この日の提出物はありません</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {selectedPrints.map((print) => {
              const folder = folders.find((f) => f.id === print.folderId);
              const days = daysUntil(print.dueDate!, TODAY);
              const isUrgent = days <= 1;

              return (
                <button
                  type="button"
                  key={print.id}
                  onClick={() => navigate({ name: 'print-detail', printId: print.id })}
                  className="flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left transition-transform active:translate-x-0.5 active:translate-y-0.5"
                  style={{
                    backgroundColor: MAX.card,
                    borderColor: MAX.ink,
                    boxShadow: SHADOW,
                  }}
                >
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2"
                    style={{
                      backgroundColor: MAX.slateTint,
                      borderColor: MAX.ink,
                    }}
                  >
                    <FileText size={20} strokeWidth={2.2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-black">{print.title}</p>
                    <p
                      className="mt-0.5 flex items-center gap-1 text-xs font-bold"
                      style={{ color: MAX.muted }}
                    >
                      <FolderIcon size={12} />
                      <span>{folder?.name || '未分類'}</span>
                    </p>
                  </div>
                  <div
                    className="shrink-0 rounded-md border px-2.5 py-1 text-[11px] font-black"
                    style={{
                      backgroundColor: isUrgent ? MAX.terracotta : MAX.ochreTint,
                      borderColor: MAX.ink,
                      color: isUrgent ? MAX.card : MAX.ink,
                    }}
                  >
                    {days < 0
                      ? '期限切れ'
                      : days === 0
                        ? '今日'
                        : days === 1
                          ? '明日'
                          : `あと${days}日`}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Upcoming deadlines summary */}
      <section>
        <div className="mb-2.5 flex items-center justify-between px-1">
          <span
            className="rounded-md border px-2.5 py-1 text-[11px] font-black"
            style={{
              backgroundColor: MAX.sage,
              borderColor: MAX.ink,
              color: MAX.card,
            }}
          >
            今後の期限
          </span>
        </div>

        <div
          className="rounded-2xl border-2 p-4"
          style={{
            backgroundColor: MAX.card,
            borderColor: MAX.ink,
            boxShadow: `4px 4px 0px ${MAX.sage}`,
          }}
        >
          {upcomingPrints.map((print) => {
            const folder = folders.find((f) => f.id === print.folderId);
            const days = daysUntil(print.dueDate!, TODAY);
            const [, m, dayStr] = print.dueDate!.split('-');

            return (
              <button
                type="button"
                key={print.id}
                onClick={() => navigate({ name: 'print-detail', printId: print.id })}
                className="flex w-full items-center gap-3 border-b-2 py-3 text-left transition-opacity last:border-b-0 active:opacity-75"
                style={{ borderColor: MAX.softGray }}
              >
                <div
                  className="w-11 shrink-0 rounded-xl border-2 py-1 text-center"
                  style={{
                    backgroundColor: MAX.ochreTint,
                    borderColor: MAX.ink,
                  }}
                >
                  <p className="text-base font-black leading-none tabular-nums">
                    {Number(dayStr)}
                  </p>
                  <p
                    className="mt-0.5 text-[10px] font-black"
                    style={{ color: MAX.muted }}
                  >
                    {Number(m)}月
                  </p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black">{print.title}</p>
                  <p
                    className="flex items-center gap-1 text-xs font-bold"
                    style={{ color: MAX.muted }}
                  >
                    <FolderIcon size={12} />
                    <span>{folder?.name || '未分類'}</span>
                  </p>
                </div>
                <span
                  className="shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-black"
                  style={{
                    backgroundColor: days <= 3 ? MAX.terracotta : MAX.slateTint,
                    borderColor: MAX.ink,
                    color: days <= 3 ? MAX.card : MAX.ink,
                  }}
                >
                  {days < 0 ? '超過' : days === 0 ? '今日' : `あと${days}日`}
                </span>
              </button>
            );
          })}
          {upcomingPrints.length === 0 && (
            <p
              className="py-4 text-center text-sm font-bold"
              style={{ color: MAX.muted }}
            >
              期限のあるプリントはありません
            </p>
          )}
        </div>
      </section>
    </div>
  );
}