import {
  ArrowLeft,
  Bell,
  CheckCheck,
  ChevronRight,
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
  goBack: () => void;
  onMarkRead?: (id: string) => void;
  onMarkAllRead?: () => void;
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

type NotiExtra = AppNotification & {
  message?: string;
  description?: string;
  subject?: string;
  dueLabel?: string;
  badge?: string;
  date?: string;
};

function getTitle(n: NotiExtra, prints: Print[]) {
  if (n.title?.trim()) return n.title.trim();
  if (n.subject?.trim()) return n.subject.trim();
  if (n.printId) {
    const p = prints.find((item) => item.id === n.printId);
    if (p?.title) return p.title;
  }
  return 'プリントのお知らせ';
}

function getBody(n: NotiExtra, prints: Print[]) {
  if (n.body?.trim()) return n.body.trim();
  if (n.message?.trim()) return n.message.trim();
  if (n.description?.trim()) return n.description.trim();
  if (n.printId) {
    const p = prints.find((item) => item.id === n.printId);
    if (p) {
      const parts = [p.subject, p.dueDate ? `期限: ${p.dueDate}` : ''].filter(
        Boolean
      );
      if (parts.length > 0) return parts.join(' · ');
    }
  }
  return n.date ? `日時: ${n.date}` : '';
}

function getBadgeStyle(n: NotiExtra) {
  const text = `${n.badge ?? ''} ${n.dueLabel ?? ''} ${n.title ?? ''} ${n.body ?? ''}`;
  if (text.includes('期限切れ') || text.includes('過ぎ')) {
    return { label: '期限切れ', bg: MAX.peachTint, color: MAX.terracotta };
  }
  if (text.includes('明日') || text.includes('今日')) {
    return { label: '明日', bg: MAX.ochreTint, color: MAX.goldBadge };
  }
  if (text.includes('3日') || text.includes('以内')) {
    return { label: '3日以内', bg: MAX.slateTint, color: '#47658A' };
  }
  if (n.badge?.trim() || n.dueLabel?.trim()) {
    return {
      label: (n.badge || n.dueLabel)!.trim(),
      bg: MAX.sageTint,
      color: MAX.sage,
    };
  }
  return null;
}

export default function NotificationsScreen({
  prints,
  notifications,
  navigate,
  goBack,
  onMarkRead,
  onMarkAllRead,
}: Props) {
  const isUnread = (n: AppNotification) => !n.read && !n.isRead;
  const unreadList = notifications.filter(isUnread);
  const readList = notifications.filter((n) => !isUnread(n));

  function handleItemClick(n: AppNotification) {
    onMarkRead?.(n.id);
    if (n.printId) {
      const target = prints.find((p) => p.id === n.printId);
      if (target) {
        navigate({ name: 'print-detail', printId: target.id });
      }
    }
  }

  function renderCard(raw: AppNotification, unread: boolean) {
    const n = raw as NotiExtra;
    const title = getTitle(n, prints);
    const body = getBody(n, prints);
    const badge = getBadgeStyle(n);

    return (
      <button
        key={n.id}
        type="button"
        onClick={() => handleItemClick(n)}
        className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 p-3.5 text-left transition-transform active:translate-x-0.5 active:translate-y-0.5 ${
          unread ? '' : 'opacity-85'
        }`}
        style={{
          backgroundColor: unread ? MAX.card : MAX.bg,
          borderColor: MAX.ink,
          boxShadow: unread ? SHADOW : `2px 2px 0px ${MAX.ink}`,
        }}
      >
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <span
            className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border"
            style={{
              backgroundColor: unread ? MAX.peachTint : MAX.slateTint,
              borderColor: MAX.ink,
              color: unread ? MAX.terracotta : MAX.muted,
            }}
          >
            <Bell size={14} />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              {unread && (
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: MAX.terracotta }}
                />
              )}
              <p className="truncate text-sm font-black">{title}</p>
            </div>

            {body && (
              <p
                className="mt-1 text-xs font-bold leading-relaxed"
                style={{ color: MAX.muted }}
              >
                {body}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {badge && (
            <span
              className="rounded-lg border px-2 py-0.5 text-[10px] font-black"
              style={{
                backgroundColor: badge.bg,
                borderColor: MAX.ink,
                color: badge.color,
              }}
            >
              {badge.label}
            </span>
          )}
          {n.printId && <ChevronRight size={16} />}
        </div>
      </button>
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
      <div className="mb-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-black transition-transform active:translate-y-0.5"
          style={{
            backgroundColor: MAX.card,
            borderColor: MAX.ink,
            boxShadow: SHADOW,
          }}
        >
          <ArrowLeft size={15} />
          戻る
        </button>

        {unreadList.length > 0 && onMarkAllRead && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-black transition-transform active:translate-y-0.5"
            style={{
              backgroundColor: MAX.ochreTint,
              borderColor: MAX.ink,
              boxShadow: SHADOW,
            }}
          >
            <CheckCheck size={14} />
            すべて既読
          </button>
        )}
      </div>

      <header
        className="mb-5 rounded-2xl border-2 p-4"
        style={{
          backgroundColor: MAX.slate,
          borderColor: MAX.ink,
          boxShadow: `4px 4px 0px ${MAX.ink}`,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2"
              style={{
                backgroundColor: MAX.card,
                borderColor: MAX.ink,
              }}
            >
              <Bell size={18} />
            </span>
            <div>
              <h1 className="text-2xl font-black">通知</h1>
              <p className="text-xs font-bold">
                未読 {unreadList.length}件 · 全{notifications.length}件
              </p>
            </div>
          </div>

          <span
            className="rounded-lg border-2 px-2.5 py-1 text-[10px] font-black"
            style={{
              backgroundColor: MAX.terracotta,
              borderColor: MAX.ink,
              color: '#FFFFFF',
            }}
          >
            未読 {unreadList.length}
          </span>
        </div>
      </header>

      {notifications.length === 0 ? (
        <div
          className="rounded-2xl border-2 p-8 text-center"
          style={{
            backgroundColor: MAX.card,
            borderColor: MAX.ink,
            boxShadow: SHADOW,
          }}
        >
          <Bell
            size={28}
            className="mx-auto mb-2"
            style={{ color: MAX.muted }}
          />
          <p className="text-sm font-black">通知はありません</p>
          <p
            className="mt-1 text-xs font-bold"
            style={{ color: MAX.muted }}
          >
            提出期限のお知らせなどがここに表示されます
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {unreadList.length > 0 && (
            <section>
              <span
                className="mb-2.5 inline-block rounded-md border px-2 py-0.5 text-[10px] font-black"
                style={{
                  backgroundColor: MAX.terracotta,
                  borderColor: MAX.ink,
                  color: '#FFFFFF',
                }}
              >
                未読（{unreadList.length}）
              </span>

              <div className="flex flex-col gap-2.5">
                {unreadList.map((n) => renderCard(n, true))}
              </div>
            </section>
          )}

          {readList.length > 0 && (
            <section>
              <span
                className="mb-2.5 inline-block rounded-md border px-2 py-0.5 text-[10px] font-black"
                style={{
                  backgroundColor: MAX.slateTint,
                  borderColor: MAX.ink,
                  color: MAX.ink,
                }}
              >
                既読（{readList.length}）
              </span>

              <div className="flex flex-col gap-2.5">
                {readList.map((n) => renderCard(n, false))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}