import { useState } from 'react';
import {
  ChevronLeft,
  Star,
  FileText,
  Clock,
  Check,
  Pencil,
  Trash2,
  X,
  Bell,
} from 'lucide-react';
import type { Folder, Print, AppNotification, Route } from '../types';

interface Props {
  printId: string;
  folders: Folder[];
  prints: Print[];
  notifications: AppNotification[];
  navigate: (r: Route) => void;
  goBack: () => void;
  onUpdate: (print: Print) => void;
  onDelete: (id: string) => void;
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

const DAY_OPTIONS = [
  { label: '当日', days: 0 },
  { label: '1日前', days: 1 },
  { label: '3日前', days: 3 },
  { label: '1週間前', days: 7 },
] as const;

function fmtDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

function getNotifyDateStr(dueDate: string, daysBefore: number): string {
  const parts = dueDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dueDate;
  const d = new Date(parts[0], parts[1] - 1, parts[2] - daysBefore);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(dateStr);
  dueDate.setHours(0, 0, 0, 0);

  return Math.ceil(
    (dueDate.getTime() - today.getTime()) / 86400000
  );
}

export default function PrintDetailScreen({
  printId,
  folders,
  prints,
  goBack,
  onUpdate,
  onDelete,
}: Props) {
  const print = prints.find((p) => p.id === printId);

  const [imgIdx, setImgIdx] = useState(0);
  const [showEdit, setShowEdit] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editFolderId, setEditFolderId] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editDueTime, setEditDueTime] = useState('');
  const [editMemo, setEditMemo] = useState('');

  if (!print) return null;

  const folder = folders.find((f) => f.id === print.folderId);
  const days = print.dueDate ? daysUntil(print.dueDate) : null;
  const currentImage = print.imageUrls[imgIdx];
  const daysBefore = print.notificationDaysBefore ?? 0;
  const notifyTime = print.notificationTime ?? '18:00';

  function openEdit() {
    setEditTitle(print!.title);
    setEditFolderId(print!.folderId);
    setEditDueDate(print!.dueDate ?? '');
    setEditDueTime(print!.dueTime ?? '');
    setEditMemo(print!.memo ?? '');
    setShowEdit(true);
  }

  function saveEdit() {
    const updated: Print = {
      ...print!,
      title: editTitle.trim() || print!.title,
      folderId: editFolderId,
      subject:
        folders.find((f) => f.id === editFolderId)?.name ??
        print!.subject,
      dueDate: editDueDate || undefined,
      dueTime: editDueTime || undefined,
      memo: editMemo.trim(),
    };

    onUpdate(updated);
    setShowEdit(false);
  }

  function toggleFavorite() {
    onUpdate({
      ...print!,
      isFavorite: !print!.isFavorite,
    });
  }

  function markSubmitted() {
    onUpdate({
      ...print!,
      status:
        print!.status === 'submitted' ? 'pending' : 'submitted',
    });
  }

  function handleDelete() {
    if (confirm('このプリントを削除しますか？')) {
      onDelete(print!.id);
    }
  }

  const isOverdue =
    print.status === 'overdue' ||
    (days !== null && days < 0);

  const statusLabel =
    print.status === 'submitted'
      ? '提出済み'
      : isOverdue
        ? '期限切れ'
        : '未提出';

  const statusStyle =
    print.status === 'submitted'
      ? { bg: MAX.sage, text: MAX.card }
      : isOverdue
        ? { bg: MAX.terracotta, text: MAX.card }
        : { bg: MAX.ochreTint, text: MAX.ink };

  return (
    <div
      className="min-h-full pb-12"
      style={{
        backgroundColor: MAX.bg,
        color: MAX.ink,
        backgroundImage: 'radial-gradient(#26334212 1px, transparent 1px)',
        backgroundSize: '14px 14px',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 pb-4 pt-7">
        <button
          type="button"
          onClick={goBack}
          className="flex items-center gap-1 rounded-xl border-2 px-3 py-2 text-xs font-black transition-transform active:translate-x-0.5 active:translate-y-0.5"
          style={{
            backgroundColor: MAX.card,
            borderColor: MAX.ink,
            color: MAX.ink,
            boxShadow: SHADOW,
          }}
        >
          <ChevronLeft size={16} strokeWidth={2.5} />
          戻る
        </button>

        <button
          type="button"
          onClick={toggleFavorite}
          className="flex h-10 w-10 items-center justify-center rounded-xl border-2 transition-transform active:translate-x-0.5 active:translate-y-0.5"
          style={{
            backgroundColor: print.isFavorite ? MAX.ochre : MAX.card,
            borderColor: MAX.ink,
            color: MAX.ink,
            boxShadow: SHADOW,
          }}
          aria-label="お気に入り切り替え"
        >
          <Star
            size={18}
            strokeWidth={2.3}
            fill={print.isFavorite ? MAX.ink : 'none'}
          />
        </button>
      </div>

      {/* Image */}
      <div
        className="relative mx-4 mb-5 overflow-hidden rounded-2xl border-2"
        style={{
          height: 220,
          backgroundColor: MAX.card,
          borderColor: MAX.ink,
          boxShadow: CARD_SHADOW,
        }}
      >
        {currentImage ? (
          currentImage.startsWith('#') ? (
            <div
              className="flex h-full w-full items-center justify-center"
              style={{ backgroundColor: MAX.sageTint }}
            >
              <div
                className="flex h-20 w-20 items-center justify-center rounded-2xl border-2"
                style={{
                  backgroundColor: MAX.card,
                  borderColor: MAX.ink,
                  color: MAX.ink,
                }}
              >
                <FileText size={36} strokeWidth={2.1} />
              </div>
            </div>
          ) : (
            <img
              src={currentImage}
              alt={print.title}
              className="h-full w-full object-contain"
            />
          )
        ) : (
          <div
            className="flex h-full flex-col items-center justify-center gap-2.5"
            style={{ backgroundColor: MAX.slateTint }}
          >
            <div
              className="flex h-16 w-16 items-center justify-center rounded-2xl border-2"
              style={{
                backgroundColor: MAX.card,
                borderColor: MAX.ink,
                color: MAX.ink,
              }}
            >
              <FileText size={28} strokeWidth={2.1} />
            </div>
            <p className="text-xs font-black" style={{ color: MAX.muted }}>
              プリント画像なし
            </p>
          </div>
        )}

        {print.imageUrls.length > 1 && (
          <>
            <span
              className="absolute right-3 top-3 rounded-lg border px-2.5 py-1 text-[11px] font-black"
              style={{
                backgroundColor: MAX.card,
                borderColor: MAX.ink,
                color: MAX.ink,
              }}
            >
              {imgIdx + 1} / {print.imageUrls.length}
            </span>

            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
              {print.imageUrls.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`${i + 1}枚目の画像`}
                  onClick={() => setImgIdx(i)}
                  className="h-2.5 rounded-full border transition-all"
                  style={{
                    width: i === imgIdx ? 22 : 10,
                    backgroundColor:
                      i === imgIdx ? MAX.terracotta : MAX.card,
                    borderColor: MAX.ink,
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="space-y-4 px-4">
        {/* Title */}
        <section
          className="rounded-2xl border-2 p-4"
          style={{
            backgroundColor: MAX.card,
            borderColor: MAX.ink,
            boxShadow: CARD_SHADOW,
          }}
        >
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span
              className="rounded-lg border px-2.5 py-0.5 text-[11px] font-black"
              style={{
                backgroundColor: statusStyle.bg,
                borderColor: MAX.ink,
                color: statusStyle.text,
              }}
            >
              {statusLabel}
            </span>

            {folder && (
              <span
                className="rounded-lg border px-2.5 py-0.5 text-[11px] font-black"
                style={{
                  backgroundColor: MAX.slateTint,
                  borderColor: MAX.ink,
                  color: MAX.ink,
                }}
              >
                {folder.name}
              </span>
            )}
          </div>

          <h1 className="break-words text-xl font-black leading-snug">
            {print.title}
          </h1>

          <div
            className="mt-4 flex items-center justify-between border-t-2 pt-3"
            style={{ borderColor: MAX.softGray }}
          >
            <span className="text-xs font-bold" style={{ color: MAX.muted }}>
              登録日
            </span>
            <span className="text-xs font-black">
              {fmtDate(print.createdAt)}
            </span>
          </div>
        </section>

        {/* Deadline */}
        {print.dueDate && (
          <section
            className="rounded-2xl border-2 p-4"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
              boxShadow: CARD_SHADOW,
            }}
          >
            <p className="mb-2 text-xs font-black" style={{ color: MAX.muted }}>
              提出期限
            </p>

            <p className="text-lg font-black">
              {fmtDate(print.dueDate)}
            </p>

            {print.dueTime && (
              <p
                className="mt-1 flex items-center gap-1.5 text-xs font-bold"
                style={{ color: MAX.muted }}
              >
                <Clock size={13} strokeWidth={2.2} />
                <span>{print.dueTime}</span>
              </p>
            )}

            {days !== null && print.status !== 'submitted' && (
              <div
                className="mt-3.5 rounded-xl border-2 p-3"
                style={{
                  backgroundColor:
                    days < 0
                      ? MAX.peachTint
                      : days <= 3
                        ? MAX.ochreTint
                        : MAX.slateTint,
                  borderColor: MAX.ink,
                }}
              >
                <p
                  className="text-xs font-black"
                  style={{
                    color: days < 0 ? MAX.terracotta : MAX.ink,
                  }}
                >
                  {days < 0
                    ? `${Math.abs(days)}日超過`
                    : days === 0
                      ? '今日が期限です'
                      : days === 1
                        ? '明日が期限です'
                        : `提出まであと${days}日`}
                </p>
              </div>
            )}
          </section>
        )}

        {/* Memo */}
        {print.memo && (
          <section
            className="rounded-2xl border-2 p-4"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
              boxShadow: CARD_SHADOW,
            }}
          >
            <p className="mb-2 text-xs font-black" style={{ color: MAX.muted }}>
              メモ
            </p>
            <p className="whitespace-pre-wrap break-words text-sm font-bold leading-relaxed">
              {print.memo}
            </p>
          </section>
        )}

        {/* Tags */}
        {print.tags.length > 0 && (
          <section
            className="rounded-2xl border-2 p-4"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
              boxShadow: CARD_SHADOW,
            }}
          >
            <p className="mb-2.5 text-xs font-black" style={{ color: MAX.muted }}>
              タグ
            </p>

            <div className="flex flex-wrap gap-2">
              {print.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border px-2.5 py-1 text-xs font-black"
                  style={{
                    backgroundColor: MAX.mauveTint,
                    borderColor: MAX.ink,
                    color: MAX.ink,
                  }}
                >
                  #{tag}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={markSubmitted}
            className="flex items-center justify-center gap-1.5 rounded-xl border-2 py-3.5 text-xs font-black transition-transform active:translate-x-0.5 active:translate-y-0.5"
            style={{
              backgroundColor:
                print.status === 'submitted' ? MAX.card : MAX.sageTint,
              borderColor: MAX.ink,
              color:
                print.status === 'submitted' ? MAX.ink : MAX.sage,
              boxShadow: SHADOW,
            }}
          >
            <Check size={15} strokeWidth={2.5} />
            {print.status === 'submitted' ? '提出を取り消す' : '提出済みにする'}
          </button>

          <button
            type="button"
            onClick={openEdit}
            className="flex items-center justify-center gap-1.5 rounded-xl border-2 py-3.5 text-xs font-black transition-transform active:translate-x-0.5 active:translate-y-0.5"
            style={{
              backgroundColor: MAX.slate,
              borderColor: MAX.ink,
              color: MAX.ink,
              boxShadow: SHADOW,
            }}
          >
            <Pencil size={15} strokeWidth={2.4} />
            編集する
          </button>
        </div>

        <button
          type="button"
          onClick={handleDelete}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 py-3 text-xs font-black transition-transform active:translate-x-0.5 active:translate-y-0.5"
          style={{
            backgroundColor: MAX.peachTint,
            borderColor: MAX.ink,
            color: MAX.terracotta,
            boxShadow: SHADOW,
          }}
        >
          <Trash2 size={15} strokeWidth={2.3} />
          このプリントを削除
        </button>
      </div>

      {/* Edit modal */}
      {showEdit && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <button
            type="button"
            aria-label="編集画面を閉じる"
            className="absolute inset-0 h-full w-full bg-[#263342]/45"
            onClick={() => setShowEdit(false)}
          />

          <div
            className="relative w-full max-w-lg overflow-y-auto rounded-t-3xl border-x-2 border-t-2 px-5 pt-3"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
              boxShadow: `0px -4px 0px ${MAX.ink}`,
              maxHeight: '90dvh',
              paddingBottom: 'max(24px, env(safe-area-inset-bottom))',
            }}
          >
            <div
              className="sticky top-0 z-10 -mx-5 mb-5 border-b-2 px-5 pb-4 pt-2"
              style={{
                backgroundColor: MAX.card,
                borderColor: MAX.ink,
              }}
            >
              <div
                className="mx-auto mb-3 h-1.5 w-10 rounded-full"
                style={{ backgroundColor: MAX.slate }}
              />

              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black">プリントを編集</h2>
                  <p className="mt-0.5 text-xs font-bold" style={{ color: MAX.muted }}>
                    必要な項目を変更してください
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowEdit(false)}
                  aria-label="閉じる"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border-2"
                  style={{
                    backgroundColor: MAX.softGray,
                    borderColor: MAX.ink,
                    color: MAX.ink,
                  }}
                >
                  <X size={18} strokeWidth={2.3} />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <div>
                <label className="mb-2 block text-xs font-black">
                  科目・フォルダ
                </label>

                <select
                  value={editFolderId}
                  onChange={(e) => setEditFolderId(e.target.value)}
                  className="w-full rounded-xl border-2 px-4 py-3 text-sm font-bold outline-none"
                  style={{
                    backgroundColor: MAX.card,
                    borderColor: MAX.ink,
                    color: MAX.ink,
                  }}
                >
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-black">
                  プリント名
                </label>

                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="プリント名を入力"
                  className="w-full rounded-xl border-2 px-4 py-3 text-sm font-bold outline-none"
                  style={{
                    backgroundColor: MAX.card,
                    borderColor: MAX.ink,
                    color: MAX.ink,
                  }}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-black">
                  提出期限
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <p className="mb-1.5 text-xs font-bold" style={{ color: MAX.muted }}>
                      日付
                    </p>
                    <input
                      type="date"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                      className="w-full min-w-0 rounded-xl border-2 px-2.5 py-3 text-sm font-bold outline-none"
                      style={{
                        backgroundColor: MAX.card,
                        borderColor: MAX.ink,
                        color: MAX.ink,
                      }}
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="mb-1.5 text-xs font-bold" style={{ color: MAX.muted }}>
                      時刻
                    </p>
                    <input
                      type="time"
                      value={editDueTime}
                      onChange={(e) => setEditDueTime(e.target.value)}
                      className="w-full min-w-0 rounded-xl border-2 px-2.5 py-3 text-sm font-bold outline-none"
                      style={{
                        backgroundColor: MAX.card,
                        borderColor: MAX.ink,
                        color: MAX.ink,
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEditDueDate('');
                    setEditDueTime('');
                  }}
                  className="mt-2 text-xs font-black underline"
                  style={{ color: MAX.terracotta }}
                >
                  期限をクリア
                </button>
              </div>

              <div
                className="rounded-2xl border-2 p-4"
                style={{
                  backgroundColor: MAX.bg,
                  borderColor: MAX.ink,
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-black">
                      リマインダー通知
                    </p>
                    <p className="mt-0.5 text-xs font-bold" style={{ color: MAX.muted }}>
                      通知のON・OFF
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={!!print.notificationEnabled}
                    onClick={() =>
                      onUpdate({
                        ...print!,
                        notificationEnabled: !print!.notificationEnabled,
                        notificationDaysBefore:
                          print!.notificationDaysBefore ?? 0,
                        notificationTime: print!.notificationTime ?? '18:00',
                      })
                    }
                    className="relative h-7 w-12 shrink-0 rounded-full border-2 transition-colors"
                    style={{
                      backgroundColor: print.notificationEnabled
                        ? MAX.sage
                        : MAX.card,
                      borderColor: MAX.ink,
                    }}
                  >
                    <span
                      className="absolute top-0.5 h-5 w-5 rounded-full border transition-all"
                      style={{
                        left: print.notificationEnabled ? 22 : 2,
                        backgroundColor: MAX.card,
                        borderColor: MAX.ink,
                      }}
                    />
                  </button>
                </div>

                <div
                  className="mt-4 border-t-2 pt-4"
                  style={{ borderColor: MAX.ink }}
                >
                  <label className="mb-2 block text-xs font-black" style={{ color: MAX.muted }}>
                    通知するタイミング
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {DAY_OPTIONS.map((opt) => {
                      const active = daysBefore === opt.days;
                      return (
                        <button
                          key={opt.days}
                          type="button"
                          disabled={!print.notificationEnabled}
                          onClick={() =>
                            onUpdate({
                              ...print!,
                              notificationDaysBefore: opt.days,
                              notificationTime:
                                print!.notificationTime ?? '18:00',
                            })
                          }
                          className="rounded-xl border-2 py-2 text-xs font-black transition-transform active:scale-95 disabled:opacity-40"
                          style={{
                            backgroundColor: active ? MAX.ochre : MAX.card,
                            borderColor: MAX.ink,
                            color: MAX.ink,
                          }}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  className="mt-4 border-t-2 pt-4"
                  style={{ borderColor: MAX.ink }}
                >
                  <label className="mb-2 block text-xs font-black" style={{ color: MAX.muted }}>
                    通知する時刻
                  </label>
                  <input
                    type="time"
                    value={print.notificationTime ?? '18:00'}
                    onChange={(e) =>
                      onUpdate({
                        ...print!,
                        notificationTime: e.target.value || '18:00',
                      })
                    }
                    disabled={!print.notificationEnabled}
                    className="w-full rounded-xl border-2 px-4 py-2.5 text-sm font-bold outline-none disabled:opacity-40"
                    style={{
                      backgroundColor: MAX.card,
                      borderColor: MAX.ink,
                      color: MAX.ink,
                    }}
                  />
                </div>

                {print.notificationEnabled && (
                  <div
                    className="mt-3.5 flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-xs font-black"
                    style={{
                      backgroundColor: MAX.slateTint,
                      borderColor: MAX.ink,
                    }}
                  >
                    <Bell size={14} className="shrink-0" />
                    <span>
                      {editDueDate || print.dueDate
                        ? `${getNotifyDateStr(
                            editDueDate || print.dueDate!,
                            daysBefore
                          )} ${notifyTime} に通知（期限の${
                            DAY_OPTIONS.find((o) => o.days === daysBefore)?.label ??
                            `${daysBefore}日前`
                          }）`
                        : `期限の${
                            DAY_OPTIONS.find((o) => o.days === daysBefore)?.label ??
                            `${daysBefore}日前`
                          } ${notifyTime} に通知`}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-2 block text-xs font-black">
                  メモ
                  <span className="ml-2 text-xs font-bold" style={{ color: MAX.muted }}>
                    任意
                  </span>
                </label>

                <textarea
                  value={editMemo}
                  onChange={(e) => setEditMemo(e.target.value)}
                  rows={4}
                  placeholder="課題の内容や持ち物など..."
                  className="w-full resize-y rounded-xl border-2 px-4 py-3 text-sm font-bold leading-relaxed outline-none"
                  style={{
                    backgroundColor: MAX.card,
                    borderColor: MAX.ink,
                    color: MAX.ink,
                  }}
                />
              </div>
            </div>

            <div
              className="mt-6 grid grid-cols-2 gap-3 border-t-2 pt-4"
              style={{ borderColor: MAX.softGray }}
            >
              <button
                type="button"
                onClick={() => setShowEdit(false)}
                className="rounded-xl border-2 py-3.5 text-xs font-black transition-transform active:scale-95"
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
                onClick={saveEdit}
                className="rounded-xl border-2 py-3.5 text-xs font-black transition-transform active:scale-95"
                style={{
                  backgroundColor: MAX.sage,
                  borderColor: MAX.ink,
                  color: MAX.card,
                  boxShadow: SHADOW,
                }}
              >
                変更を保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}