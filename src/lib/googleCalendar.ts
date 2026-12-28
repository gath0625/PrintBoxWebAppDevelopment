
import type { Print } from '../types';

const CALENDAR_API =
  'https://www.googleapis.com/calendar/v3';

interface GoogleCalendarEvent {
  id: string;
  htmlLink?: string;
}

function createEvent(print: Print) {
  if (!print.dueDate) {
    throw new Error('提出期限が設定されていません。');
  }

  const description = [
    `教科：${print.subject || '未設定'}`,
    print.memo ? `メモ：${print.memo}` : '',
    `PrintBox ID：${print.id}`,
  ]
    .filter(Boolean)
    .join('\n');

  if (print.dueTime) {
    // 日本時間で登録する
    const start = `${print.dueDate}T${print.dueTime}:00+09:00`;
    const startDate = new Date(start);

    if (Number.isNaN(startDate.getTime())) {
      throw new Error('提出日時が正しくありません。');
    }

    const endDate = new Date(
      startDate.getTime() + 30 * 60 * 1000
    );

    return {
      summary: `提出期限：${print.title}`,
      description,
      start: {
        dateTime: startDate.toISOString(),
        timeZone: 'Asia/Tokyo',
      },
      end: {
        dateTime: endDate.toISOString(),
        timeZone: 'Asia/Tokyo',
      },
    };
  }

  // 時刻がなければ終日予定
  const [year, month, day] = print.dueDate
    .split('-')
    .map(Number);

  const date = new Date(
    Date.UTC(year, month - 1, day)
  );

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error('提出日が正しくありません。');
  }

  const nextDate = new Date(date);
  nextDate.setUTCDate(nextDate.getUTCDate() + 1);

  return {
    summary: `提出期限：${print.title}`,
    description,
    start: { date: print.dueDate },
    end: { date: nextDate.toISOString().slice(0, 10) },
  };
}

async function calendarRequest(
  accessToken: string,
  path: string,
  method: 'POST' | 'PUT',
  body: unknown
): Promise<GoogleCalendarEvent> {
  const response = await fetch(
    `${CALENDAR_API}${path}`,
    {
      method,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    throw new Error(
      `Google Calendar API error: ${response.status}`
    );
  }

  return response.json() as Promise<GoogleCalendarEvent>;
}

export async function createPrintCalendarEvent(
  accessToken: string,
  print: Print
): Promise<GoogleCalendarEvent> {
  return calendarRequest(
    accessToken,
    '/calendars/primary/events',
    'POST',
    createEvent(print)
  );
}

export async function updatePrintCalendarEvent(
  accessToken: string,
  eventId: string,
  print: Print
): Promise<GoogleCalendarEvent> {
  return calendarRequest(
    accessToken,
    `/calendars/primary/events/${encodeURIComponent(eventId)}`,
    'PUT',
    createEvent(print)
  );
}

const EVENT_MAP_KEY =
  'printbox_google_calendar_events';

function getEventMap(): Record<string, string> {
  try {
    return JSON.parse(
      localStorage.getItem(EVENT_MAP_KEY) || '{}'
    ) as Record<string, string>;
  } catch {
    return {};
  }
}

export async function syncPrintCalendarEvent(
  accessToken: string,
  print: Print
): Promise<void> {
  if (!print.dueDate) return;

  const eventMap = getEventMap();
  const eventId = eventMap[print.id];

  if (eventId) {
    // 更新に失敗しても勝手に新規登録しない
    const event = await updatePrintCalendarEvent(
      accessToken,
      eventId,
      print
    );

    eventMap[print.id] = event.id;
  } else {
    const event = await createPrintCalendarEvent(
      accessToken,
      print
    );

    eventMap[print.id] = event.id;
  }

  localStorage.setItem(
    EVENT_MAP_KEY,
    JSON.stringify(eventMap)
  );
}

export async function deletePrintCalendarEvent(
  accessToken: string,
  eventId: string
): Promise<void> {
  const response = await fetch(
    `${CALENDAR_API}/calendars/primary/events/${encodeURIComponent(eventId)}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  // すでに削除済みなら成功として扱う
  if (response.status === 404 || response.status === 410) {
    return;
  }

  if (!response.ok) {
    throw new Error(
      `Google Calendar delete error: ${response.status}`
    );
  }
}

export async function removePrintCalendarEvent(
  accessToken: string,
  printId: string
): Promise<void> {
  const eventMap = getEventMap();
  const eventId = eventMap[printId];

  // 対応する予定がなければ何もしない
  if (!eventId) return;

  await deletePrintCalendarEvent(accessToken, eventId);

  delete eventMap[printId];

  localStorage.setItem(
    EVENT_MAP_KEY,
    JSON.stringify(eventMap)
  );
}
