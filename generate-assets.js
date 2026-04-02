// Script สำหรับสร้าง placeholder assets (PNG) ด้วย Node.js
// ใช้ Canvas API ผ่าน node-canvas หรือใช้วิธีเขียน pixel data ตรงๆ
//
// รันด้วย: node generate-assets.js
// ต้องติดตั้งก่อน: npm install canvas

import { createCanvas } from 'canvas'
import { writeFileSync, mkdirSync } from 'fs'

mkdirSync('./public/assets', { recursive: true })

// ===== HELPER =====
function savePNG(canvas, filename) {
  const buf = canvas.toBuffer('image/png')
  writeFileSync(`./public/assets/${filename}`, buf)
  console.log(`✓ saved: public/assets/${filename}`)
}

// ===== PLAYER SPRITESHEET =====
// 7 frames × 16px = 112×16 sprite sheet
// frame 0: idle, 1-4: walk, 5: jump, 6: fall
const FRAME_W = 16, FRAME_H = 16
const FRAMES  = 7
const pc = createCanvas(FRAME_W * FRAMES, FRAME_H)
const px = pc.getContext('2d')

// palette
const SKIN  = '#f5cba7'
const HAIR  = '#2c3e50'
const SHIRT = '#6c5ce7'
const PANTS = '#2d3436'
const SHOE  = '#e17055'

// วาด pixel art แต่ละ frame
function drawPlayer(ctx, ox, frame) {
  // เนื้อหน้า
  ctx.fillStyle = SKIN
  ctx.fillRect(ox+5, 1, 6, 5)
  // ผม
  ctx.fillStyle = HAIR
  ctx.fillRect(ox+4, 0, 8, 3)
  // ตา
  ctx.fillStyle = '#000'
  ctx.fillRect(ox+6, 2, 1, 1)
  ctx.fillRect(ox+9, 2, 1, 1)
  // เสื้อ
  ctx.fillStyle = SHIRT
  ctx.fillRect(ox+4, 6, 8, 5)
  // แขน
  ctx.fillStyle = SKIN

  if (frame >= 1 && frame <= 4) {
    // walk animation — แขนแกว่ง
    const swing = [2, 0, -2, 0][frame - 1]
    ctx.fillRect(ox+2, 6+swing, 2, 4)
    ctx.fillRect(ox+12, 6-swing, 2, 4)
  } else {
    ctx.fillRect(ox+2, 7, 2, 4)
    ctx.fillRect(ox+12, 7, 2, 4)
  }

  // กางเกง
  ctx.fillStyle = PANTS
  const legOffset = (frame >= 1 && frame <= 4)
    ? [0, 1, 0, -1][frame - 1]
    : 0

  ctx.fillRect(ox+4, 11, 3, 4)
  ctx.fillRect(ox+9, 11, 3, 4)

  if (frame === 5) {
    // jump: ขางอ
    ctx.clearRect(ox+4, 13, 8, 4)
    ctx.fillRect(ox+3, 11, 3, 3)
    ctx.fillRect(ox+10, 11, 3, 3)
    ctx.fillRect(ox+1, 13, 3, 2)
    ctx.fillRect(ox+12, 13, 3, 2)
  } else if (frame === 6) {
    // fall: ขาเหยียด
    ctx.fillRect(ox+4, 11, 3, 5)
    ctx.fillRect(ox+9, 11, 3, 5)
  }

  // รองเท้า
  ctx.fillStyle = SHOE
  if (frame === 5) {
    ctx.fillRect(ox+0, 14, 4, 2)
    ctx.fillRect(ox+12, 14, 4, 2)
  } else {
    ctx.fillRect(ox+4,  14, 3, 2)
    ctx.fillRect(ox+9,  14, 3, 2)
  }
}

for (let i = 0; i < FRAMES; i++) {
  drawPlayer(px, i * FRAME_W, i)
}
savePNG(pc, 'player.png')

// ===== TILESET 128×16 (8 tiles × 16px) =====
const tc = createCanvas(128, 16)
const tx = tc.getContext('2d')

// tile 0: sky (transparent)
// tile 1: grass top
tx.fillStyle = '#55aa44'
tx.fillRect(16, 0, 16, 4)
tx.fillStyle = '#774422'
tx.fillRect(16, 4, 16, 12)

// tile 2: dirt
tx.fillStyle = '#774422'
tx.fillRect(32, 0, 16, 16)
tx.fillStyle = '#886633'
for (let y = 2; y < 16; y += 4) tx.fillRect(32+2, y, 12, 2)

// tile 3: stone
tx.fillStyle = '#888899'
tx.fillRect(48, 0, 16, 16)
tx.fillStyle = '#999aaa'
tx.fillRect(49, 1, 6, 6)
tx.fillRect(57, 3, 6, 4)
tx.fillRect(50, 9, 8, 5)

// tile 4: platform top
tx.fillStyle = '#aa7733'
tx.fillRect(64, 0, 16, 4)
tx.fillStyle = '#885522'
tx.fillRect(64, 4, 16, 12)

// tile 16 (y=0, but we'll use a second row): coin  ← actually store at x=0 y=0 frame16 not used here
// สร้าง coin แยก (วางที่ frame 16 = x:256 แต่ tileset แค่ 128px ไม่พอ — ใช้ placeholder สีเหลือง)
tx.fillStyle = '#fdcb6e'
tx.beginPath()
tx.arc(8, 8, 5, 0, Math.PI * 2)
tx.fill()
tx.fillStyle = '#e6b44f'
tx.beginPath()
tx.arc(7, 7, 2, 0, Math.PI * 2)
tx.fill()

savePNG(tc, 'tiles.png')

// ===== BACKGROUNDS =====

