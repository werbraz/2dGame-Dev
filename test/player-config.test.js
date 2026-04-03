// test/player-config.test.js
// ทดสอบ physics hitbox ของ player ว่าตรงกับ visual จริงไหม
// รันด้วย: node --test test/player-config.test.js

import { test } from 'node:test'
import assert from 'node:assert/strict'

// ─── Constants (ต้องตรงกับ Player.js และ GameScene.js) ──────────────────────
const FRAME_W   = 256   // 1024px / 4 frames
const FRAME_H   = 768
const DISPLAY_W = 18    // setDisplaySize
const DISPLAY_H = 26

// scale ที่ Phaser ใช้ภายใน (setDisplaySize หาร frameSize)
const SCALE_X = DISPLAY_W / FRAME_W   // 0.0703
const SCALE_Y = DISPLAY_H / FRAME_H   // 0.0339

// ตำแหน่ง character จริงใน frame (วัดจากภาพ player-sheet.png)
// knight ยืนอยู่ประมาณ frame_y 30 ถึง 500 (ล่างสุดของตัวละครก่อนเริ่มพื้นที่ว่าง)
// วัดจาก pixel จริง (python: rows_with_pixels.min/max บน alpha>30)
const CHAR_TOP_FRAME    = 193
const CHAR_BOTTOM_FRAME = 530   // เท้าของ knight วัดได้ frame y=530

// ค่าที่ตั้งใน Player.js (body.setSize / setOffset — หน่วยเป็น frame pixels)
let BODY = { w: 179, h: 530, offX: 33, offY: 0 }
let SPAWN_Y = 245

// Ground top จาก GameScene: ground py=260, height=20, origin (0.5,0.5)
const GROUND_TOP = 260 - 20 / 2   // = 250

// ─── Helper ────────────────────────────────────────────────────────────────
function bodyWorldRect(spawnY) {
  const spriteTop  = spawnY - DISPLAY_H / 2   // origin (0.5, 0.5)
  const top    = spriteTop + BODY.offY * SCALE_Y
  const bottom = top + BODY.h * SCALE_Y
  const left   = (spawnY) + BODY.offX * SCALE_X   // x ไม่สำคัญสำหรับ vertical test
  const width  = BODY.w * SCALE_X
  return { top, bottom, width, height: BODY.h * SCALE_Y }
}

// ─── Tests ─────────────────────────────────────────────────────────────────

test('body bottom แตะ ground top (tolerance ±1px)', () => {
  const { bottom } = bodyWorldRect(SPAWN_Y)
  assert.ok(
    Math.abs(bottom - GROUND_TOP) <= 1,
    `body.bottom=${bottom.toFixed(2)} ต้องอยู่ที่ ground_top=${GROUND_TOP} (diff=${(bottom-GROUND_TOP).toFixed(2)}px)`
  )
})

test('body width พอดีกับตัวละคร (4–14px)', () => {
  const { width } = bodyWorldRect(SPAWN_Y)
  assert.ok(width >= 4,  `body.width=${width.toFixed(2)} แคบเกินไป`)
  assert.ok(width <= 14, `body.width=${width.toFixed(2)} กว้างเกินไป อาจชนกำแพงข้าง`)
})

test('body height ไม่เกิน display height', () => {
  const { height } = bodyWorldRect(SPAWN_Y)
  assert.ok(height <= DISPLAY_H, `body.height=${height.toFixed(2)} > display ${DISPLAY_H}`)
  assert.ok(height >= 10, `body.height=${height.toFixed(2)} เตี้ยเกินไป`)
})

test('character feet ใน frame อยู่ในช่วงที่สมเหตุสมผล', () => {
  assert.ok(CHAR_BOTTOM_FRAME > FRAME_H * 0.5,
    `เท้าควรอยู่ครึ่งล่างของ frame (${CHAR_BOTTOM_FRAME} > ${FRAME_H * 0.5})`)
  assert.ok(CHAR_BOTTOM_FRAME < FRAME_H * 0.9,
    `เท้าไม่ควรอยู่ล่างสุดจริงๆ (${CHAR_BOTTOM_FRAME} < ${FRAME_H * 0.9})`)
})

test('spawn y ให้ body bottom แตะ ground ได้พอดี', () => {
  // ถ้า body.offY = 0, BODY.h = CHAR_BOTTOM_FRAME
  // body bottom ใน world = spriteTop + CHAR_BOTTOM_FRAME * SCALE_Y
  // = (spawnY - DISPLAY_H/2) + CHAR_BOTTOM_FRAME * SCALE_Y
  // ต้องการให้ = GROUND_TOP
  const ideal = GROUND_TOP - CHAR_BOTTOM_FRAME * SCALE_Y + DISPLAY_H / 2
  const diff   = Math.abs(SPAWN_Y - ideal)
  assert.ok(diff <= 1,
    `SPAWN_Y=${SPAWN_Y} ควรเป็น ${ideal.toFixed(1)} (diff=${diff.toFixed(2)}px)`)
})

// ─── วิเคราะห์ปัญหาเดิม ─────────────────────────────────────────────────────
test('[diagnosis] ค่าเดิม spawn=140, bodySize(60,600), offset(98,140) ทำให้ลอย', () => {
  const oldBody = { w: 60, h: 600, offX: 98, offY: 140 }
  const oldSpawn = 140
  const spriteTop  = oldSpawn - DISPLAY_H / 2
  const bodyBottom = spriteTop + oldBody.offY * SCALE_Y + oldBody.h * SCALE_Y
  const gap = GROUND_TOP - bodyBottom
  // ถ้า gap > 0 → body ไม่ถึงพื้น (ลอย)
  // ถ้า gap < 0 → body จมลงพื้น
  console.log(`  old body.bottom=${bodyBottom.toFixed(1)}, ground=${GROUND_TOP}, gap=${gap.toFixed(1)}px`)

  // character visual feet (frame y=500) ใน world
  const charFeetWorld = spriteTop + CHAR_BOTTOM_FRAME * SCALE_Y
  const visualGap = GROUND_TOP - charFeetWorld
  console.log(`  visual feet=${charFeetWorld.toFixed(1)}, ground=${GROUND_TOP}, visual_gap=${visualGap.toFixed(1)}px`)
  assert.ok(visualGap > 3, `ค่าเดิมทำให้ visual ลอยเหนือพื้น ${visualGap.toFixed(1)}px`)
})
