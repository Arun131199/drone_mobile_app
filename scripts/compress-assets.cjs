const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

sharp.cache(false);

const ASSETS_DIR = path.join(__dirname, "..", "assets");
const MAX_WIDTH = 1600;
const MIN_SIZE_BYTES = 300 * 1024;
const SKIP = new Set(["icon.png", "adaptive-icon.png", "favicon.png"]);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

async function compress(file) {
  const ext = path.extname(file).toLowerCase();
  if (SKIP.has(path.basename(file)) || ![".png", ".jpg", ".jpeg"].includes(ext)) {
    return null;
  }

  const before = fs.statSync(file).size;
  if (before < MIN_SIZE_BYTES) return null;

  let pipeline = sharp(file).resize({ width: MAX_WIDTH, withoutEnlargement: true });
  pipeline =
    ext === ".png"
      ? pipeline.png({ quality: 80, compressionLevel: 9, palette: true })
      : pipeline.jpeg({ quality: 80, mozjpeg: true });

  const buffer = await pipeline.toBuffer();
  if (buffer.length >= before) return null;

  fs.writeFileSync(file, buffer);
  return { before, after: buffer.length };
}

(async () => {
  let saved = 0;
  for (const file of walk(ASSETS_DIR)) {
    try {
      const result = await compress(file);
      if (result) {
        saved += result.before - result.after;
        const name = path.relative(ASSETS_DIR, file);
        const beforeMb = (result.before / 1048576).toFixed(1);
        const afterMb = (result.after / 1048576).toFixed(1);
        process.stdout.write(`${name}: ${beforeMb} MB -> ${afterMb} MB\n`);
      }
    } catch (err) {
      throw new Error(`Error compressing ${file}: ${err.message}`);
    }
  }
  process.stdout.write(`Total saved: ${(saved / 1048576).toFixed(1)} MB\n`);
})();