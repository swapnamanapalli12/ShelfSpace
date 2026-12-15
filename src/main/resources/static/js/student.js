
document.addEventListener("DOMContentLoaded", function () {

    const memberId = localStorage.getItem("shelfspaceMemberId");

    const table = document.getElementById("myLoansTableBody");

    const message = document.getElementById("studentMessage");

    function showMessage(text, error = false) {

        if (!message) return;

        message.textContent = text;

        message.classList.toggle("error", error);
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

    // Get student data
    async function getData(url) {

        const response = await fetch(url, {
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Unable to load student information.");
        }

        return response.json();
    }

    function addCell(row, value) {

        const td = document.createElement("td");

        td.textContent = value ?? "-";

        row.appendChild(td);
    }

    // Load student dashboard
    async function loadStudentDashboard() {

        if (!memberId) {

            showMessage(
                "Student login is not connected yet. Please login again.",
                true
            );

            return;
        }

        try {

            const loans = await getData(
                "/api/loans/member/" + encodeURIComponent(memberId)
            );

            let issuedCount = 0;
            let returnedCount = 0;
            let totalFine = 0;

            table.replaceChildren();

            loans.forEach(loan => {

                if (loan.status === "ISSUED") issuedCount++;

                if (loan.status === "RETURNED") returnedCount++;

                totalFine += Number(loan.fine || 0);

                const row = document.createElement("tr");

                addCell(row, loan.id);
                addCell(row, loan.book?.title || "Book");
                addCell(row, loan.issueDate);
                addCell(row, loan.dueDate);
                addCell(row, loan.returnDate);
                addCell(row, loan.status);

                addCell(
                    row,
                    "₹" + Number(loan.fine || 0).toFixed(2)
                );

                table.appendChild(row);
            });

            document.getElementById("myIssuedBooks").textContent =
                issuedCount;

            document.getElementById("myReturnedBooks").textContent =
                returnedCount;

            document.getElementById("myPendingFine").textContent =
                "₹" + totalFine.toFixed(2);

            document.getElementById("studentWelcome").textContent =
                "Welcome to your library account!";

            if (loans.length === 0) {

                showMessage("You do not have any loan records yet.");

            } else {

                showMessage("Your library records loaded successfully.");
            }

        } catch (error) {

            showMessage(error.message, true);
        }
    }

    // Refresh button
    const refreshButton = document.getElementById("refreshMyLoans");

    if (refreshButton) {

        refreshButton.addEventListener(
            "click",
            loadStudentDashboard
        );
    }

    // Logout button
    const logoutButton = document.getElementById("studentLogoutButton");

    if (logoutButton) {

        logoutButton.addEventListener("click", async function () {

            try {

                const token = await getCsrfToken();

                const response = await fetch("/api/auth/logout", {

                    method: "POST",

                    headers: {
                        "X-XSRF-TOKEN": token
                    },

                    credentials: "same-origin"
                });

                if (!response.ok) {
                    throw new Error("Logout failed.");
                }

                localStorage.removeItem("shelfspaceMemberId");
                localStorage.removeItem("shelfspaceUser");
                localStorage.removeItem("shelfspaceRole");
                localStorage.removeItem("shelfspaceEmail");

                window.location.href = "/login.html";

            } catch (error) {

                console.error(error);

                alert("Could not logout. Please try again.");
            }
        });
    }

    loadStudentDashboard();

});
