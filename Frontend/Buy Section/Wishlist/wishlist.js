// 1. GET LOGGED USER
const user = JSON.parse(localStorage.getItem("user"));
if (!user) {
    window.location.href = "/Login-Page/Frontend/index.html";
}

const loggedUserEmail = user.email;
const WISHLIST_KEY = `wishlist_${loggedUserEmail}`;

let wishlist = JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];

// BOOKS DATA
import { BOOKS } from "../Book-detail/book.js";

// 2. RENDER WISHLIST
function renderWishlist() {
    const box = document.querySelector(".release-box");

    if (wishlist.length === 0) {
        box.innerHTML = `
        <h2 style="text-align:center;padding:40px;color:#b94d73;">
            Your Wishlist is Empty
        </h2>`;
        return;
    }

    let html = "";

    wishlist.forEach(id => {
        const book = BOOKS.find(b => b.id == id);
        if (!book) return;

        html += `
        <div class="wishlist-card" data-id="${book.id}">
            <img src="${book.images[0]}" alt="book" onclick="openDetail(${book.id})">

            <div class="wishlist-details">
                <h3 onclick="openDetail(${book.id})">${book.title}</h3>
                <p>Author: ${book.author}</p>

                <div class="price-box">
                    <span class="price-new">New Price: ₹${book.newPrice}</span>
                    <span class="price-old">Old Price: ₹${book.oldPrice}</span>
                </div>

                <p>Condition: ${book.condition}</p>

                <button class="remove-btn" onclick="removeFromWishlist(${book.id}, this)">
                    Remove
                </button>
            </div>
        </div>`;
    });

    box.innerHTML = html;
}

// 3. REMOVE BOOK — INSTANT REMOVE VERSION
function removeFromWishlist(bookId, btn) {
    // Update array
    wishlist = wishlist.filter(id => id !== bookId);

    // Save updated list
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));

    // 🔥 INSTANT REMOVE WITHOUT RELOAD
    const card = btn.closest(".wishlist-card");
    if (card) card.remove();

    // If empty → show empty message
    if (wishlist.length === 0) renderWishlist();

    // Update hearts globally
    updateAllHeartIcons();
}

function updateAllHeartIcons() {
    const list = JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];

    document.querySelectorAll(".heart-icon").forEach(icon => {
        const id = parseInt(icon.dataset.id);

        if (list.includes(id)) {
            icon.classList.add("filled");
        } else {
            icon.classList.remove("filled");
        }
    });
}

// 4. OPEN DETAIL PAGE
function openDetail(id) {
    window.location.href = `../Book-detail/index.html?id=${id}`;
}

renderWishlist();

// Make functions global
window.removeFromWishlist = removeFromWishlist;
window.openDetail = openDetail;