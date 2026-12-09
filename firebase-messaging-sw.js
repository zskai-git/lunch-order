/* 揪團點餐：訂飯提醒通知（網頁推播）
   只負責「收到推播 → 跳通知 → 點了打開網頁」，不攔截任何網頁請求（不影響自動更新） */
const FB = {
  apiKey: 'AIzaSyDRvhglm1In1NWISq0vvnVjSX1jzXrnFhQ',
  authDomain: 'jiutuan-order.firebaseapp.com',
  projectId: 'jiutuan-order',
  storageBucket: 'jiutuan-order.firebasestorage.app',
  messagingSenderId: '69078170494',
  appId: '1:69078170494:web:3ee7ac044bdc0dd9fbd12f',
};
const HOME = new URL('./', self.registration.scope).href;

// 點通知：要放在 firebase.messaging() 之前，才能接手 Firebase 原本的點擊處理
self.addEventListener('notificationclick', e => {
  e.stopImmediatePropagation();
  e.notification.close();
  const msg = (e.notification.data && e.notification.data.FCM_MSG) || {};
  const d = msg.data || {};
  const gids = d.gids || '';
  const link = d.link || (msg.fcmOptions && msg.fcmOptions.link) || HOME;
  e.waitUntil((async () => {
    // Android 通知上的「已訂」按鈕：不用打開 App，直接記下來
    if (e.action === 'booked' && gids) {
      const at = Date.now(), by = String(d.by || '').slice(0, 20);
      const res = await Promise.all(gids.split(',').filter(Boolean).map(id =>
        fetch('https://firestore.googleapis.com/v1/projects/' + FB.projectId + '/databases/(default)/documents/groups/' + encodeURIComponent(id)
          + '?updateMask.fieldPaths=booked&key=' + FB.apiKey, {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields: { booked: { mapValue: { fields: { by: { stringValue: by }, at: { integerValue: String(at) } } } } } }),
        }).then(r => r.ok).catch(() => false)));
      if (res.every(Boolean)) return self.registration.showNotification('✅ 已記下：便當已訂', { tag: 'book', body: '大家的提醒都會消失' });
      // 沒存到就改成打開 App 讓人自己按
    }
    // 其他：打開 App（已經開著就叫它跳出「已訂」確認框）
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const c = list.find(x => x.url.indexOf(HOME) === 0);
    if (c) {
      c.postMessage({ book: gids });
      try { await c.focus(); return; } catch (err) { /* 叫不起來就開新的 */ }
    }
    await self.clients.openWindow(link);
  })());
});

importScripts('https://www.gstatic.com/firebasejs/11.0.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.0.2/firebase-messaging-compat.js');
firebase.initializeApp(FB);
// 推播內容有 notification 時，Firebase 會自動跳通知
firebase.messaging();

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
