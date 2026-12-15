
document.addEventListener("DOMContentLoaded", function () {

    const API = "/api/loans";

    const form = document.getElementById("loanForm");
    const table = document.getElementById("loansTableBody");
    const message = document.getElementById("loanMessage");
    const listMessage = document.getElementById("loansListMessage");
    const refresh = document.getElementById("refreshLoans");
    const dueDateInput = document.getElementById("dueDate");

    if (!form || !table) return;

    if (dueDateInput) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dueDateInput.min = tomorrow.toISOString().split("T")[0];
    }

    function showMessage(element, text, error = false) {
        if (!element) return;
        element.textContent = text;
        element.classList.toggle("error", error);
    }

    // Get CSRF token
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

    // Common API request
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

    function cell(row, value) {
        const td = document.createElement("td");
        td.textContent = value ?? "-";
        row.appendChild(td);
        return td;
    }

    function getBookTitle(loan) {
        return loan.book?.title ||
            "Book ID: " + (loan.book?.id ?? loan.bookId ?? "-");
    }

    function getMemberName(loan) {
        return loan.member?.fullName ||
            "Member ID: " + (loan.member?.id ?? loan.memberId ?? "-");
    }

    async function loadLoans() {
        try {
            const loans = await request(API);
            renderLoans(Array.isArray(loans) ? loans : []);
            showMessage(listMessage, "Loan records loaded.");
        } catch (error) {
            showMessage(listMessage, error.message, true);
        }
    }

    function renderLoans(loans) {
        table.replaceChildren();

        loans.forEach(loan => {

            const row = document.createElement("tr");

            cell(row, loan.id);
            cell(row, getBookTitle(loan));
            cell(row, getMemberName(loan));
            cell(row, loan.issueDate);
            cell(row, loan.dueDate);
            cell(row, loan.returnDate || "-");
            cell(row, loan.status);
            cell(row, "₹" + Number(loan.fine || 0).toFixed(2));

            const actionCell = document.createElement("td");

            if (loan.status === "ISSUED") {

                const button = document.createElement("button");
                button.type = "button";
                button.textContent = "Return";
                button.className = "action-button return-button";
                button.addEventListener("click", () => returnBook(loan.id));

                actionCell.appendChild(button);

            } else {
                actionCell.textContent = "Completed";
            }

            row.appendChild(actionCell);
            table.appendChild(row);
        });

        if (loans.length === 0) {
            const row = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 9;
            td.textContent = "No loan records found.";
            row.appendChild(td);
            table.appendChild(row);
        }
    }

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const loan = {
            bookId: Number(document.getElementById("bookId").value),
            memberId: Number(document.getElementById("memberId").value),
            dueDate: document.getElementById("dueDate").value
        };

        try {
            await request(API, {
                method: "POST",
                body: JSON.stringify(loan)
            });

            showMessage(message, "Book issued successfully.");
            form.reset();

            if (dueDateInput) {
                dueDateInput.min = new Date(Date.now() + 86400000)
                    .toISOString().split("T")[0];
            }

            await loadLoans();

        } catch (error) {
            showMessage(message, error.message, true);
        }
    });

    async function returnBook(id) {

        if (!confirm("Confirm book return?")) return;

        try {
            const result = await request(API + "/" + id + "/return", {
                method: "PUT"
            });

            const fine = result && result.fine != null
                ? Number(result.fine).toFixed(2)
                : null;

            showMessage(
                listMessage,
                fine !== null
                    ? "Book returned. Fine: ₹" + fine
                    : "Book returned successfully."
            );

            await loadLoans();

        } catch (error) {
            showMessage(listMessage, error.message, true);
        }
    }

    if (refresh) refresh.addEventListener("click", loadLoans);

    loadLoans();

});

