
document.addEventListener("DOMContentLoaded", function () {

    const API = "/api/books";

    const form = document.getElementById("bookForm");
    const table = document.getElementById("booksTableBody");
    const message = document.getElementById("bookMessage");
    const listMessage = document.getElementById("booksMessage");
    const search = document.getElementById("bookSearch");
    const refresh = document.getElementById("refreshBooks");
    const cancel = document.getElementById("cancelBookEdit");

    const managementForm = document.getElementById("bookManagementForm");
    const actionsHeader = document.getElementById("actionsHeader");
    const pageTitle = document.getElementById("booksPageTitle");
    const pageDescription = document.getElementById("booksPageDescription");
    const listTitle = document.getElementById("booksListTitle");
    const navigation = document.getElementById("mainNavigation");
    const logoutButton = document.getElementById("booksLogoutButton");
    const logo = document.getElementById("siteLogo");

    if (!form || !table) return;

    let books = [];
    let userRole = "";

    function showMessage(element, text, error = false) {
        if (!element) return;

        element.textContent = text;
        element.classList.toggle("error", error);
    }

    async function getCurrentUser() {
        const response = await fetch("/api/auth/me", {
            credentials: "same-origin"
        });

        if (!response.ok) {
            window.location.href = "/login.html";
            throw new Error("Please login to continue.");
        }

        return await response.json();
    }

    function setupPage() {

        navigation.replaceChildren();

        const links = userRole === "ADMIN"
            ? [
                ["Dashboard", "admin-dashboard.html"],
                ["Books", "books.html"],
                ["Members", "members.html"],
                ["Issue & Return", "loans.html"]
              ]
            : [
                ["My Dashboard", "student-dashboard.html"],
                ["Explore Books", "books.html"]
              ];

        links.forEach(function (item) {
            const link = document.createElement("a");
            link.href = item[1];
            link.textContent = item[0];
            navigation.appendChild(link);
        });

        if (userRole === "ADMIN") {
            logo.href = "admin-dashboard.html";
            logo.textContent = "ShelfSpace Admin";

            managementForm.hidden = false;
            actionsHeader.hidden = false;

            pageTitle.textContent = "Book Management";
            pageDescription.textContent = "Manage all books in the library.";
            listTitle.textContent = "All Books";

        } else if (userRole === "STUDENT") {
            logo.href = "student-dashboard.html";
            logo.textContent = "ShelfSpace";

            managementForm.hidden = true;
            actionsHeader.hidden = true;

            pageTitle.textContent = "Explore Library Books";
            pageDescription.textContent =
                "Browse the books available in our library.";
            listTitle.textContent = "Available Books";
        }
    }

    async function logout() {
        try {
            const csrfResponse = await fetch("/api/auth/csrf", {
                credentials: "same-origin"
            });

            if (!csrfResponse.ok) {
                throw new Error("Unable to get security token.");
            }

            const csrfData = await csrfResponse.json();

            const response = await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "X-XSRF-TOKEN": csrfData.token
                }
            });

            if (!response.ok) {
                throw new Error("Logout failed.");
            }

            localStorage.removeItem("role");
            localStorage.removeItem("email");
            localStorage.removeItem("memberId");

            window.location.href = "/login.html";

        } catch (error) {
            alert(error.message);
        }
    }

    async function getCsrfToken() {
        const response = await fetch("/api/auth/csrf", {
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Unable to get CSRF token.");
        }

        const data = await response.json();
        return data.token;
    }

    async function request(url, options = {}) {

        const method = (options.method || "GET").toUpperCase();

        const headers = {
            "Content-Type": "application/json",
            ...(options.headers || {})
        };

        if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {
            const token = await getCsrfToken();
            headers["X-XSRF-TOKEN"] = token;
        }

        const response = await fetch(url, {
            ...options,
            method: method,
            headers: headers,
            credentials: "same-origin"
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(text || "Request failed: " + response.status);
        }

        if (response.status === 204) return null;

        const text = await response.text();
        return text ? JSON.parse(text) : null;
    }

    async function loadBooks() {
        try {
            books = await request(API);
            renderBooks();
            showMessage(listMessage, "Books loaded successfully.");
        } catch (error) {
            showMessage(listMessage, error.message, true);
        }
    }

    function createCell(row, value) {
        const cell = document.createElement("td");
        cell.textContent = value ?? "";
        row.appendChild(cell);
        return cell;
    }

    function renderBooks() {

        table.replaceChildren();

        const keyword = search ? search.value.toLowerCase().trim() : "";

        const filtered = books.filter(book =>
            (book.title || "").toLowerCase().includes(keyword) ||
            (book.author || "").toLowerCase().includes(keyword)
        );

        filtered.forEach(book => {

            const row = document.createElement("tr");

            createCell(row, book.id);
            createCell(row, book.title);
            createCell(row, book.author);
            createCell(row, book.category);
            createCell(row, book.quantity);
            createCell(row, book.availableQuantity);

            if (userRole === "ADMIN") {

                const actions = document.createElement("td");

                const edit = document.createElement("button");
                edit.type = "button";
                edit.textContent = "Edit";
                edit.className = "action-button edit-button";
                edit.addEventListener("click", () => editBook(book));

                const remove = document.createElement("button");
                remove.type = "button";
                remove.textContent = "Delete";
                remove.className = "action-button delete-button";
                remove.addEventListener("click", () => deleteBook(book.id));

                actions.append(edit, remove);
                row.appendChild(actions);
            }

            table.appendChild(row);
        });

        if (filtered.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = userRole === "ADMIN" ? 7 : 6;
            cell.textContent = "No books found.";

            row.appendChild(cell);
            table.appendChild(row);
        }
    }

    function editBook(book) {

        if (userRole !== "ADMIN") return;

        document.getElementById("bookId").value = book.id;
        document.getElementById("title").value = book.title || "";
        document.getElementById("author").value = book.author || "";
        document.getElementById("isbn").value = book.isbn || "";
        document.getElementById("category").value = book.category || "";
        document.getElementById("quantity").value = book.quantity ?? 0;

        document.getElementById("bookFormTitle").textContent = "Update Book";
        document.getElementById("bookSubmitButton").textContent = "Update Book";

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function resetForm() {

        form.reset();

        document.getElementById("bookId").value = "";
        document.getElementById("bookFormTitle").textContent = "Add New Book";
        document.getElementById("bookSubmitButton").textContent = "Add Book";
    }

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (userRole !== "ADMIN") return;

        const id = document.getElementById("bookId").value;

        const book = {
            title: document.getElementById("title").value.trim(),
            author: document.getElementById("author").value.trim(),
            isbn: document.getElementById("isbn").value.trim(),
            category: document.getElementById("category").value.trim(),
            quantity: Number(document.getElementById("quantity").value)
        };

        try {

            if (id) {
                await request(API + "/" + id, {
                    method: "PUT",
                    body: JSON.stringify(book)
                });

                showMessage(message, "Book updated successfully.");

            } else {
                await request(API, {
                    method: "POST",
                    body: JSON.stringify(book)
                });

                showMessage(message, "Book added successfully.");
            }

            resetForm();
            await loadBooks();

        } catch (error) {
            showMessage(message, error.message, true);
        }
    });

    async function deleteBook(id) {

        if (userRole !== "ADMIN") return;

        if (!confirm("Are you sure you want to delete this book?")) return;

        try {
            await request(API + "/" + id, {
                method: "DELETE"
            });

            showMessage(listMessage, "Book deleted successfully.");
            await loadBooks();

        } catch (error) {
            showMessage(listMessage, error.message, true);
        }
    }

    if (search) search.addEventListener("input", renderBooks);
    if (refresh) refresh.addEventListener("click", loadBooks);
    if (cancel) cancel.addEventListener("click", resetForm);
    if (logoutButton) logoutButton.addEventListener("click", logout);

    async function initializePage() {

        try {
            const user = await getCurrentUser();

            userRole = user.role;

            if (userRole !== "ADMIN" && userRole !== "STUDENT") {
                window.location.href = "/login.html";
                return;
            }

            setupPage();
            await loadBooks();

        } catch (error) {
            showMessage(listMessage, error.message, true);
        }
    }

    initializePage();
});

