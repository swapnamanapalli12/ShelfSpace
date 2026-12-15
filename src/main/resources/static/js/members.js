
document.addEventListener("DOMContentLoaded", function () {

    const API = "/api/members";

    const form = document.getElementById("memberForm");
    const table = document.getElementById("membersTableBody");
    const message = document.getElementById("memberMessage");
    const listMessage = document.getElementById("membersMessage");
    const search = document.getElementById("memberSearch");
    const refresh = document.getElementById("refreshMembers");
    const cancel = document.getElementById("cancelMemberEdit");

    if (!form || !table) return;

    let members = [];

    function showMessage(element, text, error = false) {
        if (!element) return;
        element.textContent = text;
        element.classList.toggle("error", error);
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

    async function loadMembers() {
        try {
            members = await request(API);
            renderMembers();
            showMessage(listMessage, "Members loaded successfully.");
        } catch (error) {
            showMessage(listMessage, error.message, true);
        }
    }

    function addCell(row, value) {
        const cell = document.createElement("td");
        cell.textContent = value ?? "";
        row.appendChild(cell);
        return cell;
    }

    function renderMembers() {
        table.replaceChildren();

        const keyword = search ? search.value.toLowerCase().trim() : "";

        const filtered = members.filter(member =>
            (member.fullName || "").toLowerCase().includes(keyword) ||
            (member.email || "").toLowerCase().includes(keyword) ||
            (member.phone || "").toLowerCase().includes(keyword)
        );

        filtered.forEach(member => {

            const row = document.createElement("tr");

            addCell(row, member.id);
            addCell(row, member.fullName);
            addCell(row, member.email);
            addCell(row, member.phone);

            const actions = document.createElement("td");

            const edit = document.createElement("button");
            edit.type = "button";
            edit.textContent = "Edit";
            edit.className = "action-button edit-button";
            edit.addEventListener("click", () => editMember(member));

            const remove = document.createElement("button");
            remove.type = "button";
            remove.textContent = "Delete";
            remove.className = "action-button delete-button";
            remove.addEventListener("click", () => deleteMember(member.id));

            actions.append(edit, remove);
            row.appendChild(actions);
            table.appendChild(row);
        });

        if (filtered.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 5;
            cell.textContent = "No members found.";
            row.appendChild(cell);
            table.appendChild(row);
        }
    }

    function editMember(member) {
        document.getElementById("memberId").value = member.id;
        document.getElementById("fullName").value = member.fullName || "";
        document.getElementById("email").value = member.email || "";
        document.getElementById("phone").value = member.phone || "";

        document.getElementById("memberFormTitle").textContent = "Update Member";
        document.getElementById("memberSubmitButton").textContent = "Update Member";

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function resetForm() {
        form.reset();
        document.getElementById("memberId").value = "";
        document.getElementById("memberFormTitle").textContent = "Add New Member";
        document.getElementById("memberSubmitButton").textContent = "Add Member";
    }

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const id = document.getElementById("memberId").value;

        const member = {
            fullName: document.getElementById("fullName").value.trim(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim()
        };

        try {
            if (id) {
                await request(API + "/" + id, {
                    method: "PUT",
                    body: JSON.stringify(member)
                });

                showMessage(message, "Member updated successfully.");

            } else {
                await request(API, {
                    method: "POST",
                    body: JSON.stringify(member)
                });

                showMessage(message, "Member added successfully.");
            }

            resetForm();
            await loadMembers();

        } catch (error) {
            showMessage(message, error.message, true);
        }
    });

    async function deleteMember(id) {

        if (!confirm("Are you sure you want to delete this member?")) return;

        try {
            await request(API + "/" + id, {
                method: "DELETE"
            });

            showMessage(listMessage, "Member deleted successfully.");
            await loadMembers();

        } catch (error) {
            showMessage(listMessage, error.message, true);
        }
    }

    if (search) search.addEventListener("input", renderMembers);
    if (refresh) refresh.addEventListener("click", loadMembers);
    if (cancel) cancel.addEventListener("click", resetForm);

    loadMembers();

});

