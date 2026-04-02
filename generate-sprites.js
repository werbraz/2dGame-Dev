// generate-sprites.js
// สร้าง pixel art sprites ทั้งหมดสำหรับเกม 2D side-scrolling
//
// รันด้วย:
//   node generate-sprites.js          ← สร้างทุกอย่าง (draft)
//   node generate-sprites.js quality  ← สร้างทุกอย่าง (quality)
//   node generate-sprites.js player   ← สร้างเฉพาะ player (draft)
//   node generate-sprites.js player quality ← player คุณภาพสูง

import { saveImage } from './lib/image-client.js'

// หมายเหตุ: รัน script ด้วย:
//   OPENROUTER_API_KEY=$(grep OPENROUTER_API_KEY .env | cut -d= -f2) node generate-sprites.js [sprite] [quality]

// ─── Style prefix ─────────────────────────────────────────────────────────────
// ใช้ prefix เดิมทุกรูปเพื่อให้ style สม่ำเสมอ
const PIXEL = [
  'pixel art game sprite',
  '16-bit retro style',
  'clean sharp edges',
  'transparent background',
  'no anti-aliasing',
  'flat colors',
].join(', ')

const BG = [
  '2D side-scrolling platformer background',
  'pixel art',
  '16-bit retro',
  'no characters',
].join(', ')

// ─── Asset definitions ────────────────────────────────────────────────────────
const SPRITES = {
  // ตัวละครหลัก — spritesheet แบบ side view
  player: {
    file: 'player-sheet.png',
    prompt: `${PIXEL}, hero character sprite sheet, 4 frames walk cycle + 1 idle + 1 jump,
             arranged horizontally, small knight with helmet, blue armor,
             white background, each frame 16x16 pixels, total size 112x16`,
    quality: 'quality',
    size: 512,
  },

  // ศัตรู
  slime: {
    file: 'enemy-slime.png',
    prompt: `${PIXEL}, slime monster, green blob with angry eyes,
             2 frame animation idle + squish, white background, 16x16 each`,
    quality: 'draft',
    size: 256,
  },

  bat: {
    file: 'enemy-bat.png',
    prompt: `${PIXEL}, bat enemy, dark purple wings, red eyes,
             2 frame flap animation, white background, 16x16 each`,
    quality: 'draft',
    size: 256,
  },

  // ของสะสม
  coin: {
    file: 'coin.png',
    prompt: `${PIXEL}, gold coin, shiny, star burst effect, item pickup,
             centered on white background, 16x16 pixels`,
    quality: 'draft',
    size: 256,
  },

  gem: {
    file: 'gem-red.png',
    prompt: `${PIXEL}, ruby red gem crystal, facets, sparkle,
             item pickup, white background, 16x16`,
    quality: 'draft',
    size: 256,
  },

  // ไอเทม
  heart: {
    file: 'heart.png',
    prompt: `${PIXEL}, red heart health pickup, cute, glowing,
             white background, 16x16`,
    quality: 'draft',
    size: 256,
  },

  // Tileset สำหรับสร้างด่าน
  tiles: {
    file: 'tileset.png',
    prompt: `${PIXEL}, platformer tileset, forest/cave theme,
             grass top tile, dirt tile, stone tile, wooden platform tile,
             ladder tile, spike trap tile, water tile,
             arranged in a 8x4 grid, each tile 16x16, total 128x64,
             white background between tiles for easy slicing`,
    quality: 'quality',
    size: 512,
  },

  // Backgrounds (parallax layers)
  'bg-sky': {
    file: 'bg-sky.png',
    prompt: `${BG}, sky layer, gradient from deep blue to light blue,
             clouds, few stars, daytime, wide horizontal,
             320x180 pixels, no ground`,
    quality: 'draft',
    size: 512,
  },

  'bg-mountains': {
    file: 'bg-mountains.png',
    prompt: `${BG}, mountain silhouette layer, muted purple-blue mountains,
             misty atmosphere, no trees, transparent sky area,
             320x180, bottom aligned`,
    quality: 'draft',
    size: 512,
  },

  'bg-trees': {
    file: 'bg-trees.png',
    prompt: `${BG}, dark forest tree layer, silhouette pine trees,
             dark green, transparent sky, foreground trees slightly darker,
             320x180, bottom aligned`,
    quality: 'draft',
    size: 512,
  },
}

// ─── Main ─────────────────────────────────────────────────────────────────────
const [, , target, qualityOverride] = process.argv

// กรอง asset ที่ต้องการสร้าง
const toGenerate = target
  ? Object.entries(SPRITES).filter(([key]) => key === target)
  : Object.entries(SPRITES)

if (toGenerate.length === 0) {
  console.error(`❌ ไม่พบ sprite ชื่อ "${target}"`)
  console.log('ตัวเลือก:', Object.keys(SPRITES).join(', '))
  process.exit(1)
}

console.log(`\n🎨 Generating ${toGenerate.length} sprite(s) via OpenRouter\n`)

let ok = 0, fail = 0
for (const [key, asset] of toGenerate) {
  const quality = qualityOverride || asset.quality
  try {
    await saveImage(asset.prompt, asset.file, quality, asset.size)
    ok++
  } catch (err) {
    console.error(`\n❌ ${asset.file}: ${err.message}`)
    fail++
  }
}

console.log(`\n✅ Done — ${ok} saved, ${fail} failed`)
if (ok > 0) console.log('📂 public/assets/ ← วางไฟล์ไว้ที่นี่แล้ว')
