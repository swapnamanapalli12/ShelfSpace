
document.addEventListener("DOMContentLoaded", function () {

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

    // Get dashboard data
    async function getData(url) {

        const response = await fetch(url, {
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Could not load " + url);
        }

        return response.json();
    }

    // Load dashboard
    async function loadDashboard() {

        try {

            const [books, members, loans] = await Promise.all([

                getData("/api/books"),
                getData("/api/members"),
                getData("/api/loans")

            ]);

            document.getElementById("totalBooks").textContent =
                books.reduce((sum, book) =>
                    sum + Number(book.quantity || 0), 0);

            document.getElementById("totalMembers").textContent =
                members.length;

            document.getElementById("issuedBooks").textContent =
                loans.filter(loan =>
                    loan.status === "ISSUED").length;

            document.getElementById("returnedBooks").textContent =
                loans.filter(loan =>
                    loan.status === "RETURNED").length;

        } catch (error) {

            console.error(error);

            alert("Dashboard data could not be loaded. Check the backend.");

        }
    }

    // Logout
    const logoutButton = document.getElementById("logoutButton");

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

    loadDashboard();

});
