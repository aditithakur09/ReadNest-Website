// -------------------------
// 📌 READ SECTION SEARCH SYSTEM
// -------------------------
document.addEventListener("DOMContentLoaded", () => {
    // 1) User check
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return; // Not logged in — do nothing

    // Key for saved books specific to the user
    const SAVED_KEY = `savedBooks_${user.email}`;
    let saved = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");

    // Helper: ensure an <i> icon exists inside the button and return it
    function ensureIcon(btn) {
        let icon = btn.querySelector("i");
        if (!icon) {
            icon = document.createElement("i");
            // Default to regular (outline) bookmark icon
            icon.classList.add("fa-regular", "fa-bookmark");
            btn.innerHTML = "";
            btn.appendChild(icon);
        }
        return icon;
    }

    // Helper: check if a book is saved by its title
    function isSavedByTitle(title) {
        return saved.some(b => b.title === title);
    }

    // Update icon classes according to saved state
    function setIconState(iconEl, shouldBeFilled) {
        if (shouldBeFilled) {
            iconEl.classList.remove("fa-regular");
            iconEl.classList.add("fa-solid");
        } else {
            iconEl.classList.remove("fa-solid");
            iconEl.classList.add("fa-regular");
        }
    }

    // Main: attach listeners to all .save-btn
    document.querySelectorAll(".save-btn").forEach((btn, index) => {
        const icon = ensureIcon(btn);

        // Find parent book block and data
        const parent = btn.closest(".books-photo");
        if (!parent) return;

        const titleEl = parent.querySelector("p");
        const linkEl = parent.querySelector("a");
        const photoEl = parent.querySelector(".photo");

        const title = titleEl ? titleEl.innerText.trim() : `untitled_${index}`;
        const link = linkEl ? linkEl.href : "";
        const bg = photoEl ? getComputedStyle(photoEl).backgroundImage : "";
        const image = bg ? bg.slice(5, -2) : ""; // remove url("...")

        // Restore state on load
        setIconState(icon, isSavedByTitle(title));
        if (isSavedByTitle(title)) btn.classList.add("filled");

        // Click handler (toggle save)
        btn.addEventListener("click", (e) => {
            e.preventDefault();

            const currentlySaved = isSavedByTitle(title);

            if (currentlySaved) {
                // Remove from saved
                saved = saved.filter(b => b.title !== title);
                setIconState(icon, false);
                btn.classList.remove("filled");
            } else {
                // Add to saved
                const bookObj = { id: Date.now() + "_" + index, title, image, link };
                saved.push(bookObj);
                setIconState(icon, true);
                btn.classList.add("filled");
            }

            // Store updated saved books in localStorage
            localStorage.setItem(SAVED_KEY, JSON.stringify(saved));

            // Sync other buttons with the same title on the page
            document.querySelectorAll(".save-btn").forEach(otherBtn => {
                const otherParent = otherBtn.closest(".books-photo");
                if (!otherParent) return;

                const otherTitleEl = otherParent.querySelector("p");
                if (!otherTitleEl) return;

                const otherTitle = otherTitleEl.innerText.trim();
                if (otherTitle === title && otherBtn !== btn) {
                    const otherIcon = ensureIcon(otherBtn);
                    setIconState(otherIcon, !currentlySaved);

                    if (!currentlySaved) otherBtn.classList.add("filled");
                    else otherBtn.classList.remove("filled");
                }
            });
        });
    });
});

const searchInput = document.querySelector(".search-bar");
const searchButton = document.querySelector(".search-button");

// Create suggestion box (if not in HTML)
let suggestionsList = document.querySelector(".suggestions-list");
if (!suggestionsList) {
    suggestionsList = document.createElement("ul");
    suggestionsList.classList.add("suggestions-list");
    document.querySelector(".search-container").appendChild(suggestionsList);
}

// STEP 1: Extract all books from HTML
const HTML_BOOKS = [...document.querySelectorAll(".books-photo")].map(block => {
    const title = block.querySelector("p")?.innerText.trim() || "";
    const link = block.querySelector("a")?.href || "";
    return { title, link };
});

// STEP 2: Live suggestions
searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    suggestionsList.innerHTML = "";

    if (!q) {
        suggestionsList.style.display = "none";
        return;
    }

    const results = HTML_BOOKS.filter(b =>
        b.title.toLowerCase().startsWith(q)
    );

    if (!results.length) {
        suggestionsList.style.display = "none";
        return;
    }

    results.forEach(b => {
        const li = document.createElement("li");
        li.textContent = b.title;

        li.addEventListener("click", () => {
            searchInput.value = b.title;
            suggestionsList.style.display = "none";
        });

        suggestionsList.appendChild(li);
    });

    suggestionsList.style.display = "block";
});

// STEP 3: Search click → open Google Drive link
searchButton.addEventListener("click", () => {
    const name = searchInput.value.trim().toLowerCase();

    const book = HTML_BOOKS.find(b =>
        b.title.toLowerCase() === name
    );

    if (!book) {
        alert("Book not found!");
        return;
    }

    // open book link
    window.open(book.link, "_blank");
});