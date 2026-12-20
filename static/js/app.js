// ---------- small helpers used by every page ----------
function getToken() {
    return localStorage.getItem("token");
}

function getUser() {
    return JSON.parse(localStorage.getItem("user") || "null");
}

// turn text into safe HTML (stops <script> typed into a book title from running)
function esc(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

async function api(path, options = {}) {
    const headers = { ...(options.headers || {}) };

    if (getToken()) headers["Authorization"] = "Bearer " + getToken();
    if (options.json) {
        headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(options.json);
    }

    const res = await fetch(path, { ...options, headers });
    if (res.status === 204) return null;

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        if (res.status === 401 && getToken()) logout(); // token expired

        // FastAPI sends a string for our errors and a list for 422 validation errors
        const detail = typeof data.detail === "string" ? data.detail : "Please check your input";
        throw new Error(detail);
    }

    return data;
}

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    location.href = "/login.html";
}

function renderNav() {
    const user = getUser();
    const links = ['<a href="/">Books</a>'];

    if (user) {
        links.push('<a href="/loans.html">My loans</a>');
        links.push(`<span class="who">${esc(user.name)}</span>`);
        links.push('<button id="logout" class="link">Logout</button>');
    } else {
        links.push('<a href="/login.html">Login</a>');
    }

    document.getElementById("nav").innerHTML = links.join("");
    const button = document.getElementById("logout");
    if (button) button.addEventListener("click", logout);
}

function showMessage(text, isError = false) {
    const box = document.getElementById("message");
    box.textContent = text;
    box.className = "message " + (isError ? "error" : "ok");
}

renderNav();