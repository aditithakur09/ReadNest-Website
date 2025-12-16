// CHECK LOGIN
const user = JSON.parse(localStorage.getItem("user"));

if (!user) {
    alert("Please login first!");
    window.location.href = "/Login-page/index.html";
}

const WISHLIST_KEY = `wishlist_${user.email}`;
let wishlist = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");


// APPLY HEART COLOR ON PAGE LOAD
document.querySelectorAll(".save-btn").forEach(btn => {
    const id = Number(btn.dataset.id);
    const icon = btn.querySelector("i");

    if (wishlist.includes(id)) {
        icon.classList.remove("fa-regular");
        icon.classList.add("fa-solid");
        icon.style.color = "#b94d73";
    }
});


// CLICK EVENT FOR EVERY HEART
document.querySelectorAll(".save-btn").forEach(btn => {
    btn.addEventListener("click", function (event) {
        event.stopPropagation();

        const id = Number(btn.dataset.id);
        const icon = btn.querySelector("i");

        if (wishlist.includes(id)) {
            // remove
            wishlist = wishlist.filter(x => x !== id);
            icon.classList.remove("fa-solid");
            icon.classList.add("fa-regular");
            icon.style.color = "black";

        } else {
            // add
            wishlist.push(id);
            icon.classList.remove("fa-regular");
            icon.classList.add("fa-solid");
            icon.style.color = "#b94d73";
        }

        localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    });
});

import { BOOKS } from "../Book-detail/book.js";

const searchInput = document.querySelector(".search-bar");
const searchButton = document.querySelector(".search-button");
const suggestionsList = document.querySelector(".suggestions-list");

// Live suggestion feature
searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase().trim();
  
  suggestionsList.innerHTML = "";
  if (!query) {
    suggestionsList.style.display = "none";
    return;
  }

  const results = BOOKS.filter(book =>
    book.title.toLowerCase().startsWith(query)
  );

  if (!results.length) {
    suggestionsList.style.display = "none";
    return;
  }

  results.forEach(book => {
    const li = document.createElement("li");
    li.textContent = book.title;

    // Click to select book in input
    li.addEventListener("click", () => {
      searchInput.value = book.title;
      suggestionsList.style.display = "none";
    });

    suggestionsList.appendChild(li);
  });

  suggestionsList.style.display = "block";
});

// Search button click → redirect to book detail page
searchButton.addEventListener("click", () => {
  const bookName = searchInput.value.trim().toLowerCase();
  const selectedBook = BOOKS.find(b => b.title.toLowerCase() === bookName);

  if (!selectedBook) {
    alert("Book not found");
    return;
  }

  window.location.href = `/Buy Section/Book-detail/index.html?id=${selectedBook.id}`;
});