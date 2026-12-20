const list = document.getElementById("book-list");

function bookCard(b) {
    const canBorrow = getUser() && b.copies_available > 0;
    return `<article class="card">
<h3>${esc(b.title)}</h3>
<p class="muted">${esc(b.author)} · ISBN ${esc(b.isbn)}</p>
<p><span class="badge ${b.copies_available ? "ok" : "none"}">${b.copies_available} of ${b.copies_total} available</span></p>
${canBorrow ? `<button data-borrow-id="${b.id}">Borrow</button>` : ""}
</article>`;
}

async function loadBooks() {
    const params = new URLSearchParams({ limit: 50 });
    const q = document.getElementById("q").value.trim();

    if (q) params.set("q", q);
    if (document.getElementById("available").checked) params.set("available", "true");

    try {
        const books = await api("/books?" + params);
        list.innerHTML = books.map(bookCard).join("") || "<p>No books found.</p>";
    } catch (err) {
        showMessage(err.message, true);
    }
}

// one listener for every Borrow button (they are created later by loadBooks)
list.addEventListener("click", async (event) => {
    const id = event.target.dataset.borrowId;
    if (!id) return;

    try {
        const loan = await api(`/books/${id}/borrow`, { method: "POST" });
        showMessage(`Borrowed! Please return it by ${loan.due_on}.`);
        loadBooks();
    } catch (err) {
        showMessage(err.message, true);
    }
});

document.getElementById("search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    loadBooks();
});

document.getElementById("available").addEventListener("change", loadBooks);

// librarians also see the "add a book" form
const user = getUser();
if (user && user.role === "librarian") {
    document.getElementById("add-book").hidden = false;
    document.getElementById("add-form").addEventListener("submit", async (event) => {
        event.preventDefault();
        const form = new FormData(event.target);

        try {
            await api("/books", {
                method: "POST",
                json: {
                    title: form.get("title"),
                    author: form.get("author"),
                    isbn: form.get("isbn"),
                    copies_total: Number(form.get("copies")),
                },
            });
            event.target.reset();
            showMessage("Book added.");
            loadBooks();
        } catch (err) {
            showMessage(err.message, true);
        }
    });
}

loadBooks();