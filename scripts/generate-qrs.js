import fs from 'fs';
import path from 'path';
import QRCode from 'qrcode';

// Production URL of the album. Each QR opens /scan?t=<hashToken>.
const BASE_URL = 'https://album-puerta.vercel.app';

const stands = JSON.parse(fs.readFileSync('./src/data/stands.json', 'utf8'));
const outputDir = './docs/qr';

fs.mkdirSync(outputDir, { recursive: true });

async function run() {
    for (const [index, stand] of stands.entries()) {
        const url = new URL('/scan', BASE_URL);
        url.searchParams.set('t', stand.hashToken);

        // e.g. 01-futbol-en-senas.png: card number + the artwork's file name.
        const slug = path.basename(stand.imageUrl, path.extname(stand.imageUrl));
        const number = String(index + 1).padStart(2, '0');
        const filePath = path.join(outputDir, `${number}-${slug}.png`);

        await QRCode.toFile(filePath, url.href, {
            width: 1024, // large enough to print without blurring
            margin: 2,
            errorCorrectionLevel: 'M',
            color: {
                dark: '#000000',
                light: '#ffffff'
            }
        });
        console.log(`✓ ${stand.name} -> ${filePath} (${url.href})`);
    }
}

run();
