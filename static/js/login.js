const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(loginForm);

    try {
        // /auth/login expects form fields called "username" and "password"
        const body = new URLSearchParams({
            username: form.get("email"),
            password: form.get("password"),
        });
        const token = await api("/auth/login", { method: "POST", body });
        localStorage.setItem("token", token.access_token);
        const user = await api("/auth/me");
        localStorage.setItem("user", JSON.stringify(user));
        location.href = "/";
    } catch (err) {
        showMessage(err.message, true);
    }
});

signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(signupForm);

    try {
        await api("/auth/signup", {
            method: "POST",
            json: {
                name: form.get("name"),
                email: form.get("email"),
                password: form.get("password"),
            },
        });
        showMessage("Account created. You can log in now.");
        signupForm.reset();
    } catch (err) {
        showMessage(err.message, true);
    }
});