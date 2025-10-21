import multer from "multer";
import fs from "fs";
import crypto from "crypto";
import path from "path";
import express from "express";

const uploadDir = path.join(process.cwd(), "uploads");

export const serveStaticFiles = express.static(uploadDir);

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const name = path.basename(file.originalname, ext);
    const hash = crypto
      .createHash("md5")
      .update(name + Date.now())
      .digest("hex");
    cb(null, `${hash}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = [".png", ".jpg", ".jpeg", ".svg", ".heic", ".webp"];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) cb(null, true);
  else cb(new Error("Only image files are allowed"), false);
};

export const uploadSingle = multer({ storage, fileFilter }).single("picture");
export const uploadMultiple = multer({ storage, fileFilter }).array("files");

export const getUploadedFilePath = (file) => `uploads/${file.filename}`;