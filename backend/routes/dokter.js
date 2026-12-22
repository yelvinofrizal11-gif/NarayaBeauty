
const express = require("express");
const bcrypt = require("bcrypt");
const router = express.Router();

const { dbDokter, dbCustomer } = require("../config/database");

// =====================================
// 1. LOGIN DOKTER
// =====================================
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email dan password wajib diisi"
            });
        }

        dbDokter.query(
            "SELECT * FROM dokter WHERE email = ?",
            [email],
            async (err, results) => {
                if (err) {
                    return res.status(500).json({
                        message: "Kesalahan database"
                    });
                }

                if (results.length === 0) {
                    return res.status(401).json({
                        message: "Email atau password salah"
                    });
                }

                const dokter = results[0];

                try {
                    const cocok = await bcrypt.compare(
                        password,
                        dokter.password
                    );

                    if (!cocok) {
                        return res.status(401).json({
                            message: "Email atau password salah"
                        });
                    }

                    res.json({
                        message: "Login dokter berhasil",
                        dokter: {
                            id_dokter: dokter.id_dokter,
                            nama: dokter.nama,
                            email: dokter.email,
                            spesialisasi: dokter.spesialisasi
                        }
                    });
                } catch (error) {
                    res.status(500).json({
                        message: "Gagal memeriksa password"
                    });
                }
            }
        );

    } catch (error) {
        res.status(500).json({
            message: "Terjadi kesalahan server"
        });
    }
});


// =====================================
// 2. PENDAFTARAN DOKTER
// =====================================
router.post("/", async (req, res) => {
    try {
        const {
            nama,
            email,
            password,
            spesialisasi,
            no_hp
        } = req.body;

        if (!nama || !email || !password) {
            return res.status(400).json({
                message: "Nama, email, dan password wajib diisi"
            });
        }

        const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 12;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        dbDokter.query(
            `INSERT INTO dokter
            (nama, email, password, spesialisasi, no_hp)
            VALUES (?, ?, ?, ?, ?)`,
            [
                nama,
                email,
                hashedPassword,
                spesialisasi || null,
                no_hp || null
            ],
            (err, result) => {
                if (err) {
                    return res.status(500).json({
                        message: "Gagal mendaftarkan dokter"
                    });
                }

                res.status(201).json({
                    message: "Dokter berhasil didaftarkan",
                    id_dokter: result.insertId
                });
            }
        );

    } catch (error) {
        res.status(500).json({
            message: "Terjadi kesalahan server"
        });
    }
});


// =====================================
// 3. DATA PASIEN
// =====================================
router.get("/pasien", (req, res) => {
    const sql = `
        SELECT
            id_pelanggan,
            nama,
            email,
            no_hp,
            alamat,
            created_at
        FROM pelanggan
        ORDER BY created_at DESC
    `;

    dbCustomer.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Gagal mengambil data pasien"
            });
        }

        res.json(results);
    });
});


// =====================================
// 4. DAFTAR KONSULTASI PASIEN
// =====================================
router.get("/konsultasi", (req, res) => {
    const sql = `
        SELECT
            k.id_konsultasi,
            k.id_pelanggan,
            p.nama,
            p.email,
            p.no_hp,
            k.keluhan,
            k.jenis_kulit,
            k.foto_kulit,
            k.status,
            k.created_at
        FROM konsultasi k
        JOIN pelanggan p
            ON k.id_pelanggan = p.id_pelanggan
        ORDER BY k.created_at DESC
    `;

    dbCustomer.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Gagal mengambil konsultasi",
                error: err.message
            });
        }

        res.json(results);
    });
});


