// 1. Import Firebase
import { app } from "./script.js";

import {
    getDatabase,
    ref,
    push,
    onValue
} from "https://www.gstatic.com/firebasejs/12.10.0/firebase-database.js";


// 2. Initialize Realtime Database
const database = getDatabase(app);

const attachmentsRef = ref(database, "attachments/");

console.log("Realtime Database initialized");


// 3. Get HTML elements
const attachForm = document.getElementById("attach-form");
const attachTitle = document.getElementById("attach-title");
const attachNote = document.getElementById("attach-note");
const attachImage = document.getElementById("attach-image");
const attachList = document.getElementById("attach-list");


// 4. Temporary image upload function
// Will be replaced by Member B's function
async function uploadImage(file) {
    return "https://placehold.co/300x200";
}


// 5. Save attachment to Realtime Database
attachForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const title = attachTitle.value.trim();
    const note = attachNote.value.trim();
    const file = attachImage.files[0];

    // Validate input
    if (!title || !note || !file) {
        alert("Please fill all fields and choose an image.");
        return;
    }

    try {

        // Get image URL
        const imageUrl = await uploadImage(file);

        // Save data to Firebase
        await push(attachmentsRef, {
            title,
            note,
            imageUrl,
            createdAt: Date.now()
        });

        console.log("Attachment saved successfully");

        alert("Attachment added successfully!");

        // Clear form
        attachForm.reset();

    } catch (error) {

        console.error("Error saving attachment:", error);

        alert("Failed to save attachment.");

    }
});
// 6. Retrieve and display attachments
onValue(attachmentsRef, (snapshot) => {

    attachList.innerHTML = "";

    if (!snapshot.exists()) {
        attachList.textContent = "No attachments yet.";
        return;
    }

    snapshot.forEach((childSnapshot) => {

        const attachment = childSnapshot.val();

        const item = document.createElement("li");

        const title = document.createElement("h3");
        title.textContent = attachment.title;

        const note = document.createElement("p");
        note.textContent = attachment.note;

        const image = document.createElement("img");
        image.src = attachment.imageUrl;
        image.alt = attachment.title;
        image.style.width = "100%";
        image.style.maxWidth = "250px";
        image.style.borderRadius = "10px";

        item.append(title, note, image);

        attachList.appendChild(item);
    });

}, (error) => {
    console.error("Error reading attachments:", error);
});