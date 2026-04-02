import Phaser from 'phaser'

export class Player {
  constructor(scene, x, y) {
    this.scene = scene

    // player-sheet.png = 4 frames (256x768 each)
    // setDisplaySize บังคับให้แสดงขนาด 18x26 pixel บนหน้าจอ
    this.sprite = scene.physics.add.sprite(x, y, 'player', 0)
      .setDisplaySize(18, 26)
      .setCollideWorldBounds(true)

    // hitbox — ค่าเป็น frame-pixel space (256x768)
    // w=120, h=500: ครอบตัวละคร knight ตั้งแต่หัวถึงเท้า (frame y=0..500)
    // offX=68: เลื่อน body ให้กึ่งกลาง frame
    // offY=0: เริ่มจากบนสุดของ frame ไม่ให้ลอย
    // → ผ่าน test/player-config.test.js ทุก case
    this.sprite.body.setSize(120, 500).setOffset(68, 0)

    this.speed     = 90
    this.jumpPower = -260
    this._onGround = false

    this.cursors = scene.input.keyboard.createCursorKeys()
    this.wasd    = scene.input.keyboard.addKeys('W,A,S,D')

    this._createAnimations()
  }

  _createAnimations() {
    const anims = this.scene.anims

    // idle = frame 0 ค้างอยู่
    anims.create({
      key: 'p-idle',
      frames: [{ key: 'player', frame: 0 }],
      frameRate: 4, repeat: -1
    })

    // walk = frame 0-3 วนซ้ำ
    anims.create({
      key: 'p-walk',
      frames: anims.generateFrameNumbers('player', { start: 0, end: 3 }),
      frameRate: 10, repeat: -1
    })
  }

  update() {
    const { cursors, wasd, sprite } = this
    const onGround = sprite.body.blocked.down

    const goLeft  = cursors.left.isDown  || wasd.A.isDown
    const goRight = cursors.right.isDown || wasd.D.isDown

    if (goLeft) {
      sprite.setVelocityX(-this.speed)
      sprite.setFlipX(true)
    } else if (goRight) {
      sprite.setVelocityX(this.speed)
      sprite.setFlipX(false)
    } else {
      sprite.setVelocityX(0)
    }

    const jumpPressed = Phaser.Input.Keyboard.JustDown(cursors.up)    ||
                        Phaser.Input.Keyboard.JustDown(wasd.W)        ||
                        Phaser.Input.Keyboard.JustDown(cursors.space)

    if (jumpPressed && onGround) {
      sprite.setVelocityY(this.jumpPower)
    }

    // animation
    if (goLeft || goRight) {
      sprite.anims.play('p-walk', true)
    } else {
      sprite.anims.play('p-idle', true)
    }
  }
}
