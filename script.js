
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";

import {
    getMessaging,
    getToken,
    deleteToken,
    onMessage
} from "https://www.gstatic.com/firebasejs/12.10.0/firebase-messaging.js";


// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyA5e_RrbVScndyDseuB6OeVGqRzaxZkbNI",
    authDomain: "cloud-task-reminder-75d4e.firebaseapp.com",
    projectId: "cloud-task-reminder-75d4e",
    storageBucket: "cloud-task-reminder-75d4e.firebasestorage.app",
    messagingSenderId: "273217335405",
    appId: "1:273217335405:web:97c64803eafc4ea7800f64",
    databaseURL: "https://cloud-task-reminder-75d4e-default-rtdb.europe-west1.firebasedatabase.app/"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const messaging = getMessaging(app);


// Firebase Cloud Messaging VAPID key
const vapidKey =
    "BHm1oNFoa5pfQ204TtGdoRcMp5SFWSK8kl1JbmVg0EllwW4uzez9wc4BKWD8mdXYBYydYzAh0A3YJw9TTOqpGzk";


// Notification button
const notificationButton = document.getElementById(
    "enable-notifications"
);

if (notificationButton) {
    notificationButton.addEventListener(
        "click",
        enableNotifications
    );
}


// Enable push notifications and obtain the FCM token

async function enableNotifications() {
    try {
        const permission = await Notification.requestPermission();

        if (permission !== "granted") {
            alert("Notification permission was not granted.");
            return;
        }

        const serviceWorkerRegistration =
            await navigator.serviceWorker.register(
                "./firebase-messaging-sw.js"
            );

        await navigator.serviceWorker.ready;

        const options = {
            vapidKey: vapidKey,
            serviceWorkerRegistration: serviceWorkerRegistration
        };

        // Register the service worker with Firebase Messaging first.
        await getToken(messaging, options);

        // Now remove the previous token.
        await deleteToken(messaging);

        // Generate the replacement token.
        const token = await getToken(messaging, options);

        if (!token) {
            throw new Error("Firebase returned no FCM token.");
        }

        console.log("FRESH FCM TOKEN:", token);

        alert("Fresh token generated. Copy it from the console.");

    } catch (error) {
        console.error("Error refreshing FCM token:", error);
        alert("Token refresh failed. Check the browser console.");
    }
}


// Display push notifications received while the page is open
onMessage(messaging, async function (payload) {
    console.log("Foreground push message:", payload);

    const title =
        payload.notification?.title || "Task Reminder";

    const options = {
        body:
            payload.notification?.body ||
            "You have a reminder."
    };

    try {
        const registration = await navigator.serviceWorker.ready;

        await registration.showNotification(title, options);

        console.log(
            "Foreground notification displayed successfully."
        );
    } catch (error) {
        console.error(
            "Could not display foreground notification:",
            error
        );
    }
});


// Task management elements
const taskForm = document.getElementById("task-form");
const taskName = document.getElementById("task-name");
const taskTime = document.getElementById("task-time");
const taskList = document.getElementById("task-list");


// Display a message when there are no reminders
function showEmptyMessage() {
    taskList.innerHTML = "";

    const message = document.createElement("li");
    message.classList.add("empty-message");
    message.textContent = "No reminders yet.";

    taskList.appendChild(message);
}


// Display a single task
function displayTask(id, task) {
    const emptyMessage = document.querySelector(".empty-message");

    if (emptyMessage) {
        emptyMessage.remove();
    }

    const taskItem = document.createElement("li");
    taskItem.classList.add("task-item");

    const taskTitle = document.createElement("strong");
    taskTitle.textContent = task.name;

    const timeLabel = document.createElement("span");
    timeLabel.classList.add("task-time");
    timeLabel.textContent =
        new Date(task.dueTime).toLocaleString();

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.classList.add("delete-button");
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", async function () {
        try {
            await deleteDoc(doc(db, "tasks", id));

            taskItem.remove();

            if (taskList.children.length === 0) {
                showEmptyMessage();
            }
        } catch (error) {
            console.error("Error deleting reminder:", error);
            alert(
                "Could not delete the reminder. Please try again."
            );
        }
    });

    taskItem.appendChild(taskTitle);
    taskItem.appendChild(timeLabel);
    taskItem.appendChild(deleteButton);

    taskList.appendChild(taskItem);
}


// Load saved tasks from Firestore
async function loadTasks() {
    try {
        const tasksQuery = query(
            collection(db, "tasks"),
            orderBy("dueTime")
        );

        const snapshot = await getDocs(tasksQuery);

        taskList.innerHTML = "";

        if (snapshot.empty) {
            showEmptyMessage();
            return;
        }

        snapshot.forEach(function (taskDocument) {
            displayTask(
                taskDocument.id,
                taskDocument.data()
            );
        });
    } catch (error) {
        console.error("Error loading reminders:", error);
        alert(
            "Could not load reminders. Check your Firebase setup."
        );
    }
}


// Save a new task to Firestore
if (taskForm) {
    taskForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = taskName.value.trim();
        const dueTime = new Date(taskTime.value);

        if (
            !name ||
            !taskTime.value ||
            Number.isNaN(dueTime.getTime())
        ) {
            alert("Please enter a valid task and date/time.");
            return;
        }

        if (dueTime <= new Date()) {
            alert("Please choose a future date and time.");
            return;
        }

        try {
            const task = {
                name: name,
                dueTime: dueTime.toISOString()
            };

            const taskDocument = await addDoc(
                collection(db, "tasks"),
                task
            );

            displayTask(taskDocument.id, task);
            taskForm.reset();
        } catch (error) {
            console.error("Error saving reminder:", error);
            alert(
                "Could not save the reminder. " +
                "Check your Firebase setup."
            );
        }
    });
}


loadTasks();
export { app };