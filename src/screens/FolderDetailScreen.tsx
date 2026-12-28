import { useState } from 'react';
import {
  ChevronLeft,
  Folder as FolderIcon,
  FileText,
  Calendar,
  CheckCircle2,
  Clock,
  ChevronRight,
} from 'lucide-react';
import type { Folder, Print, AppNotification, Route } from '../types';

interface Props {
  folders: Folder[];
  prints: Print[];
  notifications: AppNotification[];
  navigate: (r: Route) => void;
  goBack: () => void;
  folderId: string;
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

type FilterStatus = 'all' | 'pending' | 'submitted';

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

function formatDueDate(dateStr: string): string {
  const [, m, d] = dateStr.split('-');
  return `${Number(m)}月${Number(d)}日`;
}

export default function FolderDetailScreen({
  folders,
  prints,
  navigate,
  goBack,
  folderId,
}: Props) {
  const [filter, setFilter] = useState<FilterStatus>('all');
  const TODAY = getLocalDateString();

  const folder = folders.find((f) => f.id === folderId);
  const folderPrints = prints.filter((p) => p.folderId === folderId);

  const filteredPrints = folderPrints.filter((p) => {
    if (filter === 'submitted') return p.status === 'submitted';
    if (filter === 'pending') return p.status !== 'submitted';
    return true;
  });

  const pendingCount = folderPrints.filter((p) => p.status !== 'submitted').length;
  const submittedCount = folderPrints.filter((p) => p.status === 'submitted').length;

  if (!folder) {
    return (
      <main
        className="min-h-full px-4 pt-7 pb-12"
        style={{
          backgroundColor: MAX.bg,
          color: MAX.ink,
          backgroundImage: 'radial-gradient(#26334212 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
      >
        <div
          className="rounded-2xl border-2 p-6 text-center"
          style={{
            backgroundColor: MAX.card,
            borderColor: MAX.ink,
            boxShadow: CARD_SHADOW,
          }}
        >
          <p className="mb-4 text-sm font-black">フォルダが見つかりません</p>
          <button
            type="button"
            onClick={goBack}
            className="rounded-xl border-2 px-5 py-2.5 text-xs font-black transition-transform active:translate-x-0.5 active:translate-y-0.5"
            style={{
              backgroundColor: MAX.slate,
              borderColor: MAX.ink,
              color: MAX.ink,
              boxShadow: SHADOW,
            }}
          >
            フォルダ一覧へ戻る
          </button>
        </div>
      </main>
    );
  }

  return (
    <main
      className="min-h-full px-4 pt-7 pb-12"
      style={{
        backgroundColor: MAX.bg,
        color: MAX.ink,
        backgroundImage: 'radial-gradient(#26334212 1px, transparent 1px)',
        backgroundSize: '14px 14px',
      }}
    >
      {/* Header (HomeScreen style) */}
      <header
        className="mb-5 rounded-2xl border-2 p-4"
        style={{
          backgroundColor: MAX.slate,
          borderColor: MAX.ink,
          boxShadow: CARD_SHADOW,
        }}
      >
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            onClick={goBack}
            aria-label="フォルダ一覧へ戻る"
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 transition-transform active:translate-x-0.5 active:translate-y-0.5"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
              boxShadow: SHADOW,
              color: MAX.ink,
            }}
          >
            <ChevronLeft size={18} strokeWidth={2.4} />
          </button>

          <span
            className="rounded-md border px-2.5 py-1 text-[10px] font-black"
            style={{
              backgroundColor: MAX.slateTint,
              borderColor: MAX.ink,
              color: MAX.ink,
            }}
          >
            フォルダ（{folderPrints.length}件）
          </span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2"
              style={{
                backgroundColor: folder.color || MAX.sageTint,
                borderColor: MAX.ink,
                color: MAX.ink,
              }}
            >
              <FolderIcon size={19} strokeWidth={2.2} />
            </span>
            <h1 className="truncate text-2xl font-black tracking-tight">
              {folder.name}
            </h1>
          </div>

          <div className="flex flex-wrap justify-end gap-1.5">
            <span
              className="rounded-lg border-2 px-2 py-0.5 text-[10px] font-black"
              style={{
                backgroundColor: MAX.terracotta,
                borderColor: MAX.ink,
                color: '#FFFFFF',
              }}
            >
              未提出 {pendingCount}
            </span>
            <span
              className="rounded-lg border-2 px-2 py-0.5 text-[10px] font-black"
              style={{
                backgroundColor: MAX.sage,
                borderColor: MAX.ink,
                color: '#FFFFFF',
              }}
            >
              完了 {submittedCount}
            </span>
          </div>
        </div>
      </header>

      {/* Filter Bar Card */}
      <section
        className="mb-5 rounded-2xl border-2 p-3"
        style={{
          backgroundColor: MAX.card,
          borderColor: MAX.ink,
          boxShadow: `4px 4px 0px ${MAX.slate}`,
        }}
      >
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { key: 'all', label: `すべて (${folderPrints.length})` },
              { key: 'pending', label: `未提出 (${pendingCount})` },
              { key: 'submitted', label: `完了 (${submittedCount})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className="rounded-xl border py-2 text-[11px] font-black transition-all active:scale-95"
                style={{
                  backgroundColor: active ? MAX.terracotta : MAX.softGray,
                  borderColor: MAX.ink,
                  color: active ? '#FFFFFF' : MAX.ink,
                  boxShadow: active ? `2px 2px 0px ${MAX.ink}` : 'none',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Prints Section */}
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
            プリント一覧（{filteredPrints.length}）
          </span>
        </div>

        {filteredPrints.length === 0 ? (
          <div
            className="flex flex-col items-center rounded-2xl border-2 p-6 text-center"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
            }}
          >
            <div
              className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl border-2"
              style={{
                backgroundColor: MAX.slateTint,
                borderColor: MAX.ink,
                color: MAX.ink,
              }}
            >
              <FileText size={20} strokeWidth={2.2} />
            </div>
            <p className="text-xs font-black">プリントがありません</p>
            <p className="mt-1 text-[10px] font-bold" style={{ color: MAX.muted }}>
              下の「＋」ボタンから追加できます
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {filteredPrints.map((print, idx) => {
              const isSubmitted = print.status === 'submitted';
              const days = print.dueDate ? daysUntil(print.dueDate, TODAY) : null;
              const isUrgent = !isSubmitted && days !== null && days <= 1;
              const itemBg = [
                MAX.card,
                MAX.slateTint,
                MAX.peachTint,
                MAX.ochreTint,
              ][idx % 4];

              return (
                <button
                  key={print.id}
                  type="button"
                  onClick={() =>
                    navigate({ name: 'print-detail', printId: print.id })
                  }
                  className="flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition-transform active:translate-x-0.5 active:translate-y-0.5"
                  style={{
                    backgroundColor: itemBg,
                    borderColor: MAX.ink,
                    boxShadow: SHADOW,
                  }}
                >
                  {print.imageUrl ? (
                    <img
                      src={print.imageUrl}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-xl border-2 object-cover"
                      style={{ borderColor: MAX.ink }}
                    />
                  ) : (
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2"
                      style={{
                        backgroundColor: MAX.card,
                        borderColor: MAX.ink,
                        color: MAX.ink,
                      }}
                    >
                      <FileText size={19} strokeWidth={2.2} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-black">{print.title}</p>
                    <p
                      className="mt-1 flex items-center gap-1 text-[10px] font-bold"
                      style={{ color: MAX.muted }}
                    >
                      <Calendar size={11} />
                      <span>
                        {print.dueDate ? `期限: ${formatDueDate(print.dueDate)}` : '期限なし'}
                      </span>
                    </p>
                  </div>

                  {isSubmitted ? (
                    <span
                      className="flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-black"
                      style={{
                        backgroundColor: MAX.sage,
                        borderColor: MAX.ink,
                        color: '#FFFFFF',
                      }}
                    >
                      <CheckCircle2 size={11} />
                      完了
                    </span>
                  ) : days !== null ? (
                    <span
                      className="flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-black"
                      style={{
                        backgroundColor: isUrgent ? MAX.terracotta : MAX.ochreTint,
                        borderColor: MAX.ink,
                        color: isUrgent ? '#FFFFFF' : MAX.ink,
                      }}
                    >
                      <Clock size={11} />
                      {days < 0
                        ? '期限切れ'
                        : days === 0
                          ? '今日'
                          : days === 1
                            ? '明日'
                            : `あと${days}日`}
                    </span>
                  ) : (
                    <span
                      className="shrink-0 rounded-lg border px-2 py-1 text-[10px] font-black"
                      style={{
                        backgroundColor: MAX.card,
                        borderColor: MAX.ink,
                        color: MAX.ink,
                      }}
                    >
                      未提出
                    </span>
                  )}

                  <ChevronRight size={15} className="shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}