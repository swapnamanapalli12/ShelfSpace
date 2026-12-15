
document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    function showMessage(elementId, message, error = false) {
        const element = document.getElementById(elementId);

        if (!element) return;

        element.textContent = message;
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

    // Send POST request with CSRF token
    async function sendRequest(url, data) {

        const token = await getCsrfToken();

        const response = await fetch(url, {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "X-XSRF-TOKEN": token
            },

            credentials: "same-origin",

            body: JSON.stringify(data)
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                result.message || "Something went wrong"
            );
        }

        return result;
    }

    // LOGIN
    if (loginForm) {

        loginForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;

            try {

                showMessage("loginMessage", "Logging in...");

                const result = await sendRequest(
                    "/api/auth/login",
                    {
                        email: email,
                        password: password
                    }
                );

                localStorage.setItem("shelfspaceRole", result.role);
                localStorage.setItem("shelfspaceEmail", result.email);

                if (result.memberId !== null) {

                    localStorage.setItem(
                        "shelfspaceMemberId",
                        result.memberId
                    );

                } else {

                    localStorage.removeItem("shelfspaceMemberId");
                }

                showMessage("loginMessage", "Login successful!");

                if (result.role === "ADMIN") {

                    window.location.href = "/admin-dashboard.html";

                } else if (result.role === "STUDENT") {

                    window.location.href = "/student-dashboard.html";

                } else {

                    showMessage(
                        "loginMessage",
                        "Invalid user role.",
                        true
                    );
                }

            } catch (error) {

                showMessage(
                    "loginMessage",
                    error.message,
                    true
                );
            }
        });
    }

    // REGISTER
    if (registerForm) {

        registerForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const fullName =
                document.getElementById("fullName").value.trim();

            const email =
                document.getElementById("email").value.trim();

            const phone =
                document.getElementById("phone").value.trim();

            const password =
                document.getElementById("password").value;

            const confirmPassword =
                document.getElementById("confirmPassword").value;

            if (password !== confirmPassword) {

                showMessage(
                    "registerMessage",
                    "Passwords do not match.",
                    true
                );

                return;
            }

            try {

                showMessage("registerMessage", "Registering...");

                await sendRequest(
                    "/api/auth/register",
                    {
                        fullName: fullName,
                        email: email,
                        phone: phone,
                        password: password
                    }
                );

                showMessage(
                    "registerMessage",
                    "Registration successful! Please login."
                );

                registerForm.reset();

                setTimeout(function () {
                    window.location.href = "/login.html";
                }, 1500);

            } catch (error) {

                showMessage(
                    "registerMessage",
                    error.message,
                    true
                );
            }
        });
    }

});
