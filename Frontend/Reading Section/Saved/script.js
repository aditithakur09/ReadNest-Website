// -----------------------------
// USER LOGIN CHECK
// -----------------------------
const user = JSON.parse(localStorage.getItem("user"));
if (!user) window.location.href = "/Login-Page/Frontend/index.html";

const loggedUserEmail = user.email;
const SAVED_KEY = `savedBooks_${loggedUserEmail}`;

// Load saved items
let saved = JSON.parse(localStorage.getItem(SAVED_KEY)) || [];

// -----------------------------
// 1. RENDER SAVED BOOKS
// -----------------------------
function renderSaved() {
    const box = document.querySelector(".saved-box");

    // If empty
    if (saved.length === 0) {
        box.innerHTML = `<h2 class="empty-saved">No Saved Books</h2>`;
        return;
    }

    let html = "";

    saved.forEach(book => {
        html += `
        <div class="saved-card" data-id="${book.id}">
            
            <img src="${book.image}" onclick="openLink('${book.link}')">

            <div class="saved-info">
                <h3 onclick="openLink('${book.link}')">${book.title}</h3>

                <button class="remove-save" onclick="removeSaved('${book.id}', this)">
                    Remove
                </button>
            </div>

        </div>`;
    });

    box.innerHTML = html;
}

// -----------------------------
// 2. REMOVE BOOK
// -----------------------------
function removeSaved(id, btn) {
    saved = saved.filter(b => b.id != id);
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));

    const card = btn.closest(".saved-card");
    if (card) card.remove();

    // If all removed, show empty message
    if (saved.length === 0) renderSaved();

    updateBookmarkIcons();
}

// -----------------------------
// 3. OPEN PDF / LINK
// -----------------------------
function openLink(url) {
    window.open(url, "_blank");
}

// -----------------------------
// 4. UPDATE SAVE BUTTON ICONS ON CATEGORY PAGES
// -----------------------------
function updateBookmarkIcons() {
    const list = JSON.parse(localStorage.getItem(SAVED_KEY)) || [];

    document.querySelectorAll(".save-btn i").forEach(icon => {
        const parent = icon.closest(".books-photo");
        const title = parent.querySelector("p").innerText.trim();

        if (list.some(b => b.title === title)) {
            icon.classList.remove("fa-regular");
            icon.classList.add("fa-solid");
        } else {
            icon.classList.remove("fa-solid");
            icon.classList.add("fa-regular");
        }
    });
}

// -----------------------------
// RUN
// -----------------------------
renderSaved();

// Global (HTML inline click handlers)
window.removeSaved = removeSaved;
window.openLink = openLink;