import Phaser from 'phaser'

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' })
  }

  preload() {
    const { width, height } = this.scale
    const cx = width / 2
    const cy = height / 2

    this.add.rectangle(cx, cy - 10, width * 0.7, 8, 0x333355)
    const bar = this.add.rectangle(cx - width * 0.35, cy - 10, 0, 8, 0x6c5ce7)
    bar.setOrigin(0, 0.5)

    const label = this.add.text(cx, cy + 10, 'Loading...', {
      fontSize: '8px', fontFamily: 'monospace', color: '#aaaacc'
    }).setOrigin(0.5)

    this.load.on('progress', (v) => {
      bar.width = width * 0.7 * v
      label.setText(`Loading... ${Math.floor(v * 100)}%`)
    })

    // player-sheet.png = 1024x768, 4 frames เรียงแนวนอน → frame = 256x768
    this.load.spritesheet('player', 'assets/player-sheet.png', {
      frameWidth: 256,
      frameHeight: 768
    })

    // tileset และ background เป็น image ธรรมดา (ไม่ใช่ spritesheet)
    this.load.image('tileset', 'assets/tileset.png')
    this.load.image('bg-sky',  'assets/bg-sky.png')
    this.load.image('coin',    'assets/coin.png')
  }

  create() {
    this.scene.start('MenuScene')
  }
}
