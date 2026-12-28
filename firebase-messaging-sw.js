importScripts("https://www.gstatic.com/firebasejs/11.6.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.6.0/firebase-messaging-compat.js");
const cfg = {
  apiKey: "AIzaSyASzpnQeuOrttYSsb4eHFQ74kha9lwZ0ZA",
  authDomain: "vibely-9f177.firebaseapp.com",
  projectId: "vibely-9f177",
  storageBucket: "vibely-9f177.firebasestorage.app",
  messagingSenderId: "860081568620",
  appId: "1:860081568620:web:4d1784ee5ae14f13d61149"
};
if (cfg?.apiKey) {
  firebase.initializeApp(cfg);
  const messaging = firebase.messaging();
  messaging.onBackgroundMessage(payload => {
    const title = payload.data?.title || "VIBELY";
    self.registration.showNotification(title, {
      body: payload.data?.body || "Tens uma nova notificação.",
      data: payload.data || {},
      icon: "./icon-192.png",
      badge: "./icon-192.png"
    });
  });
}
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const link = event.notification.data?.link || "./";
  event.waitUntil(clients.matchAll({type:"window", includeUncontrolled:true}).then(list => {
    for (const c of list) if ("focus" in c) { c.navigate(link); return c.focus(); }
    return clients.openWindow(link);
  }));
});
