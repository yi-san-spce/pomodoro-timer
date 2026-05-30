// Quick icon generator using Electron's nativeImage
// Run: node scripts/generate-icons.js
const { nativeImage } = require('electron');
const fs = require('fs');
const path = require('path');

function createIcon(size) {
  // Create a simple tomato-themed icon using a data URL
  // Red circle with green leaf hint — built as SVG then converted
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
    <circle cx="32" cy="34" r="24" fill="#ff6b6b"/>
    <ellipse cx="32" cy="30" rx="18" ry="14" fill="#ff8787" opacity="0.5"/>
    <path d="M32 10 Q36 18 32 22" stroke="#4ecdc4" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="28" cy="26" r="3" fill="#ff4444" opacity="0.3"/>
  </svg>`;

  const buf = Buffer.from(svg);
  const img = nativeImage.createFromBuffer(buf, { width: size, height: size });
  return img;
}

const assetsDir = path.join(__dirname, '..', 'assets');
if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

// Generate PNG 512x512
const png512 = createIcon(512);
fs.writeFileSync(path.join(assetsDir, 'icon.png'), png512.toPNG());
console.log('✓ icon.png (512x512)');

// Generate PNG 16x16 (tray)
const png16 = createIcon(16);
fs.writeFileSync(path.join(assetsDir, 'tray-icon.png'), png16.toPNG());
console.log('✓ tray-icon.png (16x16)');

// For .ico we just copy the PNG as a placeholder
// (A proper .ico requires a different format, but electron-builder can use PNG for Windows too)
fs.writeFileSync(path.join(assetsDir, 'icon.ico'), png512.toPNG());
console.log('✓ icon.ico (from 512px PNG)');

console.log('\nAll icons generated!');
process.exit(0);
