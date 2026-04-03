import Phaser from 'phaser'
import { Player } from '../objects/Player.js'
import { Enemy } from '../objects/Enemy.js'

const TILE = 20

// ─── FLOOR Y-POSITIONS ───────────────────────────────────────────
// ground_top  = 260-10 = 250   | player spawn y = 245
// floor2_top  = 195-10 = 185   | gap to ground  = 250-205 = 45px (เดินลอดได้ ✓)
// floor3_top  = 140-10 = 130   | jump floor2→3  = 172-130 = 42px < 56px max ✓
// slime_y     = platform_top - 2.5  (visual base = platform surface)
// ─────────────────────────────────────────────────────────────────

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' })
  }

  init() {
    this.score = 0
    this.coins = 0
    this.lives = 3
  }

  create() {
    const W = 800
    const H = 280

    // --- PARALLAX BACKGROUND ---
    const bgScale = H / 768
    this.add.tileSprite(0, 0, W / bgScale, H / bgScale, 'bg-sky')
      .setOrigin(0, 0).setScale(bgScale).setScrollFactor(0).setDepth(0)
    this.add.tileSprite(0, 0, W / bgScale, H / bgScale, 'bg-mountains')
      .setOrigin(0, 0).setScale(bgScale).setScrollFactor(0.15).setDepth(1)
    this.add.tileSprite(0, 0, W / bgScale, H / bgScale, 'bg-trees')
      .setOrigin(0, 0).setScale(bgScale).setScrollFactor(0.4).setDepth(2)

    // --- PLATFORMS ---
    this.platforms = this.physics.add.staticGroup()

    const layout = [
      // ── GROUND FLOOR (y=260, top=250) ──────────────────────────
      [0,   260, 40, 'ground'],   // ยาวตลอด 800px

      // ── FLOOR 2 (y=195, top=185, bottom=205) ───────────────────
      // gap ใต้ floor2 = ground_top(250) - floor2_bottom(205) = 45px
      // character 26px → เดินลอดได้สบาย
      [60,  195, 5,  'platform'], // x 60-160
      [200, 195, 6,  'platform'], // x 200-320
      [380, 195, 5,  'platform'], // x 380-480
      [540, 195, 6,  'platform'], // x 540-660
      [700, 195, 4,  'platform'], // x 700-780

      // ── FLOOR 3 (y=140, top=130) ────────────────────────────────
      [120, 140, 4,  'platform'], // x 120-200
      [280, 140, 3,  'platform'], // x 280-340
      [440, 140, 4,  'platform'], // x 440-520
      [600, 140, 3,  'platform'], // x 600-660
      [700, 120, 3,  'platform'], // x 700-760 (ชั้นสูงสุด bonus)
    ]

    const tileH         = TILE
    const scaleGround   = tileH / 128
    const scalePlatform = tileH / 32

    for (const [px, py, tiles, type] of layout) {
      const w  = tiles * TILE
      const isGround = type === 'ground'
      const texture  = isGround ? 'tile-ground' : 'tile-platform'
      const sc       = isGround ? scaleGround : scalePlatform
      const ts = this.add.tileSprite(px + w / 2, py, w, tileH, texture)
        .setTileScale(sc, sc).setDepth(3)
      this.physics.add.existing(ts, true)
      this.platforms.add(ts)
    }

    // --- COINS ---
    this.coinGroup = this.physics.add.staticGroup()
    const coinScale = 16 / 1024
    const coinSpots = [
      // ใต้ floor2 — เดินลอดเก็บได้บน ground
      [170, 237], [340, 237], [500, 237],
      // บน floor2
      [80,  172], [130, 172], [240, 172], [295, 172],
      [400, 172], [560, 172], [620, 172], [720, 172],
      // บน floor3 — high reward
      [140, 117], [175, 117],
      [295, 117],
      [460, 117], [500, 117],
      [615, 117],
      // bonus platform (สูงสุด)
      [720, 107], [740, 107],
    ]
    this.totalCoins = coinSpots.length
    for (const [cx, cy] of coinSpots) {
      const c = this.coinGroup.create(cx, cy, 'coin')
        .setScale(coinScale).setDepth(5).refreshBody()
      this.tweens.add({ targets: c, y: cy - 3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    }

    // --- ENEMIES ---
    // slime_y = platform_top - 2.5  (floor2 top=185 → y=182.5≈183)
    //                                (floor3 top=130 → y=127.5≈128)
    this.enemies = [
      new Enemy(this, 110, 183, { patrolLeft: 62,  patrolRight: 158 }),  // floor2 seg1
      new Enemy(this, 255, 183, { patrolLeft: 202, patrolRight: 318 }),  // floor2 seg2
      new Enemy(this, 425, 183, { patrolLeft: 382, patrolRight: 478 }),  // floor2 seg3
      new Enemy(this, 595, 183, { patrolLeft: 542, patrolRight: 658 }),  // floor2 seg4
      new Enemy(this, 155, 128, { patrolLeft: 122, patrolRight: 198 }),  // floor3 seg1
      new Enemy(this, 478, 128, { patrolLeft: 442, patrolRight: 518 }),  // floor3 seg3
    ]

    // --- PLAYER ---
    // spawn y=245: body_bottom = 245-13+17.97=249.97≈250 = ground_top ✓
    this.player = new Player(this, 30, 245)
    this.player.sprite.setDepth(6)

    // colliders
    this.physics.add.collider(this.player.sprite, this.platforms)
    this.enemies.forEach(e => this.physics.add.collider(e.sprite, this.platforms))

    this.enemies.forEach(e => {
      this.physics.add.overlap(this.player.sprite, e.sprite, () => {
        if (e.isDead) return
        const falling   = this.player.sprite.body.velocity.y > 0
        const stompZone = this.player.sprite.body.bottom < e.sprite.body.top + 6
        if (falling && stompZone) {
          e.stomp()
          this.score += 50
          this.player.sprite.setVelocityY(-180)
          this.updateHUD()
        } else {
          this.loseLife()
        }
      })
    })

    this.physics.add.overlap(this.player.sprite, this.coinGroup, (_, coin) => {
      coin.destroy()
      this.coins++
      this.updateHUD()
      if (this.coins >= this.totalCoins) {
        this.time.delayedCall(300, () =>
          this.scene.start('GameOverScene', { score: this.score, win: true })
        )
      }
    })

    // --- CAMERA ---
    this.physics.world.setBounds(0, 0, W, H)
    this.cameras.main.setBounds(0, 0, W, H)
    this.cameras.main.startFollow(this.player.sprite, true, 0.1, 0.1)

    // --- HUD ---
    this.scoreText = this.add.text(4, 4, 'SCORE: 0', {
      fontSize: '6px', fontFamily: 'monospace', color: '#ffffff', stroke: '#000', strokeThickness: 2
    }).setScrollFactor(0).setDepth(10)

    this.coinText = this.add.text(4, 13, '● 0', {
      fontSize: '6px', fontFamily: 'monospace', color: '#fdcb6e', stroke: '#000', strokeThickness: 2
    }).setScrollFactor(0).setDepth(10)

    this.heartIcons = []
    const heartScale = 10 / 1024
    for (let i = 0; i < 3; i++) {
      const h = this.add.image(314 - i * 13, 6, 'heart')
        .setScale(heartScale).setScrollFactor(0).setDepth(10).setOrigin(1, 0)
      this.heartIcons.push(h)
    }

    this.time.addEvent({
      delay: 1000,
      callback: () => { this.score += 10; this.updateHUD() },
      loop: true
    })
  }

  update() {
    this.player.update()
    this.enemies.forEach(e => e.update())
    if (this.player.sprite.y > this.physics.world.bounds.height + 40) {
      this.loseLife()
    }
  }

  loseLife() {
    this.lives--
    this.updateHUD()
    if (this.lives <= 0) {
      this.cameras.main.fade(400, 0, 0, 0)
      this.time.delayedCall(400, () => this.scene.start('GameOverScene', { score: this.score }))
    } else {
      this.cameras.main.flash(200, 255, 0, 0)
      this.player.sprite.setPosition(30, 245)
      this.player.sprite.setVelocity(0, 0)
    }
  }

  updateHUD() {
    this.scoreText.setText(`SCORE: ${this.score}`)
    this.coinText.setText(`● ${this.coins}`)
    this.heartIcons.forEach((h, i) => h.setVisible(i < this.lives))
  }
}
