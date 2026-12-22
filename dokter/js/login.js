
const API_BASE_URL = (window.ENV && window.ENV.API_BASE_URL) || "http://localhost:3000";
const form = document.getElementById("loginDokterForm");
const pesan = document.getElementById("pesanLogin");
const tombol = document.getElementById("tombolLogin");

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const dataLogin = {
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value
    };

    pesan.textContent = "Sedang memeriksa akun dokter...";
    tombol.disabled = true;

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/dokter/login`,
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
            pesan.style.color = "red";
            pesan.textContent = hasil.message || "Login gagal.";
            return;
        }

        sessionStorage.setItem(
            "dokter",
            JSON.stringify(hasil.dokter)
        );

        pesan.style.color = "green";
        pesan.textContent = "Login berhasil!";

        window.location.href = "index.html";

    } catch (error) {
        pesan.style.color = "red";
        pesan.textContent = "Server tidak terhubung. Periksa backend.";
    } finally {
        tombol.disabled = false;
    }
});
