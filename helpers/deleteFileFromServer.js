import fs from "fs";
import path from "path";

/**
 * Safely deletes a file from the server if it exists.
 * @param {string} relativePath - Relative file path (e.g. "uploads/logo.png")
 */
 const deleteFileIfExists = (relativePath) => {
    try {
        if (!relativePath) return;
        const fullPath = path.join(process.cwd(), relativePath);

        if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
        }
    } catch (error) {
        console.error(`Error deleting file: ${relativePath}`, error.message);
    }
};

export default deleteFileIfExists;