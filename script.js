
// Select HTML elements
const addButton = document.querySelector(".add-btn");
const notesGrid = document.querySelector(".notes-grid");
const searchInput = document.querySelector(".header input");

let currentFilter = "all";
const STORAGE_KEY = "notenest_notes";

// Get starter notes from HTML
function getStarterNotes() {
    return Array.from(
        notesGrid.querySelectorAll(".note-card")
    ).map(card => ({
        id: crypto.randomUUID(),
        title: card.querySelector("h3").textContent,
        content: card.querySelector("p").textContent,
        date: card.querySelector("small").textContent,
        isFavorite: false,
        isArchived: false,
        isDeleted: false
    }));
}

// Load notes
function loadNotes() {
    const savedNotes = localStorage.getItem(STORAGE_KEY);

    if (savedNotes !== null) {
        try {
            const parsedNotes = JSON.parse(savedNotes);

            if (Array.isArray(parsedNotes)) {
                return parsedNotes;
            }
        } catch (error) {
            console.error("Could not load notes:", error);
        }
    }

    return getStarterNotes();
}

// Notes array
let notes = loadNotes();

// Add default properties to older notes
notes.forEach(function(note) {
    if (note.isFavorite === undefined) {
        note.isFavorite = false;
    }

    if (note.isArchived === undefined) {
        note.isArchived = false;
    }

    if (note.isDeleted === undefined) {
        note.isDeleted = false;
    }
});

// Save notes
function saveNotes() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(notes)
    );
}

// Display notes
function displayNotes(searchText = "") {
    notesGrid.innerHTML = "";

    const filteredNotes = notes.filter(function(note) {
        const title = note.title.toLowerCase();
        const content = note.content.toLowerCase();
        const search = searchText.toLowerCase().trim();

        const matchesSearch =
            title.includes(search) ||
            content.includes(search);

        let matchesFilter = false;

        if (currentFilter === "all") {
            matchesFilter =
                !note.isDeleted && !note.isArchived;
        }

        else if (currentFilter === "favorites") {
            matchesFilter =
                !note.isDeleted &&
                !note.isArchived &&
                note.isFavorite;
        }

        else if (currentFilter === "archived") {
            matchesFilter =
                !note.isDeleted && note.isArchived;
        }

        else if (currentFilter === "trash") {
            matchesFilter = note.isDeleted;
        }

        return matchesSearch && matchesFilter;
    });

    // Empty message
    if (filteredNotes.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No notes found!";
        message.classList.add("no-notes");
        notesGrid.appendChild(message);
        return;
    }

    // Create note cards
    filteredNotes.forEach(function(note) {
        const card = document.createElement("div");
        card.classList.add("note-card");

        const title = document.createElement("h3");
        title.textContent = note.title;

        const content = document.createElement("p");
        content.textContent = note.content;

        const date = document.createElement("small");
        date.textContent = note.date;

        const actions = document.createElement("div");
        actions.classList.add("note-actions");

        function createButton(text, className, action) {
            const button = document.createElement("button");
            button.textContent = text;
            button.classList.add(className);
            button.dataset.action = action;
            button.dataset.id = note.id;
            return button;
        }

        // Trash notes
        if (note.isDeleted) {
            actions.appendChild(
                createButton("↩️ Restore", "restore-btn", "recover")
            );

            actions.appendChild(
                createButton("Delete Permanently", "delete-btn", "permanent-delete")
            );
        }

        // Active or archived notes
        else {
            actions.appendChild(
                createButton("Edit", "edit-btn", "edit")
            );

            actions.appendChild(
                createButton("Delete", "delete-btn", "delete")
            );

            actions.appendChild(
                createButton(
                    note.isFavorite ? "❤️" : "♡",
                    "favorite-btn",
                    "favorite"
                )
            );

            if (note.isArchived) {
                actions.appendChild(
                    createButton("↩️ Restore", "restore-btn", "restore")
                );
            } else {
                actions.appendChild(
                    createButton("📥", "archive-btn", "archive")
                );
            }
        }

        card.appendChild(title);
        card.appendChild(content);
        card.appendChild(date);
        card.appendChild(actions);

        notesGrid.appendChild(card);
    });
}

// Create new note
addButton.addEventListener("click", function() {
    const title = prompt("Enter your note title:");

    if (title === null || !title.trim()) {
        return;
    }

    const content = prompt("Write your note:");

    if (content === null || !content.trim()) {
        return;
    }

    const newNote = {
        id: crypto.randomUUID(),
        title: title.trim(),
        content: content.trim(),
        date: "Just now",
        isFavorite: false,
        isArchived: false,
        isDeleted: false
    };

    notes.push(newNote);
    saveNotes();
    displayNotes(searchInput.value);
});

// Handle all note actions
notesGrid.addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) return;

    const noteId = button.dataset.id;
    const action = button.dataset.action;

    const note = notes.find(function(item) {
        return item.id === noteId;
    });

    if (!note) return;

    // Favorite
    if (action === "favorite") {
        note.isFavorite = !note.isFavorite;
    }

    // Archive
    else if (action === "archive") {
        note.isArchived = true;
    }

    // Restore from Archive
    else if (action === "restore") {
        note.isArchived = false;
    }

    // Move to Trash
    else if (action === "delete") {
        if (!confirm("Move this note to Trash?")) return;
        note.isDeleted = true;
    }

    // Recover from Trash
    else if (action === "recover") {
        note.isDeleted = false;
    }

    // Permanently delete
    else if (action === "permanent-delete") {
        if (!confirm("Permanently delete this note?")) return;

        notes = notes.filter(function(item) {
            return item.id !== noteId;
        });
    }

    // Edit
    else if (action === "edit") {
        const newTitle = prompt("Edit note title:", note.title);

        if (newTitle === null || !newTitle.trim()) return;

        const newContent = prompt("Edit note content:", note.content);

        if (newContent === null || !newContent.trim()) return;

        note.title = newTitle.trim();
        note.content = newContent.trim();
    }

    saveNotes();
    displayNotes(searchInput.value);
});

// Search
searchInput.addEventListener("input", function() {
    displayNotes(searchInput.value);
});

// Sidebar filtering
const sidebarItems = document.querySelectorAll(".sidebar-item");

sidebarItems.forEach(function(item) {
    item.addEventListener("click", function(event) {
        event.preventDefault();

        currentFilter = item.dataset.filter;

        sidebarItems.forEach(function(sidebarItem) {
            sidebarItem.classList.remove("active");
        });

        item.classList.add("active");

        displayNotes(searchInput.value);
    });
});

// Display saved notes
displayNotes();
saveNotes();
