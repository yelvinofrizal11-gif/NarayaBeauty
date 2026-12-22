
require("./env");
const mysql = require("mysql2");

const dbCustomer = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_CUSTOMER_NAME || "naraya_customer"
});

const dbDokter = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_DOKTER_NAME || "naraya_dokter"
});

dbCustomer.connect((err) => {
    if (err) {
        console.log("Koneksi database customer gagal:", err.message);
    } else {
        console.log("Database customer berhasil terhubung!");
    }
});

dbDokter.connect((err) => {
    if (err) {
        console.log("Koneksi database dokter gagal:", err.message);
    } else {
        console.log("Database dokter berhasil terhubung!");
    }
});

module.exports = {
    dbCustomer,
    dbDokter
};
