
require("./env");
const mysql = require("mysql2");

const dbCustomer = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_CUSTOMER_NAME || "naraya_customer",
    waitForConnections: true,
    connectionLimit: 10
});

const dbDokter = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_DOKTER_NAME || "naraya_dokter",
    waitForConnections: true,
    connectionLimit: 10
});

if (!process.env.VERCEL) {
    dbCustomer.getConnection((err, connection) => {
        if (err) {
            console.log("Koneksi database customer gagal:", err.message);
        } else {
            console.log("Database customer berhasil terhubung!");
            connection.release();
        }
    });

    dbDokter.getConnection((err, connection) => {
        if (err) {
            console.log("Koneksi database dokter gagal:", err.message);
        } else {
            console.log("Database dokter berhasil terhubung!");
            connection.release();
        }
    });
}

module.exports = {
    dbCustomer,
    dbDokter
};
