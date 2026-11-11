import fs from 'fs';
import path from 'path';
import QRCode from 'qrcode';

// Reemplazá con tu URL real de Vercel
const BASE_URL = 'https://albumpuerta.vercel.app/';

const stands = JSON.parse(fs.readFileSync('./src/data/stands.json', 'utf8'));
const outputDir = './generated-qrs';

if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
}

async function run() {
    for (const stand of stands) {
        const url = `${BASE_URL}/scan?t=${stand.hashToken}`;
        const filePath = path.join(outputDir, `${stand.id}-${stand.hashToken}.png`);

        await QRCode.toFile(filePath, url, {
            width: 400,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#ffffff'
            }
        });
        console.log(`✓ Generado QR para: ${stand.name} -> ${filePath}`);
    }
}

run();