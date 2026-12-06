
# URL Shortener

A simple and efficient URL Shortener backend application developed using Node.js, Express.js, and SQLite.

This project converts long URLs into short, easy-to-share links and redirects users to their original destinations.

## Features

- Create shortened URLs from long URLs.
- Generate unique 8-character random short codes.
- Validate URL formats.
- Allow only HTTP and HTTPS URLs.
- Store URL mappings permanently using SQLite.
- Retrieve all saved URLs.
- Redirect users using their short codes.
- Handle invalid URLs and missing short codes.

## Technologies Used

- Node.js
- Express.js
- SQLite
- JavaScript
- REST API

## Project Structure

CodeAlpha_URLShortner/
│
├── node_modules/
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
├── README.md
└── urls.db

Note: node_modules/ and urls.db are excluded from GitHub using .gitignore.

## Installation and Setup

### 1. Clone the repository

git clone YOUR_GITHUB_REPOSITORY_URL

### 2. Navigate to the project folder

cd CodeAlpha_URLShortner

### 3. Install dependencies

npm install

### 4. Start the server

node server.js

The server runs at:

http://localhost:3001

Note: This project uses the built-in node:sqlite module, so use a compatible Node.js version.

## API Endpoints

### 1. Home Route

GET /

Displays the welcome message.

### 2. Create Short URL

POST /api/urls

Request Body:

{
    "longUrl": "https://www.google.com"
}

Creates a shortened URL and stores it in the database.

### 3. Retrieve All URLs

GET /api/urls

Returns all stored URL mappings.

### 4. Redirect to Original URL

GET /:shortCode

Example:

GET /a3f91b2c

Redirects the user to the original URL associated with the short code.

## Error Handling

The application handles:

- Empty URL submissions.
- Invalid URL formats.
- Unsupported protocols.
- Non-existent short codes.
- Database operation errors.

## Database

SQLite is used to store URL information.

The URLs table contains:

- id
- long_url
- short_code
- created_at

## Author

Developed as part of the CodeAlpha Backend Development Internship.

## License

This project is created for educational and internship purposes.
