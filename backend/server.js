
require("./config/env");
const express = require("express");
const cors = require("cors");
require("./config/database");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const corsOrigin = process.env.CORS_ORIGIN;

app.use(
    corsOrigin && corsOrigin !== "*"
        ? cors({ origin: corsOrigin.split(",").map((origin) => origin.trim()) })
        : cors()
);
app.use(express.json());

// Tes route sebelum route lainnya
app.get("/tes-konsultasi", (req, res) => {
    res.json({
        status: "berhasil",
        pesan: "Server membaca route konsultasi"
    });
});

const customerRoutes = require("./routes/customer");
app.use("/api/pelanggan", customerRoutes);

const dokterRoutes = require("./routes/dokter");
app.use("/api/dokter", dokterRoutes);

app.get("/", (req, res) => {
    res.send("Backend Naraya Beauty berhasil berjalan!");
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server Naraya Beauty berjalan di http://localhost:${PORT}`);
    });
}

module.exports = app;
