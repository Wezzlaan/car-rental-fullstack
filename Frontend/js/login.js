
function restoreLoginUI() {
    const username = localStorage.getItem("username");
    if (!username) return;

    const loginContainer = document.getElementById("loginContainer");
    loginContainer.innerHTML = `
            <h3>Inloggad som</p>
            <p class="logged-in-user">${username}</p>
            <button class="logout-btn" id="logoutBtn">Logga ut</button>
        `;

    document.getElementById("logoutBtn").addEventListener("click", () => {
        sessionStorage.clear();
        localStorage.clear();
        location.reload();
    });
}

restoreLoginUI();

function showMessage(type, text) {
    const panel = document.querySelector(".message-panel");

    panel.classList.remove("success", "error", "show");

    panel.textContent = text;
    panel.classList.add(type, "show");

}

function hideMessage() {
    const panel = document.querySelector(".message-panel");

    panel.classList.remove("show");
}

function validateLoginFields(usernameInput, passwordInput) {

    usernameInput.classList.remove("error");
    passwordInput.classList.remove("error");

    if (!usernameInput.value.trim() && !passwordInput.value.trim()) {
        showMessage("error", "Vänligen ange användarnamn och lösenord.");

        document.getElementById("usernameInput").classList.add("error");
        document.getElementById("passwordInput").classList.add("error");

        return false;
    } else if (!usernameInput.value.trim()) {
        showMessage("error", "Vänligen ange ett giltigt användarnamn.");
        document.getElementById("usernameInput").classList.add("error");
        return false;
    } else if (!passwordInput.value.trim()) {
        showMessage("error", "Vänligen ange ett lösenord.");
        document.getElementById("passwordInput").classList.add("error");
        return false;
    }
    return true;
}

async function login() {
    const usernameInput = document.getElementById("usernameInput");
    const passwordInput = document.getElementById("passwordInput");

    if(!validateLoginFields(usernameInput, passwordInput)) {
        return;
    }

    const username = usernameInput.value;
    const password = passwordInput.value;

    try {
        const response = await fetch("http://localhost:8080/api/v1/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) {
            showMessage("error", "Fel användarnamn eller lösenord.");
            document.getElementById("usernameInput").classList.add("error");
            document.getElementById("passwordInput").classList.add("error");
            return;
        }

        const data = await response.json();

        localStorage.setItem("userId", data.userId);
        localStorage.setItem("username", data.username);
        localStorage.setItem("isAdmin", data.isAdmin);

        const basicAuth = "Basic " + btoa(username + ":" + password);
        localStorage.setItem("basicAuth", basicAuth);

        console.log("Inloggad som:", data.username, "| Admin:", data.isAdmin);

        const loginContainer = document.getElementById("loginContainer");
        loginContainer.innerHTML = `
            <p class="login-label">Inloggad som</p>
            <p class="logged-in-user">${data.username}</p>
            <button class="logout-btn" id="logoutBtn">Logga ut</button>
        `;

        document.getElementById("logoutBtn").addEventListener("click", () => {
            sessionStorage.clear();
            localStorage.clear();
            location.reload();
        });

        location.reload();

    } catch (error) {
        console.error("inloggningsfel:", error);
        showMessage("error", "Kunde inte ansluta till servern.");
    }
}

document.getElementById("loginBtn").addEventListener("click", login);

document.getElementById("usernameInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        login();
    }
});

document.getElementById("passwordInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        login();
    }
});

const createAccountLink = document.getElementById("createAccountLink");
const registerModal = document.getElementById("registerModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const createAccountBtn = document.getElementById("createAccountBtn");

createAccountLink.addEventListener("click", (e) => {
    e.preventDefault();

    registerModal.classList.remove("hidden");

    hideMessage();
});

closeModalBtn.addEventListener("click", () => {
    registerModal.classList.add("hidden");
});

function validateAccountDetails() {
    const inputs = [
        document.getElementById("newFirstNameInput"),
        document.getElementById("newLastNameInput"),
        document.getElementById("newUsernameInput"),
        document.getElementById("newPhoneNumInput"),
        document.getElementById("newEmailInput"),
        document.getElementById("newPasswordInput")
    ];

    const hasEmptyField = inputs.some(input => !input.value.trim());

    if (hasEmptyField) {
        showMessage("error", "Var vänlig ange giltiga uppgifter för skapande av användare.");
        return false;
    }

    return true;
}

async function createAccount() {

    if (!validateAccountDetails()) {
        return;
    }

    const firstName = document.getElementById("newFirstNameInput").value;
    const lastName = document.getElementById("newLastNameInput").value;
    const username = document.getElementById("newUsernameInput").value;
    const phone = document.getElementById("newPhoneNumInput").value;
    const email = document.getElementById("newEmailInput").value;
    const password = document.getElementById("newPasswordInput").value;

    try {
        const response = await fetch("http://localhost:8080/api/v1/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ firstName, lastName, username, phone, email, password })
        });

        if (!response.ok) {
            showMessage("error", "Fel vid skapande av användare.");
            return;
        }

        registerModal.classList.add("hidden");
        showMessage("success", "Användare skapad!");

        document.getElementById("usernameInput").classList.remove("error");
        document.getElementById("passwordInput").classList.remove("error");

    } catch (err) {
        console.error("Fel vid skapande av användare:", err);
        showMessage("error", "Kunde inte ansluta till servern.");
    }
}

createAccountBtn.addEventListener("click", createAccount);

document.getElementById("newPhoneNumInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        createAccount();
    }
});