// =====================================
// 5. MENGUBAH STATUS KONSULTASI
// =====================================
router.put("/konsultasi/:id/status", (req, res) => {
    const { status } = req.body;
    const id = req.params.id;

    const statusValid = [
        "Menunggu",
        "Diproses",
        "Selesai"
    ];

    if (!statusValid.includes(status)) {
        return res.status(400).json({
            message: "Status tidak valid"
        });
    }

    dbCustomer.query(
        "UPDATE konsultasi SET status = ? WHERE id_konsultasi = ?",
        [status, id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Gagal mengubah status"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Konsultasi tidak ditemukan"
                });
            }

            res.json({
                message: "Status konsultasi berhasil diperbarui"
            });
        }
    );
});


// =====================================
// 6. MENYIMPAN HASIL KONSULTASI
// =====================================
router.put("/konsultasi/:id/hasil", (req, res) => {
    const {
        hasil_analisis,
        catatan_dokter,
        rekomendasi_skincare,
        status
    } = req.body;

    const id = req.params.id;

    if (!hasil_analisis || !rekomendasi_skincare) {
        return res.status(400).json({
            message: "Hasil analisis dan rekomendasi wajib diisi"
        });
    }

    const statusAkhir = status || "Selesai";

    if (!["Diproses", "Selesai"].includes(statusAkhir)) {
        return res.status(400).json({
            message: "Status hasil konsultasi tidak valid"
        });
    }

    const sql = `
        UPDATE konsultasi
        SET
            hasil_analisis = ?,
            catatan_dokter = ?,
            rekomendasi_skincare = ?,
            status = ?
        WHERE id_konsultasi = ?
    `;

    dbCustomer.query(
        sql,
        [
            hasil_analisis,
            catatan_dokter || null,
            rekomendasi_skincare,
            statusAkhir,
            id
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Gagal menyimpan hasil konsultasi"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Konsultasi tidak ditemukan"
                });
            }

            res.json({
                message: "Hasil konsultasi berhasil disimpan"
            });
        }
    );
});


// =====================================
// 7. RIWAYAT PEMERIKSAAN
// =====================================
router.get("/riwayat", (req, res) => {
    const sql = `
        SELECT
            k.id_konsultasi,
            k.id_pelanggan,
            p.nama,
            p.email,
            k.keluhan,
            k.jenis_kulit,
            k.hasil_analisis,
            k.catatan_dokter,
            k.rekomendasi_skincare,
            k.status,
            k.created_at
        FROM konsultasi k
        JOIN pelanggan p
            ON k.id_pelanggan = p.id_pelanggan
        WHERE k.status = 'Selesai'
        ORDER BY k.updated_at DESC
    `;

    dbCustomer.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Gagal mengambil riwayat pemeriksaan"
            });
        }

        res.json(results);
    });
});


// =====================================
// 8. JADWAL PEMERIKSAAN
// =====================================
router.get("/jadwal", (req, res) => {
    const sql = `
        SELECT
            k.id_konsultasi,
            p.nama,
            p.no_hp,
            k.keluhan,
            k.jadwal_pemeriksaan,
            k.status
        FROM konsultasi k
        JOIN pelanggan p
            ON k.id_pelanggan = p.id_pelanggan
        WHERE k.jadwal_pemeriksaan IS NOT NULL
        ORDER BY k.jadwal_pemeriksaan ASC
    `;

    dbCustomer.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Gagal mengambil jadwal"
            });
        }

        res.json(results);
    });
});


// =====================================
// 9. MENAMBAHKAN / MENGUBAH JADWAL
// =====================================
router.put("/konsultasi/:id/jadwal", (req, res) => {
    const { jadwal_pemeriksaan } = req.body;

    if (!jadwal_pemeriksaan) {
        return res.status(400).json({
            message: "Jadwal pemeriksaan wajib diisi"
        });
    }

    dbCustomer.query(
        `UPDATE konsultasi
         SET jadwal_pemeriksaan = ?
         WHERE id_konsultasi = ?`,
        [jadwal_pemeriksaan, req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Gagal menyimpan jadwal"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Konsultasi tidak ditemukan"
                });
            }

            res.json({
                message: "Jadwal berhasil disimpan"
            });
        }
    );
});


// =====================================
// 10. EXPORT ROUTER
// =====================================
module.exports = router;
