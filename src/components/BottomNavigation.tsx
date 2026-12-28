import {
  Home as HomeIcon,
  Folder,
  Calendar,
  Settings,
  Plus,
} from 'lucide-react';
import type { NavTab } from '../types';

interface Props {
  activeTab: NavTab;
  onHome: () => void;
  onFolders: () => void;
  onAdd: () => void;
  onSchedule: () => void;
  onSettings: () => void;
}

const MAX = {
  bg: '#F4F1EA',
  card: '#FBF9F4',
  ink: '#2C2A26',
  terracotta: '#B86B58',
  ochre: '#E2D2A4',
};

export default function BottomNavigation({
  activeTab,
  onHome,
  onFolders,
  onAdd,
  onSchedule,
  onSettings,
}: Props) {
  const leftItems = [
    { key: 'home' as NavTab, label: 'ホーム', icon: HomeIcon, onClick: onHome },
    { key: 'folders' as NavTab, label: 'フォルダ', icon: Folder, onClick: onFolders },
  ];

  const rightItems = [
    { key: 'schedule' as NavTab, label: '予定', icon: Calendar, onClick: onSchedule },
    { key: 'settings' as NavTab, label: '設定', icon: Settings, onClick: onSettings },
  ];

  return (
    <nav
      aria-label="メインナビゲーション"
      className="sticky bottom-0 z-40 px-3 pb-3 pt-2"
      style={{
        backgroundColor: MAX.bg,
        borderTop: `2px solid ${MAX.ink}`,
      }}
    >
      <div
        className="relative mx-auto flex max-w-md items-center justify-between rounded-2xl border-2 px-2 py-1.5"
        style={{
          backgroundColor: MAX.card,
          borderColor: MAX.ink,
          boxShadow: `4px 4px 0px ${MAX.ink}`,
        }}
      >
        <div className="flex flex-1 items-center justify-around">
          {leftItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;

            return (
              <button
                type="button"
                key={item.key}
                onClick={item.onClick}
                aria-current={isActive ? 'page' : undefined}
                className="flex flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-1.5 transition-transform active:scale-95"
                style={{
                  backgroundColor: isActive ? MAX.ochre : 'transparent',
                  border: isActive ? `1.5px solid ${MAX.ink}` : '1.5px solid transparent',
                  color: MAX.ink,
                }}
              >
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-black leading-tight">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mx-1.5 shrink-0">
          <button
            type="button"
            onClick={onAdd}
            aria-label="プリントを追加"
            className="flex h-11 w-11 items-center justify-center rounded-xl border-2 transition-transform active:translate-x-0.5 active:translate-y-0.5"
            style={{
              backgroundColor: MAX.terracotta,
              borderColor: MAX.ink,
              color: MAX.card,
              boxShadow: `2px 2px 0px ${MAX.ink}`,
            }}
          >
            <Plus size={22} strokeWidth={2.5} />
          </button>
        </div>

        <div className="flex flex-1 items-center justify-around">
          {rightItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;

            return (
              <button
                type="button"
                key={item.key}
                onClick={item.onClick}
                aria-current={isActive ? 'page' : undefined}
                className="flex flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-1.5 transition-transform active:scale-95"
                style={{
                  backgroundColor: isActive ? MAX.ochre : 'transparent',
                  border: isActive ? `1.5px solid ${MAX.ink}` : '1.5px solid transparent',
                  color: MAX.ink,
                }}
              >
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-black leading-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}