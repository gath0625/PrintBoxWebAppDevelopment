import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import type { Folder, Print } from '../types';
import { supabase } from '../lib/supabase';

interface Props {
  folders: Folder[];
  onAdd: (print: Print) => void;
  onClose: () => void;
  onCreateFolder?: (
    name: string,
    color?: string
  ) => Promise<Folder | null> | Folder | null;
  autoOpenCamera?: boolean;
}

type Step = 'pick' | 'form';
type IconName =
  | 'book'
  | 'calculator'
  | 'language'
  | 'flask'
  | 'globe'
  | 'computer'
  | 'folder';

const MAX = {
  bg: '#F4F1EA',
  card: '#FBF9F4',
  ink: '#2C2A26',
  muted: '#7A756C',
  terracotta: '#B86B58',
  slate: '#647B8C',
  ochre: '#E2D2A4',
  sage: '#68785A',
  mauve: '#86738A',
  peachTint: '#F2E4DE',
  slateTint: '#E3EAEF',
  mauveTint: '#ECE6EE',
  ochreTint: '#F4EDD8',
  sageTint: '#E5EBE0',
};

const FOLDER_COLORS = [
  MAX.ochre,
  MAX.peachTint,
  MAX.slateTint,
  MAX.sageTint,
  MAX.mauveTint,
] as const;

const DAY_OPTIONS = [
  { label: '当日', days: 0 },
  { label: '1日前', days: 1 },
  { label: '3日前', days: 3 },
  { label: '1週間前', days: 7 },
] as const;

function getNotifyDate(dueDate: string, daysBefore: number): Date | null {
  const parts = dueDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2] - daysBefore);
}

