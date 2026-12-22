
const express = require("express");
const bcrypt = require("bcrypt");
const router = express.Router();

const { dbCustomer } = require("../config/database");

// =====================================
// GET SEMUA PELANGGAN
// =====================================
router.get("/", (req, res) => {
    const sql = `
        SELECT id_pelanggan, nama, email, no_hp, alamat
        FROM pelanggan
    `;

    dbCustomer.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Gagal mengambil data pelanggan"
            });
        }

        res.json(results);
    });
});

// =====================================
// REGISTRASI PELANGGAN
// =====================================
router.post("/", async (req, res) => {
    try {
        const { nama, email, password, no_hp, alamat } = req.body;

        if (!nama || !email || !password) {
            return res.status(400).json({
                message: "Nama, email, dan password wajib diisi"
            });
        }

        const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 12;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const sql = `
            INSERT INTO pelanggan
            (nama, email, password, no_hp, alamat)
            VALUES (?, ?, ?, ?, ?)
        `;

        dbCustomer.query(
            sql,
            [nama, email, hashedPassword, no_hp || null, alamat || null],
            (err, result) => {
                if (err) {
                    if (err.code === "ER_DUP_ENTRY") {
                        return res.status(409).json({
                            message: "Email sudah terdaftar"
                        });
                    }

                    return res.status(500).json({
                        message: "Gagal menambahkan pelanggan"
                    });
                }

                res.status(201).json({
                    message: "Pelanggan berhasil didaftarkan",
                    id_pelanggan: result.insertId
                });
            }
        );

    } catch (error) {
        res.status(500).json({
            message: "Terjadi kesalahan pada server"
        });
    }
});

// =====================================
// LOGIN PELANGGAN
// =====================================
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email dan password wajib diisi"
            });
        }

        const sql = "SELECT * FROM pelanggan WHERE email = ?";

        dbCustomer.query(sql, [email], async (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: "Terjadi kesalahan server"
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    message: "Email atau password salah"
                });
            }

            const pelanggan = results[0];

            const cocok = await bcrypt.compare(
                password,
                pelanggan.password
            );

            if (!cocok) {
                return res.status(401).json({
                    message: "Email atau password salah"
                });
            }

            res.json({
                message: "Login berhasil",
                pelanggan: {
                    id_pelanggan: pelanggan.id_pelanggan,
                    nama: pelanggan.nama,
                    email: pelanggan.email
                }
            });
        });

    } catch (error) {
        res.status(500).json({
            message: "Terjadi kesalahan server"
        });
    }
});

// =====================================
// KIRIM KONSULTASI PELANGGAN
// =====================================
router.post("/konsultasi", (req, res) => {
    const {
        id_pelanggan,
        keluhan,
        jenis_kulit,
        foto_kulit
    } = req.body;

    if (!id_pelanggan || !keluhan) {
        return res.status(400).json({
            message: "ID pelanggan dan keluhan wajib diisi"
        });
    }

    const sql = `
        INSERT INTO konsultasi
        (id_pelanggan, keluhan, jenis_kulit, foto_kulit)
        VALUES (?, ?, ?, ?)
    `;

    dbCustomer.query(
        sql,
        [
            id_pelanggan,
            keluhan,
            jenis_kulit || null,
            foto_kulit || null
        ],
        (err, result) => {
            if (err) {
                console.log("Error konsultasi:", err);

                return res.status(500).json({
                    message: "Gagal menyimpan konsultasi"
                });
            }

            res.status(201).json({
                message: "Konsultasi berhasil dikirim",
                id_konsultasi: result.insertId,
                status: "Menunggu"
            });
        }
    );
});

// =====================================
// RIWAYAT KONSULTASI PELANGGAN
// =====================================
router.get("/konsultasi/:id_pelanggan", (req, res) => {
    const { id_pelanggan } = req.params;

    const sql = `
        SELECT *
        FROM konsultasi
        WHERE id_pelanggan = ?
        ORDER BY created_at DESC
    `;

    dbCustomer.query(sql, [id_pelanggan], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Gagal mengambil riwayat konsultasi"
            });
        }

        res.json(results);
    });
});

module.exports = router;
