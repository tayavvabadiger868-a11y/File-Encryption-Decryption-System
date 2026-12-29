# File Encryption and Decryption System

## Project Description

File Encryption and Decryption System is a web-based cybersecurity application developed using Node.js, Express.js, HTML, CSS and JavaScript.

It allows users to upload files, encrypt them using AES-256-GCM encryption and decrypt them using a secret password.

## Features

- Upload files.
- Encrypt files using AES-256-GCM.
- Decrypt encrypted files.
- Password-based key generation using scrypt.
- Random salt and IV generation.
- File integrity verification.
- Download encrypted and decrypted files.
- No database required.

## Technologies Used

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- Multer
- Crypto module

## Project Structure

```text
file-encryption-system/
├── backend/
│   ├── server.js
│   ├── encryption.js
│   ├── uploads/
│   ├── encrypted/
│   └── decrypted/
└── frontend/
    ├── index.html
    ├── style.css
    └── script.js
```

## Installation

1. Clone the repository.

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

2. Open the project.

```bash
cd file-encryption-system/backend
```

3. Install dependencies.

```bash
npm install express multer
```

4. Start the server.

```bash
node server.js
```

5. Open the application using Cloud Shell Web Preview on port 3000.

## Encryption Algorithm

AES-256-GCM

## Key Generation

Node.js Crypto scrypt function.

## Storage

Local file system. No database is used.

## Security

- Random salt and IV.
- Authenticated encryption.
- Password-based key derivation.
- File integrity verification.

## Project Purpose

Developed as a BCA Final-Year Project to demonstrate file security, cryptography and web application development.

## Author

BCA Final-Year Student
