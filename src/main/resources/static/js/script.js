
document.addEventListener("DOMContentLoaded", function () {

    // Footer year
    const yearElement = document.getElementById("currentYear");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    // Book elements
    const bookGrid = document.getElementById("bookGrid");
    const bookSearch = document.getElementById("bookSearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const bookCount = document.getElementById("bookCount");
    const bookError = document.getElementById("bookError");
    const noResults = document.getElementById("noResults");
    const refreshBooks = document.getElementById("refreshBooks");

    let allBooks = [];

    if (!bookGrid) {
        return;
    }

    // Load books from backend
    async function loadBooks() {

        bookGrid.textContent = "Loading books...";

        if (bookError) {
            bookError.hidden = true;
            bookError.textContent = "";
        }

        try {

            const response = await fetch("/api/books", {
                method: "GET",
                credentials: "same-origin"
            });

            if (!response.ok) {
                throw new Error("Unable to load books.");
            }

            allBooks = await response.json();

            if (!Array.isArray(allBooks)) {
                throw new Error("Invalid book data received.");
            }

            populateCategories();

            renderBooks();

            if (bookCount) {
                bookCount.textContent =
                    "Total Books: " + allBooks.length;
            }

        } catch (error) {

            bookGrid.textContent = "";

            if (bookError) {
                bookError.hidden = false;
                bookError.textContent =
                    error.message + " Please check the server connection.";
            }

            console.error(error);
        }
    }

    // Populate category dropdown
    function populateCategories() {

        if (!categoryFilter) {
            return;
        }

        const categories = [...new Set(
            allBooks.map(book => book.category).filter(Boolean)
        )].sort();

        categoryFilter.replaceChildren();

        const defaultOption = document.createElement("option");

        defaultOption.value = "";
        defaultOption.textContent = "All Categories";

        categoryFilter.appendChild(defaultOption);

        categories.forEach(category => {

            const option = document.createElement("option");

            option.value = category;
            option.textContent = category;

            categoryFilter.appendChild(option);
        });
    }

    // Display books
    function renderBooks() {

        const keyword = bookSearch ?
            bookSearch.value.trim().toLowerCase() : "";

        const category = categoryFilter ?
            categoryFilter.value : "";

        const filteredBooks = allBooks.filter(book => {

            const matchesKeyword =
                (book.title || "").toLowerCase().includes(keyword) ||
                (book.author || "").toLowerCase().includes(keyword) ||
                (book.category || "").toLowerCase().includes(keyword);

            const matchesCategory =
                !category || book.category === category;

            return matchesKeyword && matchesCategory;
        });

        bookGrid.replaceChildren();

        if (noResults) {
            noResults.hidden = filteredBooks.length !== 0;
        }

        filteredBooks.forEach((book, index) => {

            const available = Number(book.availableQuantity || 0);
            const total = Number(book.quantity || 0);

            const card = document.createElement("article");

            card.className = "book-card";

            const cover = document.createElement("div");

            cover.className = "book-cover";

            cover.style.background =
                ["#243c58", "#76503b", "#345b50", "#59456f"][index % 4];

            cover.textContent = book.title || "Book";

            const info = document.createElement("div");

            info.className = "book-info";

            const title = document.createElement("h3");

            title.textContent = book.title || "Untitled";

            const author = document.createElement("p");

            author.textContent =
                "Author: " + (book.author || "Unknown");

            const categoryText = document.createElement("p");

            categoryText.textContent =
                "Category: " + (book.category || "General");

            const quantity = document.createElement("p");

            quantity.textContent =
                "Available: " + available + " / " + total;

            const status = document.createElement("span");

            status.className = available > 0 ?
                "status available" : "status unavailable";

            status.textContent = available > 0 ?
                "Available" : "Not Available";

            info.append(
                title,
                author,
                categoryText,
                quantity,
                status
            );

            card.append(cover, info);

            bookGrid.appendChild(card);
        });
    }

    // Search books
    if (bookSearch) {
        bookSearch.addEventListener("input", renderBooks);
    }

    // Filter books
    if (categoryFilter) {
        categoryFilter.addEventListener("change", renderBooks);
    }

    // Refresh books
    if (refreshBooks) {
        refreshBooks.addEventListener("click", loadBooks);
    }

    loadBooks();

});




