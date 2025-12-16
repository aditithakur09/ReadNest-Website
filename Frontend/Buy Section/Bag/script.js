let cart = JSON.parse(localStorage.getItem("cart") || "[]");

// UTIL: save
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// RENDER
function renderCart() {
  const container = document.getElementById("items-container");
  container.innerHTML = "";

  if (!cart.length) {
    container.innerHTML = `<div class="empty-msg">Your Bag is empty</div>`;
    updateTotals();
    return;
  }

  cart.forEach((item, idx) => {
    // card
    const card = document.createElement("div");
    card.className = "cart-card";
    card.dataset.index = idx;

    // image — if image path inside item, use; else try to derive (optional)
    let imgSrc = item.image || (item.images && item.images[0]) || "../placeholder.jpg";

    card.innerHTML = `
      <img src="${imgSrc}" alt="${escapeHtml(item.title)}" />
      <div class="cart-info">
        <h4 class="card-title" data-id="${item.id}">${escapeHtml(item.title)}</h4>
        <p class="card-author">Author: ${escapeHtml(item.author ? item.author : 'Unknown')}</p>
        <div class="price-row">
          <div class="price">₹ ${Number(item.price).toFixed(0)}</div>
          <div class="type-badge">${escapeHtml(item.type || '')}</div>
        </div>

        <div class="controls">
        <div class="control-box1">
        <button class="btn small primary buy-now-item">Buy Now</button>
        <div class="qty-box">
        <button class="qty-btn btn-decr"><i class="fa-solid fa-caret-down"></i></button>
        <div class="qty-val">${item.qty}</div>
        <button class="qty-btn btn-incr"><i class="fa-solid fa-caret-up"></i></button>
        </div>
        </div>
        <div>
        <button class="btn small remove-btn" data-remove>Remove</button></div>
        </div>

    `;

    // append
    container.appendChild(card);

    // event listeners:
    const btnIncr = card.querySelector(".btn-incr");
    const btnDecr = card.querySelector(".btn-decr");
    const qtyVal = card.querySelector(".qty-val");
    const removeBtn = card.querySelector("[data-remove]");
    const buyNowBtn = card.querySelector(".buy-now-item");
    const imgEl = card.querySelector("img");
    const titleEl = card.querySelector(".card-title");

    // open detail on image or title click
    imgEl.addEventListener("click", () => openDetail(item.id));
    titleEl.addEventListener("click", () => openDetail(item.id));

    btnIncr.addEventListener("click", () => {
      if (item.qty < 10) {
        item.qty++;
        qtyVal.textContent = item.qty;
        saveCart();
        updateTotals();
      }
    });

    btnDecr.addEventListener("click", () => {
      if (item.qty > 1) {
        item.qty--;
        qtyVal.textContent = item.qty;
        saveCart();
        updateTotals();
      }
    });

    removeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      removeItem(idx, card);
    });

    buyNowBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      // placeholder action — single item buy
      alert(`Buy Now clicked for:\n${item.title}\nQty: ${item.qty}\nTotal: ₹${(item.price * item.qty).toFixed(0)}`);
    });
  });

  updateTotals();
}

// remove item instantly
function removeItem(index, cardEl) {
  cart.splice(index, 1);
  saveCart();
  if (cardEl) cardEl.remove();
  // if now empty, re-render to show empty msg
  if (!cart.length) renderCart();
  else updateTotals();
}

// totals
function updateTotals() {
  const totalItemsEl = document.getElementById("total-items");
  const subtotalEl = document.getElementById("subtotal");
  const totalEl = document.getElementById("total");

  let totalItems = 0;
  let subtotal = 0;

  cart.forEach(i => {
    totalItems += Number(i.qty);
    subtotal += Number(i.price) * Number(i.qty);
  });

  totalItemsEl.textContent = totalItems;
  subtotalEl.textContent = `₹${subtotal.toFixed(0)}`;
  totalEl.textContent = `₹${subtotal.toFixed(0)}`;
}

// Place Order (global)
document.addEventListener("DOMContentLoaded", () => {
  const placeOrderBtn = document.getElementById("placeOrderBtn");
  placeOrderBtn.addEventListener("click", () => {
    if (!cart.length) {
      alert("Your bag is empty.");
      return;
    }
    // placeholder - implement real checkout later
    alert(`Order placed for ${cart.length} items, total ${document.getElementById("total").textContent}`);
    // optionally clear cart:
    // cart = []; saveCart(); renderCart();
  });

  renderCart();
});

// helper open detail
function openDetail(id) {
  window.location.href = `../Book-detail/index.html?id=${id}`;
}

// small helper to escape html for safety
function escapeHtml(str) {
  if (!str) return "";
  return String(str).replace(/[&<>"']/g, function (m) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]; });
}