// bg-sky (solid gradient)
const skyC = createCanvas(320, 180)
const skyX = skyC.getContext('2d')
const skyGrad = skyX.createLinearGradient(0, 0, 0, 180)
skyGrad.addColorStop(0, '#4facfe')
skyGrad.addColorStop(1, '#a8edea')
skyX.fillStyle = skyGrad
skyX.fillRect(0, 0, 320, 180)
// ดาว (จุดเล็กๆ)
skyX.fillStyle = '#ffffff'
for (let i = 0; i < 30; i++) {
  const sx = Math.floor(Math.random() * 320)
  const sy = Math.floor(Math.random() * 90)
  skyX.fillRect(sx, sy, 1, 1)
}
savePNG(skyC, 'bg-sky.png')

// bg-mountains
const mtC = createCanvas(320, 180)
const mtX = mtC.getContext('2d')
mtX.fillStyle = '#7986cb88'

function mountain(ctx, x, w, h) {
  ctx.beginPath()
  ctx.moveTo(x, 180)
  ctx.lineTo(x + w / 2, 180 - h)
  ctx.lineTo(x + w, 180)
  ctx.fill()
}

mountain(mtX, 0, 120, 100)
mountain(mtX, 80, 100, 80)
mountain(mtX, 160, 130, 110)
mountain(mtX, 240, 90, 70)
savePNG(mtC, 'bg-mountains.png')

// bg-trees
const trC = createCanvas(320, 180)
const trX = trC.getContext('2d')

function tree(ctx, x, h) {
  ctx.fillStyle = '#3d5c3a'
  ctx.fillRect(x + 4, 180 - h, 4, h)        // ลำต้น
  ctx.fillStyle = '#2d8c2a'
  ctx.fillRect(x, 180 - h - 16, 12, 20)     // ใบ
  ctx.fillStyle = '#1d6c1a'
  ctx.fillRect(x + 2, 180 - h - 28, 8, 16)  // ยอด
}

for (let tx2 = 0; tx2 < 320; tx2 += 30) {
  tree(trX, tx2 + Math.floor(Math.random() * 10) - 5, 30 + Math.floor(Math.random() * 20))
}
savePNG(trC, 'bg-trees.png')

// ===== LEVEL 1 TILEMAP JSON =====
const level = {
  "version": "1.6",
  "tiledversion": "1.10.0",
  "width": 40,
  "height": 12,
  "tilewidth": 16,
  "tileheight": 16,
  "infinite": false,
  "tilesets": [{
    "firstgid": 1,
    "name": "tiles",
    "tilewidth": 16,
    "tileheight": 16,
    "image": "tiles.png",
    "imagewidth": 128,
    "imageheight": 16,
    "tilecount": 8,
    "columns": 8,
    "tiles": [
      { "id": 1, "properties": [{ "name": "collides", "type": "bool", "value": true }] },
      { "id": 2, "properties": [{ "name": "collides", "type": "bool", "value": true }] },
      { "id": 3, "properties": [{ "name": "collides", "type": "bool", "value": true }] },
      { "id": 4, "properties": [{ "name": "collides", "type": "bool", "value": true }] }
    ]
  }],
  "layers": [
    {
      "name": "Background",
      "type": "tilelayer",
      "x": 0, "y": 0,
      "width": 40, "height": 12,
      "visible": true,
      "opacity": 1,
      "data": Array(40 * 12).fill(0)
    },
    {
      "name": "Ground",
      "type": "tilelayer",
      "x": 0, "y": 0,
      "width": 40, "height": 12,
      "visible": true,
      "opacity": 1,
      "data": (() => {
        const d = Array(40 * 12).fill(0)
        // วางพื้นแถวล่างสุด (แถว 11)
        for (let x = 0; x < 40; x++) d[11 * 40 + x] = 2  // grass top
        for (let x = 0; x < 40; x++) d[10 * 40 + x] = 3  // dirt (ใต้หญ้า)

        // platforms ลอย
        for (let x = 5; x <= 9; x++) d[8 * 40 + x] = 5   // tile 4 = platform
        for (let x = 14; x <= 18; x++) d[6 * 40 + x] = 5
        for (let x = 22; x <= 27; x++) d[8 * 40 + x] = 5
        for (let x = 30; x <= 35; x++) d[6 * 40 + x] = 5

        return d
      })()
    },
    {
      "name": "Foreground",
      "type": "tilelayer",
      "x": 0, "y": 0,
      "width": 40, "height": 12,
      "visible": true,
      "opacity": 1,
      "data": Array(40 * 12).fill(0)
    },
    {
      "name": "Objects",
      "type": "objectgroup",
      "x": 0, "y": 0,
      "visible": true,
      "opacity": 1,
      "objects": [
        { "id": 1, "name": "spawn",  "x": 32,  "y": 140, "width": 16, "height": 16 },
        { "id": 2, "name": "coin",   "x": 112, "y": 115, "width": 8,  "height": 8 },
        { "id": 3, "name": "coin",   "x": 128, "y": 115, "width": 8,  "height": 8 },
        { "id": 4, "name": "coin",   "x": 144, "y": 115, "width": 8,  "height": 8 },
        { "id": 5, "name": "coin",   "x": 240, "y": 115, "width": 8,  "height": 8 },
        { "id": 6, "name": "coin",   "x": 256, "y": 115, "width": 8,  "height": 8 },
        { "id": 7, "name": "coin",   "x": 352, "y": 90,  "width": 8,  "height": 8 }
      ]
    }
  ]
}

writeFileSync('./public/assets/level1.json', JSON.stringify(level, null, 2))
console.log('✓ saved: public/assets/level1.json')

console.log('\n✅ All assets generated! Run: npm run dev')
