// BOOK ID URL se lena
import { BOOKS } from "./book.js";
const params = new URLSearchParams(window.location.search);
const bookId = Number(params.get("id")) || BOOKS[0].id;

// BOOK data find karna
const book = BOOKS.find(b => b.id === bookId) || BOOKS[0];
// Store selected book in LocalStorage
localStorage.setItem("selectedBook", JSON.stringify(book));

// DOM Elements
const titleEl = document.getElementById("book-title");
const authorEl = document.getElementById("book-author");
const imageEl = document.getElementById("book-image");
const descEl = document.getElementById("book-desc");
const pricesEl = document.getElementById("prices");
const metaBody = document.getElementById("meta-body");
const saveBtn = document.getElementById("saveBtn");
const addBagBtn = document.getElementById("addBagBtn");


// ---------------- BOOK RENDER ----------------

// Title / Author / Description
titleEl.textContent = book.title;
document.title = `${book.title} — ReadNest`;  // ⭐ ADDED THIS
authorEl.textContent = "by " + book.author;
descEl.textContent = book.description;

// Main image
imageEl.innerHTML = "";
if (book.images?.length) {
  const img = document.createElement("img");
  img.src = book.images[0];
  img.alt = book.title;
  imageEl.appendChild(img);
}

// -------- PRICE CARDS RENDER --------
pricesEl.innerHTML = "";

function createPriceCard(label, price, type) {
  const div = document.createElement("div");
  div.className = "price-card";
  div.setAttribute("data-type", type);
  div.setAttribute("data-price", price);

  div.innerHTML = `
      <div class="label">${label}</div>
      <div class="amount">₹ ${price}</div>
  `;
  return div;
}

if (book.newPrice) {
  pricesEl.appendChild(createPriceCard("New Book", book.newPrice, "new"));
}

if (book.oldPrice) {
  pricesEl.appendChild(createPriceCard("Used Book", book.oldPrice, "old"));
}


// --------- META TABLE ----------
metaBody.innerHTML = "";
function addMeta(key, value) {
  const tr = document.createElement("tr");
  tr.innerHTML = `<td>${key}</td><td>${value}</td>`;
  metaBody.appendChild(tr);
}
addMeta("Type", book.type || "-");
addMeta("Category", book.category || "-");
addMeta("Condition", book.condition || "-");


// ------------------------------------------------
//       PRICE SELECTION LOGIC
// ------------------------------------------------

let selectedPrice = null;
let selectedType = null;

// Price card selection
document.addEventListener("click", e => {
  const card = e.target.closest(".price-card");
  if (!card) return;

  document.querySelectorAll(".price-card").forEach(c => c.classList.remove("active"));
  card.classList.add("active");

  selectedPrice = Number(card.getAttribute("data-price"));
  selectedType = card.getAttribute("data-type");
});


// ------------------------------------------------
//       ADD TO BAG
// ------------------------------------------------
addBagBtn.onclick = () => {
  let cart = JSON.parse(localStorage.getItem("cart") || "[]");

  const hasBoth = book.newPrice && book.oldPrice;
  if (hasBoth && !selectedPrice) {
    alert("Please select New Book or Used Book first.");
    return;
  }
  const finalPrice = selectedPrice || book.newPrice || book.oldPrice;
  const finalType = selectedType || (book.newPrice ? "new" : "old");

  const existing = cart.find(ci => ci.id === book.id && Number(ci.price) === Number(finalPrice) && (ci.type || '') === finalType);

  if (existing) {
    if (existing.qty < 10) existing.qty = Number(existing.qty) + 1;
  } else {
    cart.push({
      id: book.id,
      title: book.title,
      author: book.author || "-",
      price: finalPrice,
      type: finalType,
      qty: 1,
      image: book.images && book.images[0]
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  addBagBtn.textContent = "Added ✓";
  setTimeout(() => addBagBtn.textContent = "Add to Bag", 1000);
};


// -------------------------------------------
// WISHLIST SYSTEM (user-specific)
// -------------------------------------------

const user = JSON.parse(localStorage.getItem("user"));

if (!user) {
  alert("Please login first!");
  window.location.href = "/Login-page/index.html";
}

const WISHLIST_KEY = `wishlist_${user.email}`;
let wishlist = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");

function updateHeartIcon() {
  const heartIcon = saveBtn.querySelector("i");

  if (wishlist.includes(book.id)) {
    heartIcon.classList.remove("fa-regular");
    heartIcon.classList.add("fa-solid");
    heartIcon.style.color = "#b94d73";
  } else {
    heartIcon.classList.remove("fa-solid");
    heartIcon.classList.add("fa-regular");
    heartIcon.style.color = "black";
  }
}
updateHeartIcon();

// Toggle wishlist
saveBtn.addEventListener("click", () => {
  if (wishlist.includes(book.id)) {
    wishlist = wishlist.filter(id => id !== book.id);
  } else {
    wishlist.push(book.id);
  }

  localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  updateHeartIcon();
});

// -------------------------------------------
// BUY NOW BUTTON LOGIC (same as cart page)
// -------------------------------------------

const buyNowBtn = document.getElementById("buyNowBtn");

buyNowBtn.addEventListener("click", () => {
  let cart = JSON.parse(localStorage.getItem("cart") || "[]");

  const hasBoth = book.newPrice && book.oldPrice;
  if (hasBoth && !selectedPrice) {
    alert("Please select New Book or Used Book first.");
    return;
  }

  const finalPrice = selectedPrice || book.newPrice || book.oldPrice;
  const finalType = selectedType || (book.newPrice ? "new" : "old");

  // Add temporary single item in cart (qty = 1)
  const tempItem = {
    id: book.id,
    title: book.title,
    author: book.author || "-",
    price: finalPrice,
    type: finalType,
    qty: 1,
    image: book.images && book.images[0]
  };

  // Show confirmation with details
  alert(`Buy Now:
${tempItem.title}
Qty: ${tempItem.qty}
Total: ₹${(tempItem.price * tempItem.qty).toFixed(0)}`);
});
