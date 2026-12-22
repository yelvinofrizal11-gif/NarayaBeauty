
const API_BASE_URL = (window.ENV && window.ENV.API_BASE_URL) || "http://localhost:3000";
const form = document.getElementById("loginForm");
const pesan = document.getElementById("pesanLogin");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const dataLogin = {
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
    };

    pesan.textContent = "Sedang memeriksa akun...";

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/pelanggan/login`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dataLogin)
            }
        );

        const hasil = await response.json();

        if (!response.ok) {
            pesan.textContent = hasil.message || "Login gagal.";
            return;
        }

        sessionStorage.setItem(
            "pelanggan",
            JSON.stringify(hasil.pelanggan)
        );

        window.location.href = "dashboard.html";

    } catch (error) {
        pesan.textContent =
            "Server tidak terhubung. Periksa backend kamu.";
    }
});
