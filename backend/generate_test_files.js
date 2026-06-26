import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create test_assets directory in the workspace root
const testAssetsDir = path.join(__dirname, "..", "test_assets");
if (!fs.existsSync(testAssetsDir)) {
  fs.mkdirSync(testAssetsDir, { recursive: true });
}

// 1. Valid 1x1 transparent PNG file (base64 decoded)
const pngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const pngBuffer = Buffer.from(pngBase64, "base64");
fs.writeFileSync(path.join(testAssetsDir, "valid_logo.png"), pngBuffer);
fs.writeFileSync(path.join(testAssetsDir, "valid_favicon.png"), pngBuffer);
fs.writeFileSync(path.join(testAssetsDir, "valid_service.png"), pngBuffer);

// 2. Invalid PDF file
fs.writeFileSync(path.join(testAssetsDir, "invalid_file.pdf"), "This is a dummy PDF file content.");

// 3. Invalid EXE file
fs.writeFileSync(path.join(testAssetsDir, "invalid_file.exe"), "This is a dummy EXE file content.");

// 4. Large 6MB file (larger than the 5MB upload limit)
const largeBuffer = Buffer.alloc(6 * 1024 * 1024); // 6MB of zeroes
fs.writeFileSync(path.join(testAssetsDir, "large_image.jpg"), largeBuffer);

console.log("Test assets generated successfully in:", testAssetsDir);
