import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Star,
  Clock,
  CheckCircle2,
  FileText,
  ChevronRight,
  Search,
  X,
} from 'lucide-react';
import type { Folder, Print, AppNotification, Route } from '../types';

interface Props {
  folders: Folder[];
  prints: Print[];
  notifications: AppNotification[];
  navigate: (r: Route) => void;
  goBack: () => void;
  initialFavorite?: boolean;
  initialStatus?: 'all' | 'pending' | 'submitted' | 'overdue';
}

const MAX = {
  bg: '#F2F4F7',
  card: '#FFFFFF',
  ink: '#263342',
  muted: '#657386',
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
};

const SHADOW = `3px 3px 0px ${MAX.ink}`;

export default function SearchScreen({
  folders,
  prints,
  navigate,
  goBack,
  initialFavorite = false,
  initialStatus = 'all',
}: Props) {
  const [query, setQuery] = useState('');
  const [filterFavorite, setFilterFavorite] = useState(initialFavorite);
  const [filterStatus, setFilterStatus] = useState<
    'all' | 'pending' | 'submitted' | 'overdue'
  >(initialStatus);

  useEffect(() => {
    setFilterFavorite(initialFavorite);
    setFilterStatus(initialStatus);
  }, [initialFavorite, initialStatus]);

  const isFavoriteMode = initialFavorite;
  const isPendingMode = !initialFavorite && initialStatus === 'pending';
  const isCompletedMode = !initialFavorite && initialStatus === 'submitted';
  const isQuickListMode = isFavoriteMode || isPendingMode || isCompletedMode;

  const list = prints.filter((p) => {
    if (isFavoriteMode) return p.isFavorite;
    if (isPendingMode) return p.status !== 'submitted';
    if (isCompletedMode) return p.status === 'submitted';

    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.subject.toLowerCase().includes(q) ||
      (p.memo ?? '').toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q));

    const matchFav = !filterFavorite || p.isFavorite;
    const matchStatus =
      filterStatus === 'all' ? true : p.status === filterStatus;

    return matchQuery && matchFav && matchStatus;
  });

  if (isQuickListMode) {
    const title = isFavoriteMode
      ? 'お気に入り'
      : isCompletedMode
        ? '完了'
        : '未提出';
    const accent = isFavoriteMode
      ? MAX.goldBadge
      : isCompletedMode
        ? MAX.sage
        : MAX.mauve;
    const tint = isFavoriteMode
      ? MAX.ochreTint
      : isCompletedMode
        ? MAX.sageTint
        : MAX.mauveTint;
    const emptyText = isFavoriteMode
      ? 'お気に入りのプリントはありません'
      : isCompletedMode
        ? '完了したプリントはありません'
        : '未提出のプリントはありません';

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
        <button
          type="button"
          onClick={goBack}
          className="mb-4 inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-black transition-transform active:translate-y-0.5"
          style={{
            backgroundColor: MAX.card,
            borderColor: MAX.ink,
            boxShadow: SHADOW,
          }}
        >
          <ArrowLeft size={15} />
          戻る
        </button>

        <header
          className="mb-5 rounded-2xl border-2 p-4"
          style={{
            backgroundColor: tint,
            borderColor: MAX.ink,
            boxShadow: `4px 4px 0px ${MAX.ink}`,
          }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2"
              style={{
                backgroundColor: accent,
                borderColor: MAX.ink,
                color: '#FFFFFF',
              }}
            >
              {isFavoriteMode ? (
                <Star size={19} />
              ) : isCompletedMode ? (
                <CheckCircle2 size={19} />
              ) : (
                <Clock size={19} />
              )}
            </span>
            <div>
              <h1 className="text-2xl font-black">{title}</h1>
              <p
                className="text-xs font-bold"
                style={{ color: MAX.muted }}
              >
                {list.length}件のプリント
              </p>
            </div>
          </div>
        </header>

        {list.length === 0 ? (
          <div
            className="rounded-2xl border-2 p-8 text-center"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
              boxShadow: SHADOW,
            }}
          >
            <FileText
              size={28}
              className="mx-auto mb-2"
              style={{ color: accent }}
            />
            <p className="text-sm font-black">{emptyText}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {list.map((p) => {
              const folder = folders.find((f) => f.id === p.folderId);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() =>
                    navigate({ name: 'print-detail', printId: p.id })
                  }
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 p-3.5 text-left transition-transform active:translate-x-0.5 active:translate-y-0.5"
                  style={{
                    backgroundColor: MAX.card,
                    borderColor: MAX.ink,
                    boxShadow: SHADOW,
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-black">{p.title}</p>
                    <p
                      className="mt-0.5 truncate text-xs font-bold"
                      style={{ color: MAX.muted }}
                    >
                      {p.subject || folder?.name || '教科未設定'}
                      {p.dueDate ? ` · 期限 ${p.dueDate}` : ''}
                    </p>
                  </div>

                  <span
                    className="rounded-lg border px-2 py-0.5 text-[10px] font-black"
                    style={{
                      backgroundColor:
                        p.status === 'submitted'
                          ? MAX.sageTint
                          : MAX.peachTint,
                      borderColor: MAX.ink,
                    }}
                  >
                    {p.status === 'submitted' ? '完了' : '未提出'}
                  </span>

                  <ChevronRight size={16} />
                </button>
              );
            })}
          </div>
        )}
      </main>
    );
  }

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
      <button
        type="button"
        onClick={goBack}
        className="mb-4 inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-black transition-transform active:translate-y-0.5"
        style={{
          backgroundColor: MAX.card,
          borderColor: MAX.ink,
          boxShadow: SHADOW,
        }}
      >
        <ArrowLeft size={15} />
        戻る
      </button>

      <header
        className="mb-4 rounded-2xl border-2 p-4"
        style={{
          backgroundColor: MAX.slate,
          borderColor: MAX.ink,
          boxShadow: `4px 4px 0px ${MAX.ink}`,
        }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl border-2"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
            }}
          >
            <Search size={18} />
          </span>
          <div>
            <h1 className="text-2xl font-black">プリントを検索</h1>
            <p
              className="text-xs font-bold"
              style={{ color: MAX.ink }}
            >
              {list.length}件ヒット
            </p>
          </div>
        </div>
      </header>

      <div className="relative mb-3">
        <Search
          size={17}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
          style={{ color: MAX.muted }}
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="タイトル、教科、メモ、タグ..."
          className="w-full rounded-2xl border-2 py-3 pl-10 pr-10 text-xs font-bold outline-none"
          style={{
            backgroundColor: MAX.card,
            borderColor: MAX.ink,
            color: MAX.ink,
            boxShadow: SHADOW,
          }}
        />
        {query && (
          <button
            type="button"
            aria-label="クリア"
            onClick={() => setQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg border p-1"
            style={{
              backgroundColor: MAX.bg,
              borderColor: MAX.ink,
            }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {(['all', 'pending', 'submitted', 'overdue'] as const).map((st) => {
          const selected = filterStatus === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className="rounded-xl border-2 px-3 py-1.5 text-[11px] font-black transition-transform active:translate-y-0.5"
              style={{
                backgroundColor: selected ? MAX.terracotta : MAX.card,
                color: selected ? '#FFFFFF' : MAX.ink,
                borderColor: MAX.ink,
                boxShadow: selected ? SHADOW : 'none',
              }}
            >
              {st === 'all'
                ? 'すべて'
                : st === 'pending'
                  ? '未提出'
                  : st === 'submitted'
                    ? '提出済み'
                    : '期限切れ'}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setFilterFavorite((v) => !v)}
          className="rounded-xl border-2 px-3 py-1.5 text-[11px] font-black transition-transform active:translate-y-0.5"
          style={{
            backgroundColor: filterFavorite ? MAX.ochre : MAX.card,
            color: MAX.ink,
            borderColor: MAX.ink,
            boxShadow: filterFavorite ? SHADOW : 'none',
          }}
        >
          ★ お気に入り
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        {list.map((p) => {
          const folder = folders.find((f) => f.id === p.folderId);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() =>
                navigate({ name: 'print-detail', printId: p.id })
              }
              className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 p-3.5 text-left transition-transform active:translate-x-0.5 active:translate-y-0.5"
              style={{
                backgroundColor: MAX.card,
                borderColor: MAX.ink,
                boxShadow: SHADOW,
              }}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-black">{p.title}</p>
                <p
                  className="mt-0.5 truncate text-xs font-bold"
                  style={{ color: MAX.muted }}
                >
                  {p.subject || folder?.name || '教科未設定'}
                  {p.dueDate ? ` · 期限 ${p.dueDate}` : ''}
                </p>
              </div>
              <ChevronRight size={16} />
            </button>
          );
        })}
      </div>
    </main>
  );
}