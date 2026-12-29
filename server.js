
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const { encryptFile, decryptFile } = require("./encryption");

const app = express();
const PORT = process.env.PORT || 3000;

const frontendPath = path.join(__dirname, "../frontend");
const uploadDir = path.join(__dirname, "uploads");
const encryptedDir = path.join(__dirname, "encrypted");
const decryptedDir = path.join(__dirname, "decrypted");

// Create folders if they do not exist
[uploadDir, encryptedDir, decryptedDir].forEach(dir => {
    fs.mkdirSync(dir, { recursive: true });
});

// Serve frontend
app.use(express.static(frontendPath));

// Multer upload configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, crypto.randomUUID());
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024
    }
});

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
});

// Encryption API
app.post("/api/encrypt", upload.single("file"), (req, res) => {
    let outputPath;

    try {
        const password = req.body.password;

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a file"
            });
        }

        if (!password || password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const originalName = path.basename(req.file.originalname);
        const downloadName = originalName + ".enc";

        const id = crypto.randomUUID();
        outputPath = path.join(encryptedDir, id);

        encryptFile(req.file.path, outputPath, password);

        res.json({
            message: "File encrypted successfully!",
            downloadUrl: "/api/download/" + id,
            downloadName
        });

    } catch (error) {
        console.error("Encryption failed");

        res.status(500).json({
            message: "Encryption failed"
        });

    } finally {
        if (req.file) {
            fs.unlink(req.file.path, () => { });
        }
    }
});

// Decryption API
app.post("/api/decrypt", upload.single("file"), (req, res) => {
    let outputPath;

    try {
        const password = req.body.password;

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload an encrypted file"
            });
        }

        if (!password) {
            return res.status(400).json({
                message: "Please enter your secret password"
            });
        }

        const originalName = path.basename(req.file.originalname);
        const downloadName = originalName.endsWith(".enc")
            ? originalName.slice(0, -4)
            : "decrypted_" + originalName;

        const id = crypto.randomUUID();
        outputPath = path.join(decryptedDir, id);

        decryptFile(req.file.path, outputPath, password);

        res.json({
            message: "File decrypted successfully!",
            downloadUrl: "/api/download/" + id,
            downloadName
        });

    } catch (error) {
        console.error("Decryption failed");

        res.status(400).json({
            message: "Wrong password or damaged encrypted file"
        });

    } finally {
        if (req.file) {
            fs.unlink(req.file.path, () => { });
        }
    }
});

// Download API
app.get("/api/download/:id", (req, res) => {
    const id = req.params.id;

    if (!/^[0-9a-f-]{36}$/i.test(id)) {
        return res.status(400).send("Invalid download ID");
    }

    const filePath = [
        path.join(encryptedDir, id),
        path.join(decryptedDir, id)
    ].find(file => fs.existsSync(file));

    if (!filePath) {
        return res.status(404).send("File not found or already downloaded");
    }

    const downloadName = req.query.name
        ? path.basename(req.query.name)
        : "downloaded-file";

    res.download(filePath, downloadName, error => {
        fs.unlink(filePath, () => { });

        if (error && !res.headersSent) {
            res.status(500).send("Download failed");
        }
    });
});

// Upload error handling
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            message: err.code === "LIMIT_FILE_SIZE"
                ? "Maximum file size is 10 MB"
                : "File upload failed"
        });
    }

    res.status(500).json({
        message: "Something went wrong"
    });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