function formatShortNotifyDate(dueDate: string, daysBefore: number): string {
  const d = getNotifyDate(dueDate, daysBefore);
  if (!d) return dueDate;
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function getSubjectIcon(name: string): IconName {
  if (name.includes('国語')) return 'book';
  if (name.includes('数学')) return 'calculator';
  if (name.includes('英語')) return 'language';
  if (name.includes('理科')) return 'flask';
  if (name.includes('社会')) return 'globe';
  if (name.includes('情報')) return 'computer';
  return 'folder';
}

function SubjectIcon({
  name,
  color,
}: {
  name: string;
  color: string;
}) {
  const icon = getSubjectIcon(name);
  const common = {
    className: 'w-5 h-5 shrink-0',
    fill: 'none',
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    viewBox: '0 0 24 24',
    'aria-hidden': true as const,
  };

  return (
    <svg {...common}>
      {icon === 'book' && (
        <>
          <path d="M4 5.5A2.5 2.5 0 016.5 3H20v16H6.5A2.5 2.5 0 014 16.5z" />
          <path d="M4 16.5A2.5 2.5 0 016.5 14H20M8 7h8M8 10h6" />
        </>
      )}

      {icon === 'calculator' && (
        <>
          <rect x="5" y="2" width="14" height="20" rx="2" />
          <path d="M8 6h8M8 11h2m4 0h2M8 15h2m4 0h2M8 19h2m4 0h2" />
        </>
      )}

      {icon === 'language' && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18" />
        </>
      )}

      {icon === 'flask' && (
        <path d="M9 3h6m-5 0v7L4.5 19a1.5 1.5 0 001.3 2.2h12.4a1.5 1.5 0 001.3-2.2L14 10V3M8 16h8" />
      )}

      {icon === 'globe' && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18" />
        </>
      )}

      {icon === 'computer' && (
        <>
          <rect x="3" y="4" width="18" height="13" rx="2" />
          <path d="M8 21h8m-4-4v4" />
        </>
      )}

      {icon === 'folder' && (
        <path d="M3 6a2 2 0 012-2h5l2 2h7a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      )}
    </svg>
  );
}

export default function AddPrintSheet({
  folders,
  onAdd,
  onClose,
  onCreateFolder,
  autoOpenCamera = false,
}: Props) {
  const [step, setStep] = useState<Step>('pick');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [folderId, setFolderId] = useState(folders[0]?.id ?? '');
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderColor, setNewFolderColor] = useState<string>(MAX.ochre);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [notificationDaysBefore, setNotificationDaysBefore] = useState<number>(0);
  const [notificationTime, setNotificationTime] = useState('18:00');
  const [memo, setMemo] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoOpenCamera && step === 'pick') {
      const timer = window.setTimeout(() => {
        cameraRef.current?.click();
      }, 100);
      return () => window.clearTimeout(timer);
    }
  }, [autoOpenCamera, step]);

  function handleFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const urls = files.map((file) => URL.createObjectURL(file));
    setImageUrls((prev) => [...prev, ...urls]);
    setStep('form');
    e.target.value = '';
  }

  function useNoImage() {
    const placeholders = [
      MAX.peachTint,
      MAX.slateTint,
      MAX.sageTint,
      MAX.ochreTint,
      MAX.mauveTint,
    ];

    setImageUrls([
      placeholders[Math.floor(Math.random() * placeholders.length)],
    ]);
    setStep('form');
  }

  async function handleCreateFolder() {
    const trimmed = newFolderName.trim();
    if (!trimmed || !onCreateFolder || creatingFolder) return;

    setCreatingFolder(true);
    try {
      const created = await onCreateFolder(trimmed, newFolderColor);
      if (created) {
        setFolderId(created.id);
        setNewFolderName('');
        setShowNewFolder(false);
      }
    } finally {
      setCreatingFolder(false);
    }
  }

  function addTag() {
    const tag = tagInput.trim().replace(/^#/, '');
    if (tag && !tags.includes(tag)) {
      setTags((prev) => [...prev, tag]);
    }
    setTagInput('');
  }

  function removeTag(tag: string) {
    setTags((prev) => prev.filter((item) => item !== tag));
  }

  async function handleSave() {
    if (folders.length > 0 && !folderId) {
      window.alert('科目を選択してください。');
      return;
    }

    const folder = folders.find((item) => item.id === folderId);
    const printId = `p${Date.now()}`;
    const finalTitle = title.trim() || '無題のプリント';

    const print: Print = {
      id: printId,
      folderId,
      title: finalTitle,
      subject: folder?.name ?? '',
      imageUrls: imageUrls.length > 0 ? imageUrls : [MAX.peachTint],
      dueDate: dueDate || undefined,
      dueTime: dueTime || undefined,
      notificationEnabled,
      notificationDaysBefore: notificationEnabled
        ? notificationDaysBefore
        : undefined,
      notificationTime: notificationEnabled
        ? notificationTime
        : undefined,
      memo: memo.trim(),
      status: 'pending',
      isFavorite: false,
      tags,
      createdAt: new Date().toISOString(),
    };

    onAdd(print);

    if (notificationEnabled && dueDate) {
      try {
        const baseNotifyDate = getNotifyDate(dueDate, notificationDaysBefore);
        const [hoursStr, minutesStr] = (notificationTime || '18:00').split(':');
        const hours = Number(hoursStr) || 18;
        const minutes = Number(minutesStr) || 0;

        const scheduledAt = baseNotifyDate
          ? new Date(
              baseNotifyDate.getFullYear(),
              baseNotifyDate.getMonth(),
              baseNotifyDate.getDate(),
              hours,
              minutes,
              0
            )
          : new Date(`${dueDate}T${notificationTime}:00`);

        const { error } = await supabase
          .from('notification_schedules')
          .insert({
            print_id: printId,
            title: finalTitle,
            notification_time: scheduledAt.toISOString(),
          });

        if (error) {
          console.error('通知予定の保存に失敗しました:', error);
        }
      } catch (error) {
        console.error('通知予定の保存中にエラーが発生しました:', error);
      }
    }

    onClose();
  }

  const selectedDayLabel =
    DAY_OPTIONS.find((opt) => opt.days === notificationDaysBefore)?.label ??
    `${notificationDaysBefore}日前`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ backgroundColor: 'rgba(44, 42, 38, 0.42)' }}
    >
      <button
        type="button"
        aria-label="閉じる"
        className="absolute inset-0 h-full w-full cursor-default"
        onClick={onClose}
      />

      <div
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border-t-2 border-x-2"
        style={{
          backgroundColor: MAX.card,
          borderColor: MAX.ink,
          color: MAX.ink,
          boxShadow: `0px -4px 0px ${MAX.ink}`,
        }}
      >
        <div className="flex flex-shrink-0 justify-center pt-3 pb-2">
          <div
            className="h-1.5 w-12 rounded-full border"
            style={{ backgroundColor: MAX.ochre, borderColor: MAX.ink }}
          />
        </div>

        {step === 'pick' ? (
          <div className="overflow-y-auto px-6 pt-2 pb-10">
            <div className="mb-2 flex items-start justify-between">
              <div>
                <span
                  className="-rotate-1 mb-1.5 inline-block rounded-md border px-2 py-0.5 text-[10px] font-black tracking-wider"
                  style={{
                    backgroundColor: MAX.ochre,
                    borderColor: MAX.ink,
                    color: MAX.ink,
                  }}
                >
                  NEW PRINT
                </span>
                <h2 className="text-xl font-black tracking-tight">
                  プリントを追加
                </h2>
                <p
                  className="mt-1 text-xs font-bold"
                  style={{ color: MAX.muted }}
                >
                  画像を選択して、プリントを作成できます。
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="閉じる"
                className="flex h-9 w-9 items-center justify-center rounded-xl border-2 transition-transform active:scale-95"
                style={{
                  backgroundColor: MAX.bg,
                  borderColor: MAX.ink,
                  color: MAX.ink,
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => cameraRef.current?.click()}
                className="flex flex-col items-center rounded-2xl border-2 p-3 text-center transition-transform active:translate-x-0.5 active:translate-y-0.5"
                style={{
                  backgroundColor: MAX.slateTint,
                  borderColor: MAX.ink,
                  boxShadow: `3px 3px 0px ${MAX.ink}`,
                }}
              >
                <div
                  className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border-2"
                  style={{
                    backgroundColor: MAX.slate,
                    borderColor: MAX.ink,
                    color: MAX.card,
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M3 9a2 2 0 012-2h.9a2 2 0 001.7-.9l.8-1.2A2 2 0 0110.1 4h3.8a2 2 0 011.7.9l.8 1.2a2 2 0 001.7.9h.9a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    <circle cx="12" cy="13" r="3" />
                  </svg>
                </div>
                <span className="text-xs font-black">写真を撮る</span>
                <span
                  className="mt-1 text-[10px] font-bold leading-relaxed"
                  style={{ color: MAX.muted }}
                >
                  カメラで撮影
                </span>
              </button>

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex flex-col items-center rounded-2xl border-2 p-3 text-center transition-transform active:translate-x-0.5 active:translate-y-0.5"
                style={{
                  backgroundColor: MAX.mauveTint,
                  borderColor: MAX.ink,
                  boxShadow: `3px 3px 0px ${MAX.ink}`,
                }}
              >
                <div
                  className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border-2"
                  style={{
                    backgroundColor: MAX.mauve,
                    borderColor: MAX.ink,
                    color: MAX.card,
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="3" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                </div>
                <span className="text-xs font-black">ライブラリ</span>
                <span
                  className="mt-1 text-[10px] font-bold leading-relaxed"
                  style={{ color: MAX.muted }}
                >
                  写真から選択
                </span>
              </button>

              <button
                type="button"
                onClick={useNoImage}
                className="flex flex-col items-center rounded-2xl border-2 p-3 text-center transition-transform active:translate-x-0.5 active:translate-y-0.5"
                style={{
                  backgroundColor: MAX.ochreTint,
                  borderColor: MAX.ink,
                  boxShadow: `3px 3px 0px ${MAX.ink}`,
                }}
              >
                <div
                  className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border-2"
                  style={{
                    backgroundColor: MAX.sage,
                    borderColor: MAX.ink,
                    color: MAX.card,
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M6 3h9l4 4v14H6a2 2 0 01-2-2V5a2 2 0 012-2z" />
                    <path d="M14 3v5h5M8 13h8M8 17h8" />
                  </svg>
                </div>
                <span className="text-xs font-black">画像なし</span>
                <span
                  className="mt-1 text-[10px] font-bold leading-relaxed"
                  style={{ color: MAX.muted }}
                >
                  そのまま作成
                </span>
              </button>
            </div>

            <input
              ref={cameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              multiple
              className="hidden"
              onChange={handleFiles}
            />
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFiles}
            />
          </div>
        ) : (
          <div className="flex-1 overflow-x-hidden overflow-y-auto px-6 pb-10 pt-2">
            <div
              className="sticky top-0 z-10 mb-5 flex items-center justify-between border-b-2 py-3"
              style={{
                backgroundColor: MAX.card,
                borderColor: MAX.bg,
              }}
            >
              <button
                type="button"
                onClick={() => setStep('pick')}
                className="rounded-xl border-2 px-2.5 py-1 text-xs font-black transition-transform active:scale-95"
                style={{
                  backgroundColor: MAX.bg,
                  borderColor: MAX.ink,
                  color: MAX.terracotta,
                }}
              >
                ‹ 戻る
              </button>
              <h2 className="text-sm font-black">詳細を入力</h2>
              <div className="w-12" />
            </div>

            {imageUrls.length > 0 && (
              <div className="mb-6 flex gap-2.5 overflow-x-auto pb-2">
                {imageUrls.map((url, index) => (
                  <div
                    key={`${url}-${index}`}
                    className="relative flex h-20 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border-2"
                    style={{
                      backgroundColor: url.startsWith('#') ? url : MAX.bg,
                      borderColor: MAX.ink,
                    }}
                  >
                    {url.startsWith('#') ? (
                      <svg
                        viewBox="0 0 24 24"
                        className="h-7 w-7"
                        fill="none"
                        stroke={MAX.ink}
                        strokeWidth="1.8"
                      >
                        <path d="M6 3h9l4 4v14H6a2 2 0 01-2-2V5a2 2 0 012-2z" />
                        <path d="M14 3v5h5M8 13h8M8 17h8" />
                      </svg>
                    ) : (
                      <img
                        src={url}
                        alt={`プリント画像 ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  aria-label="画像を追加"
                  className="flex h-20 w-16 flex-shrink-0 items-center justify-center rounded-xl border-2 border-dashed text-2xl font-black transition-transform active:scale-95"
                  style={{
                    backgroundColor: MAX.bg,
                    borderColor: MAX.ink,
                    color: MAX.muted,
                  }}
                >
                  +
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleFiles}
                />
              </div>
            )}

            <div className="flex flex-col gap-5">
              <section className="min-w-0">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    className="block text-xs font-black"
                    style={{ color: MAX.muted }}
                  >
                    科目 <span style={{ color: MAX.terracotta }}>*</span>
                  </label>

                  {onCreateFolder && (
                    <button
                      type="button"
                      onClick={() => setShowNewFolder((prev) => !prev)}
                      className="rounded-lg border-2 px-2.5 py-0.5 text-[11px] font-black transition-transform active:scale-95"
                      style={{
                        backgroundColor: showNewFolder ? MAX.ochreTint : MAX.bg,
                        borderColor: MAX.ink,
                        color: MAX.ink,
                      }}
                    >
                      {showNewFolder ? '閉じる' : '+ 新規フォルダ'}
                    </button>
                  )}
                </div>

                {showNewFolder && onCreateFolder && (
                  <div
                    className="mb-3 space-y-2.5 rounded-2xl border-2 p-3"
                    style={{
                      backgroundColor: MAX.bg,
                      borderColor: MAX.ink,
                      boxShadow: `2px 2px 0px ${MAX.ink}`,
                    }}
                  >
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleCreateFolder();
                          }
                        }}
                        placeholder="例：化学、世界史、情報Ⅰ"
                        className="min-w-0 flex-1 rounded-xl border-2 px-3 py-2 text-xs font-bold outline-none"
                        style={{
                          backgroundColor: MAX.card,
                          borderColor: MAX.ink,
                          color: MAX.ink,
                        }}
                      />
                      <button
                        type="button"
                        disabled={creatingFolder || !newFolderName.trim()}
                        onClick={() => void handleCreateFolder()}
                        className="shrink-0 rounded-xl border-2 px-3 py-2 text-xs font-black disabled:opacity-50"
                        style={{
                          backgroundColor: MAX.ochre,
                          borderColor: MAX.ink,
                          color: MAX.ink,
                        }}
                      >
                        {creatingFolder ? '作成中...' : '作成'}
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className="text-[10px] font-black"
                        style={{ color: MAX.muted }}
                      >
                        色
                      </span>
                      {FOLDER_COLORS.map((hex) => {
                        const active = newFolderColor === hex;
                        return (
                          <button
                            key={hex}
                            type="button"
                            aria-label={`フォルダ色 ${hex}`}
                            onClick={() => setNewFolderColor(hex)}
                            className="h-6 w-6 rounded-full border-2 transition-transform active:scale-95"
                            style={{
                              backgroundColor: hex,
                              borderColor: MAX.ink,
                              boxShadow: active
                                ? `0 0 0 2px ${MAX.ink}`
                                : 'none',
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {folders.length === 0 ? (
                  <p
                    className="rounded-2xl border-2 p-3 text-xs font-bold"
                    style={{
                      backgroundColor: MAX.bg,
                      borderColor: MAX.ink,
                      color: MAX.muted,
                    }}
                  >
                    まだ科目がありません。上の「+ 新規フォルダ」から追加してください。
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {folders.map((folder) => {
                      const selected = folderId === folder.id;

                      return (
                        <button
                          key={folder.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setFolderId(folder.id)}
                          className="flex min-w-0 items-center gap-3 rounded-2xl border-2 p-3 text-left transition-transform active:translate-x-0.5 active:translate-y-0.5"
                          style={{
                            borderColor: MAX.ink,
                            backgroundColor: selected ? MAX.ochre : MAX.bg,
                            boxShadow: selected
                              ? `3px 3px 0px ${MAX.ink}`
                              : 'none',
                          }}
                        >
                          <SubjectIcon name={folder.name} color={MAX.ink} />
                          <span className="truncate text-xs font-black">
                            {folder.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="min-w-0">
                <label
                  className="mb-2 block text-xs font-black"
                  style={{ color: MAX.muted }}
                >
                  プリント名
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例：数学Ⅰ ワーク p.24〜25"
                  className="w-full min-w-0 rounded-2xl border-2 px-4 py-3 text-sm font-bold outline-none"
                  style={{
                    backgroundColor: MAX.bg,
                    borderColor: MAX.ink,
                    color: MAX.ink,
                  }}
                />
              </section>

              <section className="min-w-0">
                <label
                  className="mb-2 block text-xs font-black"
                  style={{ color: MAX.muted }}
                >
                  提出期限
                </label>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="min-w-0">
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="block w-full min-w-0 max-w-full appearance-none rounded-2xl border-2 px-3 py-2.5 text-xs font-bold outline-none"
                      style={{
                        backgroundColor: MAX.bg,
                        borderColor: MAX.ink,
                        color: MAX.ink,
                        minHeight: '42px',
                      }}
                    />
                  </div>
                  <div className="min-w-0">
                    <input
                      type="time"
                      value={dueTime}
                      onChange={(e) => setDueTime(e.target.value)}
                      className="block w-full min-w-0 max-w-full appearance-none rounded-2xl border-2 px-3 py-2.5 text-xs font-bold outline-none"
                      style={{
                        backgroundColor: MAX.bg,
                        borderColor: MAX.ink,
                        color: MAX.ink,
                        minHeight: '42px',
                      }}
                    />
                  </div>
                </div>
              </section>

              <section
                className="min-w-0 rounded-2xl border-2 p-3.5"
                style={{
                  backgroundColor: MAX.bg,
                  borderColor: MAX.ink,
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-black">リマインダー通知</p>
                    <p
                      className="mt-0.5 text-[10px] font-bold"
                      style={{ color: MAX.muted }}
                    >
                      提出期限のタイミングと時刻を指定
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={notificationEnabled}
                    onClick={() => setNotificationEnabled((prev) => !prev)}
                    className="relative h-6 w-11 shrink-0 rounded-full border-2 transition-colors"
                    style={{
                      backgroundColor: notificationEnabled ? MAX.sage : MAX.card,
                      borderColor: MAX.ink,
                    }}
                  >
                    <span
                      className="absolute top-0.5 h-4 w-4 rounded-full border transition-all"
                      style={{
                        left: notificationEnabled ? 20 : 2,
                        backgroundColor: MAX.card,
                        borderColor: MAX.ink,
                      }}
                    />
                  </button>
                </div>

                {notificationEnabled && (
                  <div
                    className="mt-3.5 space-y-3 border-t-2 pt-3"
                    style={{ borderColor: MAX.ink }}
                  >
                    <div>
                      <p
                        className="mb-1.5 text-[11px] font-black"
                        style={{ color: MAX.muted }}
                      >
                        通知するタイミング
                      </p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {DAY_OPTIONS.map((opt) => {
                          const active = notificationDaysBefore === opt.days;
                          return (
                            <button
                              key={opt.days}
                              type="button"
                              onClick={() => setNotificationDaysBefore(opt.days)}
                              className="rounded-xl border-2 py-1.5 text-[11px] font-black transition-transform active:scale-95"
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

                    <div className="min-w-0">
                      <p
                        className="mb-1.5 text-[11px] font-black"
                        style={{ color: MAX.muted }}
                      >
                        通知する時刻
                      </p>
                      <input
                        type="time"
                        value={notificationTime}
                        onChange={(e) => setNotificationTime(e.target.value)}
                        className="block w-full min-w-0 max-w-full appearance-none rounded-xl border-2 px-3 py-2 text-xs font-bold outline-none"
                        style={{
                          backgroundColor: MAX.card,
                          borderColor: MAX.ink,
                          color: MAX.ink,
                          minHeight: '38px',
                        }}
                      />
                    </div>

                    <div
                      className="rounded-xl border-2 px-3 py-2 text-[11px] font-black"
                      style={{
                        backgroundColor: MAX.slateTint,
                        borderColor: MAX.ink,
                      }}
                    >
                      {dueDate
                        ? `${formatShortNotifyDate(
                            dueDate,
                            notificationDaysBefore
                          )} ${notificationTime} に通知（期限の${selectedDayLabel}）`
                        : `期限の${selectedDayLabel} ${notificationTime} に通知（提出期限を設定すると日時が確定）`}
                    </div>
                  </div>
                )}
              </section>

              <section className="min-w-0">
                <label
                  className="mb-2 block text-xs font-black"
                  style={{ color: MAX.muted }}
                >
                  タグ
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="タグを入力して追加"
                    className="min-w-0 flex-1 rounded-2xl border-2 px-3.5 py-2.5 text-xs font-bold outline-none"
                    style={{
                      backgroundColor: MAX.bg,
                      borderColor: MAX.ink,
                      color: MAX.ink,
                    }}
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="shrink-0 rounded-2xl border-2 px-4 text-xs font-black"
                    style={{
                      backgroundColor: MAX.ochre,
                      borderColor: MAX.ink,
                    }}
                  >
                    追加
                  </button>
                </div>

                {tags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="rounded-lg border px-2.5 py-1 text-[11px] font-black"
                        style={{
                          backgroundColor: MAX.mauveTint,
                          borderColor: MAX.ink,
                        }}
                      >
                        #{tag} ×
                      </button>
                    ))}
                  </div>
                )}
              </section>

              <section className="min-w-0">
                <label
                  className="mb-2 block text-xs font-black"
                  style={{ color: MAX.muted }}
                >
                  メモ
                </label>
                <textarea
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  rows={3}
                  placeholder="持ち物や提出場所など"
                  className="w-full min-w-0 rounded-2xl border-2 px-4 py-3 text-xs font-bold outline-none"
                  style={{
                    backgroundColor: MAX.bg,
                    borderColor: MAX.ink,
                    color: MAX.ink,
                  }}
                />
              </section>

              <button
                type="button"
                onClick={handleSave}
                className="w-full rounded-2xl border-2 py-3.5 text-sm font-black transition-transform active:translate-x-0.5 active:translate-y-0.5"
                style={{
                  backgroundColor: MAX.sage,
                  borderColor: MAX.ink,
                  color: '#FFFFFF',
                  boxShadow: `3px 3px 0px ${MAX.ink}`,
                }}
              >
                保存する
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}