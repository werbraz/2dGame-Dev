import Phaser from 'phaser'

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' })
  }

  create() {
    const { width, height } = this.scale
    const cx = width / 2
    const cy = height / 2

    // พื้นหลัง gradient effect ด้วย rectangle
    this.add.rectangle(cx, cy, width, height, 0x1a1a2e)

    // ชื่อเกม
    this.add.text(cx, cy - 50, 'PIXEL', {
      fontSize: '24px',
      fontFamily: 'monospace',
      color: '#ffffff',
      stroke: '#6c5ce7',
      strokeThickness: 3
    }).setOrigin(0.5)

    this.add.text(cx, cy - 28, 'ADVENTURE', {
      fontSize: '12px',
      fontFamily: 'monospace',
      color: '#a29bfe'
    }).setOrigin(0.5)

    // ปุ่ม Start — กะพริบเพื่อดึงดูดสายตา
    const startText = this.add.text(cx, cy + 20, '[ PRESS SPACE ]', {
      fontSize: '8px',
      fontFamily: 'monospace',
      color: '#fdcb6e'
    }).setOrigin(0.5)

    // ทำให้ข้อความกะพริบ
    this.tweens.add({
      targets: startText,
      alpha: 0,
      duration: 600,
      ease: 'Power2',
      yoyo: true,     // กลับไปกลับมา
      repeat: -1      // วนซ้ำตลอด
    })

    // version / credit
    this.add.text(cx, height - 8, 'v0.1.0', {
      fontSize: '6px',
      fontFamily: 'monospace',
      color: '#555577'
    }).setOrigin(0.5)

    // กด Space หรือ Enter เพื่อเริ่มเกม
    const keys = this.input.keyboard.addKeys('SPACE,ENTER')
    const startGame = () => this.scene.start('GameScene')
    keys.SPACE.once('down', startGame)
    keys.ENTER.once('down', startGame)

    // คลิกก็ได้เหมือนกัน
    this.input.once('pointerdown', startGame)
  }
}
