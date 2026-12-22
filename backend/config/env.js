const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "../..");
const envCandidates = [
    path.join(rootDir, ".env"),
    path.resolve(__dirname, "../.env")
];

function parseAndLoadEnv(filePath) {
    if (!fs.existsSync(filePath)) {
        return false;
    }

    if (typeof process.loadEnvFile === "function") {
        process.loadEnvFile(filePath);
        return true;
    }

    const content = fs.readFileSync(filePath, "utf8");
    for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith("#")) continue;

        const eqIndex = line.indexOf("=");
        if (eqIndex === -1) continue;

        const key = line.slice(0, eqIndex).trim();
        let value = line.slice(eqIndex + 1).trim();

        if (
            (value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))
        ) {
            value = value.slice(1, -1);
        }

        if (!(key in process.env)) {
            process.env[key] = value;
        }
    }

    return true;
}

for (const candidate of envCandidates) {
    if (parseAndLoadEnv(candidate)) {
        break;
    }
}

function syncFrontendEnv() {
    const port = process.env.PORT || 3000;
    const apiBaseUrl = (process.env.API_BASE_URL || `http://localhost:${port}`).replace(/\/+$/, "");

    const content =
        "// File ini otomatis disinkronkan dari .env oleh backend/config/env.js\n" +
        `window.ENV = {\n    API_BASE_URL: ${JSON.stringify(apiBaseUrl)}\n};\n`;

    const targets = [
        path.join(rootDir, "customer", "js", "env.js"),
        path.join(rootDir, "dokter", "js", "env.js")
    ];

    for (const target of targets) {
        try {
            if (fs.existsSync(path.dirname(target))) {
                fs.writeFileSync(target, content, "utf8");
            }
        } catch (err) {
            // Abaikan jika berjalan di filesystem read-only (mis. Vercel serverless)
        }
    }
}

syncFrontendEnv();
