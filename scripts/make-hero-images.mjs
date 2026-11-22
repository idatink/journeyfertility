// Generates responsive hero images: node scripts/make-hero-images.mjs
// The source is 736px wide, so sizes stop there rather than upscaling.
import sharp from 'sharp';

const SRC = 'src/assets/hero.jpg';
const WIDTHS = [400, 736];
for (const w of WIDTHS) {
  const img = sharp(SRC).resize({ width: w });
  await img.clone().avif({ quality: 50 }).toFile(`public/hero/hero-${w}.avif`);
  await img.clone().webp({ quality: 72 }).toFile(`public/hero/hero-${w}.webp`);
  await img.clone().jpeg({ quality: 78, mozjpeg: true }).toFile(`public/hero/hero-${w}.jpg`);
}
const { width, height } = await sharp(SRC).metadata();
console.log('done', { width, height });
