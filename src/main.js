import Phaser from 'phaser'
import { PreloadScene }  from './scenes/PreloadScene.js'
import { MenuScene }     from './scenes/MenuScene.js'
import { GameScene }     from './scenes/GameScene.js'
import { GameOverScene } from './scenes/GameOverScene.js'

const config = {
  type: Phaser.AUTO,          // ใช้ WebGL ถ้าได้, ไม่งั้นใช้ Canvas
  width: 320,                 // ความกว้างหน้าจอแบบ pixel art (เล็กแล้ว scale ขึ้น)
  height: 180,                // 16:9 ratio ที่ pixel art นิยมใช้
  zoom: 3,                    // ขยาย 3x เพื่อให้ดูชัดบนหน้าจอใหญ่
  backgroundColor: '#1a1a2e',
  pixelArt: true,             // *** สำคัญมาก! ปิด anti-aliasing ให้ pixel ดูคมชัด ***
  roundPixels: true,          // ป้องกัน sprite กระตุกครึ่ง pixel
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 600 },   // แรงโน้มถ่วง (pixel ต่อวินาที²)
      debug: false
    }
  },
  scene: [PreloadScene, MenuScene, GameScene, GameOverScene]
}

new Phaser.Game(config)
