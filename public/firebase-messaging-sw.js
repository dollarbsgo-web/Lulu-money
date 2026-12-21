importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");
firebase.initializeApp({apiKey:"AIzaSyDrSKD7xo1GFwIXSuUmmK-NMxx0AZ9EeK4",authDomain:"lulu-money-a2f9f.firebaseapp.com",projectId:"lulu-money-a2f9f",storageBucket:"lulu-money-a2f9f.firebasestorage.app",messagingSenderId:"1037901949052",appId:"1:1037901949052:web:f3f016bd15fbdf2156c1f9"});
const m=firebase.messaging();
m.onBackgroundMessage(p=>{ if(p.notification) return; const d=p.data||{}; self.registration.showNotification(d.title||"Lulu Money",{body:d.body||"",icon:d.icon||"/icon.svg",data:{url:d.url||"/"}}); });
self.addEventListener("notificationclick",e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||(e.notification.data&&e.notification.data.FCM_MSG&&e.notification.data.FCM_MSG.data&&e.notification.data.FCM_MSG.data.url)||"/";e.waitUntil(clients.openWindow(u));});
