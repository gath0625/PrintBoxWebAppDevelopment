import { useState } from 'react';
import { Pencil, Trash2, Plus, Folder as FolderIcon, X } from 'lucide-react';
import type { Folder, Print, AppNotification, Route } from '../types';

interface Props {
  folders: Folder[];
  prints: Print[];
  notifications: AppNotification[];
  navigate: (r: Route) => void;
  goBack: () => void;
  onAddFolder: (f: Folder) => void;
  onUpdateFolder: (f: Folder) => void;
  onDeleteFolder: (id: string) => void;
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

const FOLDER_COLORS = [
  MAX.slateTint,
  MAX.peachTint,
  MAX.ochreTint,
  MAX.sageTint,
  MAX.mauveTint,
  MAX.slate,
  MAX.goldBadge,
  MAX.sage,
  MAX.terracotta,
  MAX.mauve,
];

function isDarkSwatch(hex: string): boolean {
  return [
    MAX.slate.toUpperCase(),
    MAX.goldBadge.toUpperCase(),
    MAX.sage.toUpperCase(),
    MAX.terracotta.toUpperCase(),
    MAX.mauve.toUpperCase(),
  ].includes(hex.toUpperCase());
}

export default function FolderScreen({
  folders,
  prints,
  navigate,
  onAddFolder,
  onUpdateFolder,
  onDeleteFolder,
}: Props) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editFolder, setEditFolder] = useState<Folder | null>(null);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(FOLDER_COLORS[0]);
  const [deleteFolderId, setDeleteFolderId] = useState<string | null>(null);

  function closeModal() {
    setShowAddModal(false);
    setEditFolder(null);
  }

  function openAdd() {
    setNewName('');
    setNewColor(FOLDER_COLORS[0]);
    setEditFolder(null);
    setShowAddModal(true);
  }

  function openEdit(f: Folder) {
    setEditFolder(f);
    setNewName(f.name);
    setNewColor(f.color || FOLDER_COLORS[0]);
    setShowAddModal(true);
  }

  function handleSave() {
    if (!newName.trim()) return;

    if (editFolder) {
      onUpdateFolder({
        ...editFolder,
        name: newName.trim(),
        color: newColor,
      });
    } else {
      onAddFolder({
        id: `f${Date.now()}`,
        name: newName.trim(),
        icon: '📁',
        color: newColor,
      });
    }

    closeModal();
  }

  function handleDelete(id: string) {
    setDeleteFolderId(id);
  }

  function confirmDelete() {
    if (deleteFolderId === null) return;
    onDeleteFolder(deleteFolderId);
    setDeleteFolderId(null);
  }

  function cancelDelete() {
    setDeleteFolderId(null);
  }

  const getPrintCount = (folderId: string) =>
    prints.filter((p) => p.folderId === folderId).length;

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
      <div className="px-4 pt-7 pb-5">
        <div
          className="flex items-center justify-between rounded-2xl border-2 p-4"
          style={{
            backgroundColor: MAX.slate,
            borderColor: MAX.ink,
            boxShadow: CARD_SHADOW,
          }}
        >
          <div>
            <p className="text-xs font-bold" style={{ color: MAX.ink }}>
              プリントを整理しよう（{folders.length}件）
            </p>
            <h1 className="text-2xl font-black tracking-tight">フォルダ</h1>
          </div>

          <button
            type="button"
            onClick={openAdd}
            aria-label="フォルダを作成"
            className="flex h-11 w-11 items-center justify-center rounded-xl border-2 transition-transform active:translate-x-0.5 active:translate-y-0.5"
            style={{
              backgroundColor: MAX.sage,
              borderColor: MAX.ink,
              color: MAX.card,
              boxShadow: SHADOW,
            }}
          >
            <Plus size={22} strokeWidth={2.4} />
          </button>
        </div>
      </div>

      {/* Folder Grid */}
      {folders.length === 0 ? (
        <div className="px-4">
          <div
            className="flex flex-col items-center rounded-2xl border-2 p-8 text-center"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
              boxShadow: CARD_SHADOW,
            }}
          >
            <div
              className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2"
              style={{
                backgroundColor: MAX.sageTint,
                borderColor: MAX.ink,
                color: MAX.ink,
              }}
            >
              <FolderIcon size={30} strokeWidth={2.1} />
            </div>

            <p className="mb-1 text-base font-black">フォルダがありません</p>
            <p className="text-xs font-bold" style={{ color: MAX.muted }}>
              教科や用途ごとに整理してみよう
            </p>

            <button
              type="button"
              onClick={openAdd}
              className="mt-5 rounded-xl border-2 px-6 py-3 text-xs font-black transition-transform active:translate-x-0.5 active:translate-y-0.5"
              style={{
                backgroundColor: MAX.sage,
                borderColor: MAX.ink,
                color: MAX.card,
                boxShadow: SHADOW,
              }}
            >
              <Plus size={15} className="mr-1 inline" />
              フォルダを作成
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 px-4">
          {folders.map((folder, idx) => {
            const fallbackTint = [
              MAX.peachTint,
              MAX.slateTint,
              MAX.sageTint,
              MAX.ochreTint,
              MAX.mauveTint,
              MAX.softGray,
            ][idx % 6];
            const swatch = folder.color || fallbackTint;
            const darkIcon = isDarkSwatch(swatch);

            return (
              <div key={folder.id} className="relative min-w-0">
                <button
                  type="button"
                  onClick={() =>
                    navigate({
                      name: 'folder-detail',
                      folderId: folder.id,
                    })
                  }
                  className="min-h-[150px] w-full rounded-2xl border-2 p-4 pt-5 text-left transition-transform active:translate-x-0.5 active:translate-y-0.5"
                  style={{
                    backgroundColor: MAX.card,
                    borderColor: MAX.ink,
                    boxShadow: CARD_SHADOW,
                  }}
                >
                  <div
                    className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border-2"
                    style={{
                      backgroundColor: swatch,
                      borderColor: MAX.ink,
                      color: darkIcon ? MAX.card : MAX.ink,
                    }}
                  >
                    <FolderIcon size={22} strokeWidth={2.1} />
                  </div>

                  <p className="break-words pr-1 text-sm font-black leading-snug">
                    {folder.name}
                  </p>
                  <p
                    className="mt-1.5 text-xs font-bold"
                    style={{ color: MAX.muted }}
                  >
                    {getPrintCount(folder.id)}件のプリント
                  </p>
                </button>

                {/* Edit/Delete actions */}
                <div className="absolute top-2.5 right-2.5 flex gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(folder)}
                    aria-label={`${folder.name}を編集`}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border-2 transition-transform active:scale-95"
                    style={{
                      backgroundColor: MAX.ochreTint,
                      borderColor: MAX.ink,
                      color: MAX.ink,
                    }}
                  >
                    <Pencil size={13} strokeWidth={2.2} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(folder.id)}
                    aria-label={`${folder.name}を削除`}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border-2 transition-transform active:scale-95"
                    style={{
                      backgroundColor: MAX.peachTint,
                      borderColor: MAX.ink,
                      color: MAX.terracotta,
                    }}
                  >
                    <Trash2 size={13} strokeWidth={2.2} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <button
            type="button"
            aria-label="閉じる"
            className="absolute inset-0 bg-[#263342]/45"
            onClick={closeModal}
          />

          <div
            className="relative w-full max-w-sm rounded-t-3xl border-t-2 border-x-2 p-6 pb-10"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
              boxShadow: `0px -4px 0px ${MAX.ink}`,
            }}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-black">
                {editFolder ? 'フォルダを編集' : 'フォルダを作成'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="閉じる"
                className="flex h-9 w-9 items-center justify-center rounded-xl border-2"
                style={{
                  backgroundColor: MAX.softGray,
                  borderColor: MAX.ink,
                  color: MAX.ink,
                }}
              >
                <X size={18} strokeWidth={2.2} />
              </button>
            </div>

            {/* Preview */}
            <div
              className="mb-5 flex items-center gap-4 rounded-2xl border-2 p-4"
              style={{
                backgroundColor: MAX.bg,
                borderColor: MAX.ink,
              }}
            >
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2"
                style={{
                  backgroundColor: newColor,
                  borderColor: MAX.ink,
                  color: isDarkSwatch(newColor) ? MAX.card : MAX.ink,
                }}
              >
                <FolderIcon size={26} strokeWidth={2.1} />
              </div>
              <p className="break-words text-base font-black">
                {newName || 'フォルダ名'}
              </p>
            </div>

            {/* Name input */}
            <div className="mb-5">
              <label
                className="mb-2 block text-xs font-black"
                style={{ color: MAX.muted }}
              >
                フォルダ名
              </label>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="例: 数学Ⅱ"
                className="w-full rounded-xl border-2 px-4 py-3 text-sm font-bold outline-none"
                style={{
                  backgroundColor: MAX.card,
                  borderColor: MAX.ink,
                  color: MAX.ink,
                }}
                maxLength={20}
              />
            </div>

            {/* Color picker */}
            <div className="mb-7">
              <label
                className="mb-3 block text-xs font-black"
                style={{ color: MAX.muted }}
              >
                フォルダの色
              </label>

              <div className="flex flex-wrap gap-3">
                {FOLDER_COLORS.map((color) => (
                  <button
                    type="button"
                    key={color}
                    onClick={() => setNewColor(color)}
                    aria-label={`カラー ${color}`}
                    aria-pressed={newColor === color}
                    className="h-8 w-8 rounded-full border-2 transition-transform active:scale-90"
                    style={{
                      backgroundColor: color,
                      borderColor: MAX.ink,
                      outline:
                        newColor === color
                          ? `2px solid ${MAX.ink}`
                          : '2px solid transparent',
                      outlineOffset: '3px',
                    }}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={!newName.trim()}
              className="w-full rounded-xl border-2 py-3.5 text-sm font-black transition-transform active:translate-x-0.5 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                backgroundColor: MAX.sage,
                borderColor: MAX.ink,
                color: MAX.card,
                boxShadow: SHADOW,
              }}
            >
              保存
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteFolderId !== null && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center px-6">
          <button
            type="button"
            aria-label="削除をキャンセル"
            className="absolute inset-0 bg-[#263342]/45"
            onClick={cancelDelete}
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="relative w-full max-w-sm rounded-2xl border-2 p-6"
            style={{
              backgroundColor: MAX.card,
              borderColor: MAX.ink,
              boxShadow: `5px 5px 0px ${MAX.ink}`,
            }}
          >
            <div
              className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border-2"
              style={{
                backgroundColor: MAX.peachTint,
                borderColor: MAX.ink,
                color: MAX.terracotta,
              }}
            >
              <Trash2 size={22} strokeWidth={2.2} />
            </div>

            <h2 id="delete-dialog-title" className="mb-2 text-lg font-black">
              フォルダを削除しますか？
            </h2>

            <p
              className="mb-6 text-xs font-bold leading-relaxed"
              style={{ color: MAX.muted }}
            >
              このフォルダと中のプリントが削除されます。この操作は取り消せません。
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={cancelDelete}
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
                onClick={confirmDelete}
                className="flex-1 rounded-xl border-2 py-3 text-xs font-black transition-transform active:scale-95"
                style={{
                  backgroundColor: MAX.terracotta,
                  borderColor: MAX.ink,
                  color: MAX.card,
                }}
              >
                削除する
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}