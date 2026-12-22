
const API_BASE_URL = (window.ENV && window.ENV.API_BASE_URL) || "http://localhost:3000";
const form = document.getElementById("registerForm");
const pesan = document.getElementById("pesanRegister");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const dataPelanggan = {
        nama: document.getElementById("nama").value.trim(),
        email: document.getElementById("email").value.trim(),
        no_hp: document.getElementById("no_hp").value.trim(),
        password: document.getElementById("password").value
    };

    pesan.textContent = "Sedang memproses pendaftaran...";

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/pelanggan`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dataPelanggan)
            }
        );

        const hasil = await response.json();

        pesan.textContent = hasil.message;

        if (response.ok) {
            form.reset();
        }

    } catch (error) {
        pesan.textContent =
            "Tidak dapat terhubung ke server. Silakan coba lagi.";
    }
});
