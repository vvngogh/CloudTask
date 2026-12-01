
importScripts(
    "https://www.gstatic.com/firebasejs/12.10.0/firebase-app-compat.js"
);

importScripts(
    "https://www.gstatic.com/firebasejs/12.10.0/firebase-messaging-compat.js"
);

firebase.initializeApp({
    apiKey: "AIzaSyD11eaHcBgRPzDCU8rUk9IwxfLA2BGtqVI",
    authDomain: "cloud-computing-task-19bf1.firebaseapp.com",
    projectId: "cloud-computing-task-19bf1",
    storageBucket: "cloud-computing-task-19bf1.firebasestorage.app",
    messagingSenderId: "459175942612",
    appId: "1:459175942612:web:dbca7c0fb5cc08116f9e41",
    measurementId: "G-58YLR8SSJW"
});

const messaging = firebase.messaging();

// Firebase automatically displays notification payloads
// when the website is in the background.
// Do not call showNotification() here, or they may appear twice.
messaging.onBackgroundMessage(function (payload) {
    console.log("Background push message:", payload);
});