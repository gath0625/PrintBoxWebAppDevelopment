import { supabase } from './lib/supabase'

function urlBase64ToUint8Array(
  base64String: string,
): Uint8Array {
  const normalized = base64String
    .trim()
    .replace(/\s+/g, '')

  const padding = '='.repeat(
    (4 - (normalized.length % 4)) % 4,
  )

  const base64 = (normalized + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/')

  const rawData = window.atob(base64)

  return Uint8Array.from(
    [...rawData].map((char) => char.charCodeAt(0)),
  )
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.log(
      'このブラウザは通知に対応していません',
    )
    return false
  }

  const permission =
    await Notification.requestPermission()

  return permission === 'granted'
}

export async function subscribeToPush(): Promise<boolean> {
  try {
    if (!('serviceWorker' in navigator)) {
      console.error(
        'Service Workerに対応していません',
      )
      return false
    }

    if (!('PushManager' in window)) {
      console.error(
        'Push通知に対応していません',
      )
      return false
    }

    const vapidPublicKey =
      import.meta.env.VITE_VAPID_PUBLIC_KEY?.trim()

    if (!vapidPublicKey) {
      console.error(
        'VITE_VAPID_PUBLIC_KEYが設定されていません',
      )
      return false
    }

    const applicationServerKey =
      urlBase64ToUint8Array(vapidPublicKey)

    console.log(
      'VAPID公開鍵チェック:',
      '文字数 =',
      vapidPublicKey.length,
      'バイト数 =',
      applicationServerKey.byteLength,
      '先頭バイト =',
      applicationServerKey[0],
    )

    if (
      applicationServerKey.byteLength !== 65 ||
      applicationServerKey[0] !== 4
    ) {
      console.error(
        'VAPID公開鍵の形式が正しくありません',
      )
      return false
    }

    const registration =
      await navigator.serviceWorker.ready

    let subscription =
      await registration.pushManager.getSubscription()

    if (!subscription) {
      subscription =
        await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey:
            applicationServerKey as BufferSource,
        })
    }

    const subscriptionJson =
      subscription.toJSON()

    if (
      !subscriptionJson.endpoint ||
      !subscriptionJson.keys?.p256dh ||
      !subscriptionJson.keys?.auth
    ) {
      console.error(
        'Push購読情報を取得できませんでした',
      )
      return false
    }

    // すでに同じ端末の購読情報があるか確認
    const {
      data: existingSubscription,
      error: findError,
    } = await supabase
      .from('push_subscriptions')
      .select('id')
      .eq(
        'endpoint',
        subscriptionJson.endpoint,
      )
      .maybeSingle()

    if (findError) {
      console.error(
        '既存のPush購読情報の確認に失敗:',
        findError,
      )
      return false
    }

    // なければ新しく保存
    if (!existingSubscription) {
      const { error: insertError } =
        await supabase
          .from('push_subscriptions')
          .insert({
            endpoint:
              subscriptionJson.endpoint,
            p256dh:
              subscriptionJson.keys.p256dh,
            auth:
              subscriptionJson.keys.auth,
          })

      if (insertError) {
        console.error(
          'Push購読情報の保存に失敗:',
          insertError,
        )
        return false
      }
    }

    console.log(
      'Push通知の登録に成功しました',
    )

    return true
  } catch (error) {
    console.error(
      'Push通知登録エラー:',
      error,
    )

    return false
  }
}

export async function showTestNotification(): Promise<void> {
  try {
    if (!('Notification' in window)) {
      console.error(
        'このブラウザは通知に対応していません',
      )
      return
    }

    if (Notification.permission !== 'granted') {
      console.error(
        '通知権限が許可されていません',
      )
      return
    }

    if (!('serviceWorker' in navigator)) {
      console.error(
        'Service Workerに対応していません',
      )
      return
    }

    // 起動中のService Workerを取得
    const registration =
      await navigator.serviceWorker.ready

    // Service Worker経由で通知を表示
    await registration.showNotification(
      'PrintBox',
      {
        body: '通知テストです！🔔',
        tag: 'printbox-test',
      },
    )

    console.log(
      '✅ テスト通知を表示しました',
    )
  } catch (error) {
    console.error(
      'テスト通知の表示に失敗しました:',
      error,
    )
  }
}