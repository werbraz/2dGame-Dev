import OpenAI from 'openai'
import { writeFile, mkdir } from 'fs/promises'

// ─── Model mapping ───────────────────────────────────────────────
// draft   = เร็ว ถูก ใช้ตอน iterate/ทดสอบ
// quality = ดีกว่า ใช้ตอน final
const MODELS = {
  draft:   'black-forest-labs/flux.2-flex',
  quality: 'black-forest-labs/flux.2-pro',
}

// ─── Client (lazy) ───────────────────────────────────────────────
// สร้าง client ตอนใช้งาน ไม่ใช่ตอน import
// เพราะ ESM hoisting ทำให้ dotenv ยังไม่โหลดตอน module initialize
let _client = null
function getClient() {
  if (!_client) {
    const key = process.env.OPENROUTER_API_KEY
    if (!key || key.startsWith('sk-or-xxx')) {
      throw new Error('OPENROUTER_API_KEY ยังไม่ได้ตั้งค่าใน .env')
    }
    _client = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: key,
    })
  }
  return _client
}

// ─── generateImage ───────────────────────────────────────────────
async function generateImage({ prompt, quality = 'draft', size = 512 }) {
  const model = MODELS[quality] ?? MODELS.draft

  console.log(`  → model: ${model} (${quality})`)

  const response = await getClient().chat.completions.create({
    model,
    messages: [{ role: 'user', content: prompt }],
    modalities: ['image'],
    image_config: { image_size: `${size}x${size}` },
  })

  const msg = response.choices[0].message

  // OpenRouter ส่ง images เป็น array ของ {type, image_url: {url}}
  const imageUrl =
    msg.images?.[0]?.image_url?.url ??                                            // {type, image_url: {url}}
    (Array.isArray(msg.content) && msg.content.find(c => c.type === 'image_url')?.image_url?.url) ?? // content blocks
    (typeof msg.content === 'string' && msg.content.startsWith('data:') ? msg.content : null)

  if (!imageUrl) {
    throw new Error(`No image returned from OpenRouter (model: ${model})`)
  }

  return imageUrl   // "data:image/png;base64,..."
}

// ─── saveImage ───────────────────────────────────────────────────
// prompt   — text prompt ที่อธิบายภาพ
// filename — ชื่อไฟล์ปลายทาง (บันทึกใน public/assets/)
// quality  — 'draft' | 'quality'
// size     — ขนาดพิกเซล (ควรเป็น power-of-2: 256, 512, 1024)
export async function saveImage(prompt, filename, quality = 'draft', size = 512) {
  await mkdir('public/assets', { recursive: true })

  process.stdout.write(`⏳ ${filename} ... `)

  const imageData = await generateImage({ prompt, quality, size })

  // OpenRouter ส่งกลับมาเป็น base64 data URL
  const base64 = imageData.split(',')[1]
  await writeFile(`public/assets/${filename}`, Buffer.from(base64, 'base64'))

  console.log(`✓ saved (${quality})`)
  return `public/assets/${filename}`
}
