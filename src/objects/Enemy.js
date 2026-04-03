import Phaser from 'phaser'

// FRAME_W = 1024 / 2 frames
const FRAME_W = 512
const FRAME_H = 768
const DISPLAY_W = 16
const DISPLAY_H = 12   // slime แบน

export class Enemy {
  constructor(scene, x, y, { patrolLeft, patrolRight } = {}) {
    this.scene = scene
    this.isDead = false

    this.sprite = scene.physics.add.sprite(x, y, 'slime', 0)
      .setDisplaySize(DISPLAY_W, DISPLAY_H)
      .setCollideWorldBounds(true)
      .setDepth(5)

    // hitbox — frame-pixel space (512x768)
    // วัด pixel จริง: visual x=[78,431] y=[287,544]
    // h=544: ครอบ blob จาก top ของ frame ถึง base จริง (ไม่ลอย)
    this.sprite.body.setSize(353, 544).setOffset(78, 0)

    // ขอบเขตเดินไปมา
    this.patrolLeft  = patrolLeft  ?? x - 40
    this.patrolRight = patrolRight ?? x + 40
    this.speed = 25
    this.sprite.setVelocityX(-this.speed)

    // animation: frame 0 = idle, frame 1 = squish (วนไป)
    if (!scene.anims.exists('slime-walk')) {
      scene.anims.create({
        key: 'slime-walk',
        frames: scene.anims.generateFrameNumbers('slime', { start: 0, end: 1 }),
        frameRate: 4,
        repeat: -1
      })
    }
    this.sprite.play('slime-walk')
  }

  update() {
    if (this.isDead) return
    const { sprite } = this

    // กลับทิศเมื่อถึงขอบ patrol
    if (sprite.x <= this.patrolLeft) {
      sprite.setVelocityX(this.speed)
      sprite.setFlipX(false)
    } else if (sprite.x >= this.patrolRight) {
      sprite.setVelocityX(-this.speed)
      sprite.setFlipX(true)
    }
  }

  // เรียกเมื่อ player กระโดดทับ — slime ตาย
  stomp() {
    if (this.isDead) return
    this.isDead = true
    this.sprite.setVelocity(0, 0)
    this.sprite.body.enable = false
    // squish animation แล้วหาย
    this.scene.tweens.add({
      targets: this.sprite,
      scaleY: 0, alpha: 0,
      duration: 200,
      onComplete: () => this.sprite.destroy()
    })
  }
}
