// ------------------------------
//  SELL BOOK FORM SUBMIT
// ------------------------------
document.getElementById("sellBookForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const user = JSON.parse(localStorage.getItem("user"));
    const userId = user?.id || user?.user_id || user?.ID;

    if (!userId) {
        alert("User ID missing! Please login again.");
        return;
    }

    const bookDetails = {
        user_id: userId,
        title: document.getElementById("title").value,
        author: document.getElementById("author").value,
        category: document.getElementById("category").value,
        condition_level: document.getElementById("condition").value,
        original_price: document.getElementById("original_price").value
    };

    let addBookRes = await fetch(
        "https://readnest-production-18a8.up.railway.app/api/books/addBook",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(bookDetails)
        }
    );

    let result = await addBookRes.json();

    if (!result.book_id) {
        alert("Error submitting book!");
        return;
    }

    const bookId = result.book_id;
    const images = document.getElementById("images").files;

    for (let i = 0; i < images.length; i++) {
        let formData = new FormData();
        formData.append("book_id", bookId);
        formData.append("image", images[i]);

        await fetch(
            "https://readnest-production-18a8.up.railway.app/api/books/uploadImage",
            {
                method: "POST",
                body: formData
            }
        );
    }

    alert("Your book has been submitted successfully!");
    loadMyBooks();
});

// ------------------------------
// LOAD USER'S BOOK STATUS
// ------------------------------
async function loadMyBooks() {
    const user = JSON.parse(localStorage.getItem("user"));
    const userId = user?.id || user?.user_id || user?.ID;
    if (!userId) return;

    let res = await fetch(
        `https://readnest-production-18a8.up.railway.app/api/books/user/${userId}`
    );

    let books = await res.json();
    if (!Array.isArray(books)) books = [];

    let html = `
        <h3 style="margin-bottom: 12px;">Your Listed Books</h3>
        <div class="books-list">
    `;

    books.forEach(book => {
        let status = (book.status || "").toLowerCase();

        let firstImg = book.first_image
            ? `https://readnest-production-18a8.up.railway.app/api/books/image/${book.first_image}`
            : "placeholder.png";

        let color =
            status === "approved" ? "green" :
            status === "rejected" ? "red" :
            status === "accepted" ? "purple" :
            status === "sold" ? "gray" :
            "orange";

        html += `
            <div class="book-card">
                <div class="img-box">
                    <img src="${firstImg}" class="book-img"
                         onerror="this.src='placeholder.png';">
                </div>

                <div class="book-info">
                    <h4>${book.title}</h4>
                    <p><strong>Author:</strong> ${book.author}</p>
                    <p><strong>Category:</strong> ${book.category}</p>

                    <p class="book-status" style="color:${color}">
                        Status: ${status.charAt(0).toUpperCase() + status.slice(1)}
                    </p>

                    ${status === "rejected"
                        ? `<button class="edit-btn" onclick="editBook(${book.book_id})">Edit & Resubmit</button>`
                        : ''}

                    ${status === "pending"
                        ? `<span class="pending-msg">Waiting for admin approval...</span>`
                        : ''}

                    ${status === "accepted"
                        ? `<button class="sell-btn" onclick="markAsSold(${book.book_id})">Mark as Sold</button>`
                        : ''}

                    ${status === "approved"
                        ? `<span class="approved-msg">Waiting for buyer acceptance...</span>`
                        : ''}

                    ${status === "sold"
                        ? `<span class="sold-msg">Sold Successfully!</span>`
                        : ''}
                </div>
            </div>
        `;
    });

    html += `</div>`;
    document.getElementById("myBooks").innerHTML = html;
}

// ------------------------------
//  ACTIONS
// ------------------------------
function editBook(bookId) {
    alert("Redirect to edit page: " + bookId);
}

async function markAsSold(bookId) {
    let res = await fetch(
        `https://readnest-production-18a8.up.railway.app/api/books/sold/${bookId}`,
        { method: "PUT" }
    );

    if (res.ok) {
        alert("Book marked as Sold!");
        loadMyBooks();
    } else {
        alert("Error marking as sold");
    }
}

// ------------------------------
// ON PAGE LOAD
// ------------------------------
window.onload = loadMyBooks;