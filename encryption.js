
const crypto = require("crypto");
const fs = require("fs");

// Encryption function
function encryptFile(inputPath, outputPath, password) {
    const data = fs.readFileSync(inputPath);

    // Generate random salt and IV
    const salt = crypto.randomBytes(16);
    const iv = crypto.randomBytes(12);

    // Generate 32-byte key from password
    const key = crypto.scryptSync(password, salt, 32);

    // AES-256-GCM encryption
    const cipher = crypto.createCipheriv(
        "aes-256-gcm",
        key,
        iv
    );

    const encrypted = Buffer.concat([
        cipher.update(data),
        cipher.final()
    ]);

    const authTag = cipher.getAuthTag();

    // File format:
    // MAGIC + SALT + IV + AUTH TAG + ENCRYPTED DATA
    const result = Buffer.concat([
        Buffer.from("FENC"),
        salt,
        iv,
        authTag,
        encrypted
    ]);

    fs.writeFileSync(outputPath, result);
}

// Decryption function
function decryptFile(inputPath, outputPath, password) {
    const data = fs.readFileSync(inputPath);

    // Minimum header size: 4 + 16 + 12 + 16 bytes
    if (data.length < 48 || data.subarray(0, 4).toString() !== "FENC") {
        throw new Error("Invalid encrypted file");
    }

    const salt = data.subarray(4, 20);
    const iv = data.subarray(20, 32);
    const authTag = data.subarray(32, 48);
    const encrypted = data.subarray(48);

    const key = crypto.scryptSync(password, salt, 32);

    const decipher = crypto.createDecipheriv(
        "aes-256-gcm",
        key,
        iv
    );

    decipher.setAuthTag(authTag);

    // Authentication is checked by final()
    const decrypted = Buffer.concat([
        decipher.update(encrypted),
        decipher.final()
    ]);

    fs.writeFileSync(outputPath, decrypted);
}

module.exports = {
    encryptFile,
    decryptFile
};
