/* 揪團點餐：訂飯提醒通知（網頁推播）
   只負責「收到推播 → 跳通知 → 點了打開網頁」，不攔截任何網頁請求（不影響自動更新） */
importScripts('https://www.gstatic.com/firebasejs/11.0.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.0.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyDRvhglm1In1NWISq0vvnVjSX1jzXrnFhQ',
  authDomain: 'jiutuan-order.firebaseapp.com',
  projectId: 'jiutuan-order',
  storageBucket: 'jiutuan-order.firebasestorage.app',
  messagingSenderId: '69078170494',
  appId: '1:69078170494:web:3ee7ac044bdc0dd9fbd12f',
});
// 推播內容有 notification 時，Firebase 會自動跳通知，點通知會打開 fcm_options.link
firebase.messaging();

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
