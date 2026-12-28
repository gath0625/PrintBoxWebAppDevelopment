import { useState, useCallback, useEffect } from 'react';
import type {
  Folder,
  Print,
  AppNotification,
  Route,
  NavTab,
} from './types';

import BottomNavigation from './components/BottomNavigation';
import HomeScreen from './screens/HomeScreen';
import FolderScreen from './screens/FolderScreen';
import FolderDetailScreen from './screens/FolderDetailScreen';
import AddPrintSheet from './screens/AddPrintSheet';
import PrintDetailScreen from './screens/PrintDetailScreen';
import ScheduleScreen from './screens/ScheduleScreen';
import NotificationsScreen from './screens/NotificationsScreen';
import SearchScreen from './screens/SearchScreen';
import SettingsScreen from './screens/SettingsScreen';

import { supabase } from './lib/supabase';
import {
  syncPrintCalendarEvent,
  removePrintCalendarEvent,
} from './lib/googleCalendar';
import type { User, Session } from '@supabase/supabase-js';

const GOOGLE_CALENDAR_SCOPE =
  'https://www.googleapis.com/auth/calendar.events';

type SessionWithProviderToken = Session & {
  provider_token?: string;
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const checkCalendarToken = useCallback(
    (session: Session | null) => {
      const providerToken = (
        session as SessionWithProviderToken | null
      )?.provider_token;

      console.info(
        '[PrintBox] Google Calendar token available:',
        Boolean(providerToken)
      );
    },
    []
  );

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        console.error('ログイン状態の取得に失敗しました:', error);
      }

      setUser(data.session?.user ?? null);
      setAuthLoading(false);
      checkCalendarToken(data.session);
    };

    void initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      setUser(session?.user ?? null);
      setAuthLoading(false);
      checkCalendarToken(session);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [checkCalendarToken]);

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        scopes: GOOGLE_CALENDAR_SCOPE,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    });

    if (error) {
      alert(`Googleログインに失敗しました: ${error.message}`);
    }
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(`ログアウトに失敗しました: ${error.message}`);
    }
  };

  const [route, setRoute] = useState<Route>({ name: 'home' });
  const [showAdd, setShowAdd] = useState(false);

  const [folders, setFolders] = useState<Folder[]>(() => {
    const saved = localStorage.getItem('printbox_folders');
    return saved ? JSON.parse(saved) : [];
  });

  const [prints, setPrints] = useState<Print[]>(() => {
    const saved = localStorage.getItem('printbox_prints');
    return saved ? JSON.parse(saved) : [];
  });

  const [notifications, setNotifications] =
    useState<AppNotification[]>(() => {
      const saved = localStorage.getItem('printbox_notifications');
      return saved ? JSON.parse(saved) : [];
    });

  useEffect(() => {
    const printId = new URLSearchParams(
      window.location.search
    ).get('printId');

    if (!printId) return;

    const print = prints.find((p) => p.id === printId);

    if (print) {
      setRoute({ name: 'print-detail', printId });
      window.history.replaceState({}, '', '/');
    }
  }, [prints]);

  const [fontSizeLevel, setFontSizeLevel] =
    useState<1 | 2 | 3>(2);

  useEffect(() => {
    localStorage.setItem('printbox_folders', JSON.stringify(folders));
  }, [folders]);

  useEffect(() => {
    localStorage.setItem('printbox_prints', JSON.stringify(prints));
  }, [prints]);

  useEffect(() => {
    localStorage.setItem(
      'printbox_notifications',
      JSON.stringify(notifications)
    );
  }, [notifications]);

  useEffect(() => {
    const checkDueTomorrow = async () => {
      if (!('Notification' in window)) return;
      if (Notification.permission !== 'granted') return;
      if (!('serviceWorker' in navigator)) return;

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const tomorrowStr = [
        tomorrow.getFullYear(),
        String(tomorrow.getMonth() + 1).padStart(2, '0'),
        String(tomorrow.getDate()).padStart(2, '0'),
      ].join('-');

      const dueList = prints.filter((p) => p.dueDate === tomorrowStr);

      if (dueList.length > 0) {
        try {
          const registration = await navigator.serviceWorker.ready;

          await registration.showNotification('PrintBox 提出リマインダー', {
            body: `明日(${tomorrowStr})提出のプリントが ${dueList.length}件あります！`,
            tag: `due-check-${tomorrowStr}`,
          });
        } catch (error) {
          console.error('Notification failed:', error);
        }
      }
    };

    void checkDueTomorrow();
  }, [prints]);

  const navigate = useCallback((r: Route) => {
    setShowAdd(false);
    setRoute(r);
  }, []);

  const goBack = useCallback(() => {
    if (route.name === 'folder-detail') {
      setRoute({ name: 'folders' });
      return;
    }

    if (route.name === 'print-detail') {
      const print = prints.find((p) => p.id === route.printId);

      setRoute(
        print
          ? { name: 'folder-detail', folderId: print.folderId }
          : { name: 'home' }
      );
      return;
    }

    setRoute({ name: 'home' });
  }, [route, prints]);

  const getGoogleCalendarAccessToken = useCallback(async () => {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      console.error('Google Calendar session error:', error);
      return null;
    }

    const session = data.session as
      | SessionWithProviderToken
      | null;

    const accessToken = session?.provider_token;

    if (!accessToken) {
      console.warn('Google Calendar token unavailable.');
      alert(
        'Google カレンダーの認証が必要です。設定画面から Google に再ログインしてください。'
      );
      return null;
    }

    return accessToken;
  }, []);

  const syncPrintToGoogleCalendar = useCallback(
    async (print: Print) => {
      const accessToken = await getGoogleCalendarAccessToken();

      if (!accessToken) return;

      try {
        if (print.dueDate) {
          await syncPrintCalendarEvent(accessToken, print);
          console.info('[PrintBox] Calendar sync succeeded');
        } else {
          await removePrintCalendarEvent(accessToken, print.id);
          console.info('[PrintBox] Calendar event removed');
        }
      } catch (error) {
        console.error('[PrintBox] Calendar sync failed:', error);
        alert(
          'Google カレンダーの同期に失敗しました。Googleへの再ログインや接続設定を確認してください。'
        );
      }
    },
    [getGoogleCalendarAccessToken]
  );

  const removePrintFromGoogleCalendar = useCallback(
    async (printId: string) => {
      const accessToken = await getGoogleCalendarAccessToken();

      if (!accessToken) return;

      try {
        await removePrintCalendarEvent(accessToken, printId);
        console.info('[PrintBox] Calendar event removed');
      } catch (error) {
        console.error('[PrintBox] Calendar event deletion failed:', error);
        alert(
          'Google カレンダーの予定を削除できませんでした。カレンダーを確認してください。'
        );
      }
    },
    [getGoogleCalendarAccessToken]
  );

  const addPrint = useCallback(
    (print: Print) => {
      setPrints((prev) => [print, ...prev]);
      setShowAdd(false);

      if (print.dueDate) {
        void syncPrintToGoogleCalendar(print);
      }
    },
    [syncPrintToGoogleCalendar]
  );

  const updatePrint = useCallback(
    async (updated: Print) => {
      setPrints((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );

      void syncPrintToGoogleCalendar(updated);

      try {
        const { error: deleteError } = await supabase
          .from('notification_schedules')
          .delete()
          .eq('print_id', updated.id);

        if (deleteError) {
          console.error('既存通知スケジュール削除エラー:', deleteError);
        }

        if (!updated.notificationEnabled) return;

        if (!updated.dueDate) {
          console.warn('通知を設定するには提出期限が必要です。');
          return;
        }

        const daysBefore = updated.notificationDaysBefore ?? 0;
        const [y, m, d] = updated.dueDate.split('-').map(Number);
        const notifyDateObj = new Date(
          y,
          (m || 1) - 1,
          (d || 1) - daysBefore
        );
        const notifyDateStr = [
          notifyDateObj.getFullYear(),
          String(notifyDateObj.getMonth() + 1).padStart(2, '0'),
          String(notifyDateObj.getDate()).padStart(2, '0'),
        ].join('-');

        const notificationTime = updated.notificationTime || '09:00';
        const notificationDateTime = `${notifyDateStr}T${notificationTime}:00`;

        const { error: insertError } = await supabase
          .from('notification_schedules')
          .insert({
            print_id: updated.id,
            title: updated.title,
            notification_time: notificationDateTime,
            sent: false,
          });

        if (insertError) {
          console.error('通知スケジュール登録エラー:', insertError);
          alert(
            `通知スケジュールの保存に失敗しました。\n${insertError.message}`
          );
          return;
        }

        console.log('通知スケジュールを保存しました:', notificationDateTime);
      } catch (error) {
        console.error('通知スケジュール処理エラー:', error);
      }
    },
    [syncPrintToGoogleCalendar]
  );

  const deletePrint = useCallback(
    async (id: string) => {
      await removePrintFromGoogleCalendar(id);

      try {
        const { error } = await supabase
          .from('notification_schedules')
          .delete()
          .eq('print_id', id);

        if (error) {
          console.error('通知スケジュール削除エラー:', error);
        }
      } catch (error) {
        console.error('通知スケジュール削除処理エラー:', error);
      }

      setPrints((prev) => prev.filter((p) => p.id !== id));
      goBack();
    },
    [goBack, removePrintFromGoogleCalendar]
  );

  const addFolder = useCallback((folder: Folder) => {
    setFolders((prev) => [...prev, folder]);
  }, []);

  const updateFolder = useCallback((updated: Folder) => {
    setFolders((prev) =>
      prev.map((f) => (f.id === updated.id ? updated : f))
    );
  }, []);

  const deleteFolder = useCallback((id: string) => {
    setFolders((prev) => prev.filter((f) => f.id !== id));
    setPrints((prev) => prev.filter((p) => p.folderId !== id));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, isRead: true, read: true }))
    );
  }, []);

  const activeTab: NavTab =
    route.name === 'folders' ||
    route.name === 'folder-detail' ||
    route.name === 'print-detail'
      ? 'folders'
      : route.name === 'schedule'
      ? 'schedule'
      : route.name === 'settings'
      ? 'settings'
      : 'home';

  const fontSizeStyle =
    fontSizeLevel === 1
      ? '13px'
      : fontSizeLevel === 3
      ? '17px'
      : '15px';

  const shared = {
    folders,
    prints,
    notifications,
    navigate,
    goBack,
  };

  const isAddSheetOpen =
    showAdd || route.name === 'capture' || route.name === 'create';

  return (
    <div
      className="h-full flex flex-col relative overflow-hidden"
      style={{
        backgroundColor: '#e5e7eb',
        maxWidth: '430px',
        margin: '0 auto',
        fontSize: fontSizeStyle,
      }}
    >
      <div className="flex-1 overflow-y-auto relative">
        {(route.name === 'home' ||
          route.name === 'capture' ||
          route.name === 'create') && (
          <HomeScreen
            {...shared}
            onNotificationClick={() => navigate({ name: 'notifications' })}
            onSearchClick={() => navigate({ name: 'search' })}
            onAddClick={() => setShowAdd(true)}
          />
        )}

        {route.name === 'folders' && (
          <FolderScreen
            {...shared}
            onAddFolder={addFolder}
            onUpdateFolder={updateFolder}
            onDeleteFolder={deleteFolder}
          />
        )}

        {route.name === 'folder-detail' && route.folderId && (
          <FolderDetailScreen
            {...shared}
            folderId={route.folderId}
          />
        )}

        {route.name === 'print-detail' && route.printId && (
          <PrintDetailScreen
            {...shared}
            printId={route.printId}
            onUpdate={updatePrint}
            onDelete={deletePrint}
          />
        )}

        {route.name === 'schedule' && (
          <ScheduleScreen {...shared} />
        )}

        {route.name === 'notifications' && (
          <NotificationsScreen
            {...shared}
            onMarkRead={markNotificationRead}
            onMarkAllRead={markAllNotificationsRead}
          />
        )}

        {route.name === 'search' && (
          <SearchScreen {...shared} />
        )}

        {route.name === 'favorites' && (
          <SearchScreen
            {...shared}
            initialFavorite={true}
            initialStatus="all"
          />
        )}

        {route.name === 'pending' && (
          <SearchScreen
            {...shared}
            initialFavorite={false}
            initialStatus="pending"
          />
        )}

        {route.name === 'completed' && (
          <SearchScreen
            {...shared}
            initialFavorite={false}
            initialStatus="submitted"
          />
        )}

        {route.name === 'settings' && (
          <SettingsScreen
            {...shared}
            fontSizeLevel={fontSizeLevel}
            setFontSizeLevel={setFontSizeLevel}
            user={user}
            authLoading={authLoading}
            onGoogleLogin={handleGoogleLogin}
            onLogout={handleLogout}
          />
        )}
      </div>

      {!isAddSheetOpen && (
        <BottomNavigation
          activeTab={activeTab}
          onHome={() => navigate({ name: 'home' })}
          onFolders={() => navigate({ name: 'folders' })}
          onAdd={() => setShowAdd(true)}
          onSchedule={() => navigate({ name: 'schedule' })}
          onSettings={() => navigate({ name: 'settings' })}
        />
      )}

      {isAddSheetOpen && (
        <AddPrintSheet
          folders={folders}
          onAdd={addPrint}
          onClose={() => {
            setShowAdd(false);
            if (route.name === 'capture' || route.name === 'create') {
              setRoute({ name: 'home' });
            }
          }}
          autoOpenCamera={route.name === 'capture'}
        />
      )}
    </div>
  );
}