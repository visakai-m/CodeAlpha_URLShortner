
const express = require("express");
const { DatabaseSync } = require("node:sqlite");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = 3001;

// Middleware to read JSON request data
app.use(express.json());

// Connect to SQLite database
const dbPath = path.join(__dirname, "urls.db");
const db = new DatabaseSync(dbPath);

// Create URLs table if it doesn't exist
db.exec(`
    CREATE TABLE IF NOT EXISTS urls (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        long_url TEXT NOT NULL,
        short_code TEXT UNIQUE NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

console.log("SQLite database connected successfully!");
console.log("Database location:", dbPath);

// Generate a secure random short code
function generateShortCode() {
    return crypto.randomBytes(4).toString("hex");
}

// HOME ROUTE
app.get("/", (req, res) => {
    res.send("Welcome to my URL Shortener Backend!");
});

// GET ALL SAVED URLS
app.get("/api/urls", (req, res) => {
    try {
        const urls = db.prepare(`
            SELECT
                id,
                long_url AS longUrl,
                short_code AS shortCode,
                created_at AS createdAt
            FROM urls
            ORDER BY id DESC
        `).all();

        res.status(200).json(urls);

    } catch (error) {
        console.error("Retrieval error:", error);

        res.status(500).json({
            message: "Unable to retrieve URLs"
        });
    }
});

// CREATE A SHORT URL
app.post("/api/urls", (req, res) => {

    const longUrl = req.body.longUrl;

    // Check whether URL was provided
    if (!longUrl || typeof longUrl !== "string" || !longUrl.trim()) {
        return res.status(400).json({
            message: "Please provide a valid URL"
        });
    }

    // Validate URL format
    let validatedUrl;

    try {
        validatedUrl = new URL(longUrl.trim());

        if (
            validatedUrl.protocol !== "http:" &&
            validatedUrl.protocol !== "https:"
        ) {
            return res.status(400).json({
                message: "Only HTTP and HTTPS URLs are allowed"
            });
        }

    } catch (error) {
        return res.status(400).json({
            message: "Invalid URL format"
        });
    }

    try {
        // Generate a unique short code
        let shortCode;
        let existingUrl;

        do {
            shortCode = generateShortCode();

            existingUrl = db.prepare(
                "SELECT id FROM urls WHERE short_code = ?"
            ).get(shortCode);

        } while (existingUrl);

        // Save URL in SQLite database
        const result = db.prepare(`
            INSERT INTO urls (long_url, short_code)
            VALUES (?, ?)
        `).run(validatedUrl.toString(), shortCode);

        // Retrieve the newly saved URL
        const newUrl = db.prepare(`
            SELECT
                id,
                long_url AS longUrl,
                short_code AS shortCode,
                created_at AS createdAt
            FROM urls
            WHERE id = ?
        `).get(Number(result.lastInsertRowid));

        res.status(201).json({
            message: "URL saved successfully",
            data: newUrl
        });

    } catch (error) {
        console.error("URL creation error:", error);

        res.status(500).json({
            message: "Unable to save URL"
        });
    }
});

// REDIRECT USING SHORT CODE
app.get("/:shortCode", (req, res) => {

    const shortCode = req.params.shortCode;

    try {
        const urlData = db.prepare(
            "SELECT long_url FROM urls WHERE short_code = ?"
        ).get(shortCode);

        if (!urlData) {
            return res.status(404).json({
                message: "Short URL not found"
            });
        }

        res.redirect(urlData.long_url);

    } catch (error) {
        console.error("Redirect error:", error);

        res.status(500).json({
            message: "Redirect failed"
        });
    }
});

// START SERVER
app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("URL Shortener Server is running!");
    console.log(`http://localhost:${PORT}`);
    console.log("--------------------------------");
});
