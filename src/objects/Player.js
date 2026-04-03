import Phaser from 'phaser'

export class Player {
  constructor(scene, x, y) {
    this.scene = scene

    // player-sheet.png = 4 frames (256x768 each)
    // setDisplaySize บังคับให้แสดงขนาด 18x26 pixel บนหน้าจอ
    this.sprite = scene.physics.add.sprite(x, y, 'player', 0)
      .setDisplaySize(18, 26)
      .setCollideWorldBounds(true)

    // hitbox — frame-pixel space (256x768)
    // วัด pixel จริง: visual x=[33,212] y=[193,530]
    // w=179, h=530: ครอบตัวละครจากหัวถึงเท้าพอดี
    // offX=33: เริ่มจากขอบซ้ายของ visual character
    // offY=0: เริ่มจาก sprite top (มี empty space ด้านบนเล็กน้อย ไม่กระทบ)
    this.sprite.body.setSize(179, 530).setOffset(33, 0)

    this.speed     = 90
    this.jumpPower = -300  // 300²/(2×600) = 75px > 65px needed for floor2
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
