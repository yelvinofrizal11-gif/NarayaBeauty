
document.addEventListener("DOMContentLoaded", function () {

    // FITUR PENCARIAN PASIEN
    const searchPasien = document.getElementById("searchPasien");
    const daftarPasien = document.getElementById("daftarPasien");

    if (searchPasien && daftarPasien) {
        searchPasien.addEventListener("input", function () {
            const keyword = searchPasien.value.toLowerCase();
            const barisPasien = daftarPasien.querySelectorAll("tr");

            barisPasien.forEach(function (baris) {
                const dataPasien = baris.textContent.toLowerCase();

                baris.style.display = dataPasien.includes(keyword)
                    ? ""
                    : "none";
            });
        });
    }

    // PESAN KONFIRMASI KELUAR
    const tombolKeluar = document.getElementById("tombolKeluar");

    if (tombolKeluar) {
        tombolKeluar.addEventListener("click", function () {
            const yakin = confirm("Apakah Anda yakin ingin keluar?");

            if (yakin) {
                window.location.href = "login.html";
            }
        });
    }

});
