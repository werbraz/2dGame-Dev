import Phaser from 'phaser'
import { Player } from '../objects/Player.js'

// ขนาด tile สำหรับวางพื้นและ platform (หน่วย pixel ใน world space)
const TILE = 20

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' })
  }

  init() {
    this.score = 0
    this.coins = 0
  }

  create() {
    const W = 640   // world width (กว้างกว่าหน้าจอ 320px เพื่อ scroll)
    const H = 180

    // --- BACKGROUND ---
    // TileSprite = วนซ้ำภาพ และเลื่อนด้วย scrollFactor ต่างกันให้ดู parallax
    this.bgSky = this.add.tileSprite(0, 0, W, H, 'bg-sky')
      .setOrigin(0, 0)
      .setScrollFactor(0)   // ฟ้าไม่เลื่อนตาม camera
      .setScale(H / 768)    // scale ให้พอดีความสูง

    // --- PLATFORMS (staticGroup) ---
    // ใช้ staticGroup แทน tilemap เพื่อ setup ง่ายกว่า
    this.platforms = this.physics.add.staticGroup()

    // layout ด่าน: [x, y, กว้าง_tiles, texture_tint]
    const layout = [
      // พื้นล่างสุดยาวตลอด
      [0,   165, 32, 0x4a8c3f],   // หญ้าเขียว
      // platforms ลอย
      [80,  135, 4,  0x8B6914],   // ไม้น้ำตาล
      [160, 110, 4,  0x8B6914],
      [240, 130, 5,  0x8B6914],
      [340, 100, 4,  0x8B6914],
      [440, 125, 4,  0x8B6914],
      [520, 95,  6,  0x8B6914],
    ]

    for (const [px, py, tiles, tint] of layout) {
      const w = tiles * TILE
      const rect = this.add.rectangle(px + w / 2, py, w, TILE, tint)
      this.physics.add.existing(rect, true)  // true = static body
      this.platforms.add(rect)

      // เส้นขอบให้ดูมีมิติ
      this.add.rectangle(px + w / 2, py - TILE / 2 + 2, w, 4, 0x5dbf4e)
    }

    // --- COINS ---
    this.coinGroup = this.physics.add.staticGroup()
    const coinSpots = [
      [100, 120], [120, 120], [180, 95], [200, 95],
      [260, 115], [360, 85],  [460, 110], [540, 80], [560, 80]
    ]
    const coinScale = 16 / 1024   // coin.png เป็น 1024x768, ต้องการขนาด 16px

    for (const [cx, cy] of coinSpots) {
      const c = this.coinGroup.create(cx, cy, 'coin')
        .setScale(coinScale)
        .refreshBody()

      this.tweens.add({
        targets: c, y: cy - 3,
        duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
      })
    }

    // --- PLAYER ---
    // spawn y=151: คำนวณจาก test/player-config.test.js ให้เท้าแตะ ground_top=155 พอดี
    this.player = new Player(this, 24, 151)

    // collision
    this.physics.add.collider(this.player.sprite, this.platforms)
    this.physics.add.overlap(this.player.sprite, this.coinGroup, (_, coin) => {
      coin.destroy()
      this.coins++
      this.updateHUD()
    })

    // --- CAMERA ---
    this.physics.world.setBounds(0, 0, W, H)
    this.cameras.main.setBounds(0, 0, W, H)
    this.cameras.main.startFollow(this.player.sprite, true, 0.1, 0.1)

    // --- HUD ---
    this.scoreText = this.add.text(4, 4, 'SCORE: 0', {
      fontSize: '6px', fontFamily: 'monospace', color: '#ffffff',
      stroke: '#000000', strokeThickness: 2
    }).setScrollFactor(0).setDepth(10)

    this.coinText = this.add.text(4, 14, '● 0', {
      fontSize: '6px', fontFamily: 'monospace', color: '#fdcb6e',
      stroke: '#000000', strokeThickness: 2
    }).setScrollFactor(0).setDepth(10)

    // score เพิ่มตามเวลา
    this.time.addEvent({
      delay: 1000,
      callback: () => { this.score += 10; this.updateHUD() },
      loop: true
    })
  }

  update() {
    this.player.update()

    // ถ้าตกออกนอกด่าน → restart
    if (this.player.sprite.y > this.physics.world.bounds.height + 40) {
      this.cameras.main.fade(300, 0, 0, 0)
      this.time.delayedCall(300, () => this.scene.restart())
    }
  }

  updateHUD() {
    this.scoreText.setText(`SCORE: ${this.score}`)
    this.coinText.setText(`● ${this.coins}`)
  }
}
