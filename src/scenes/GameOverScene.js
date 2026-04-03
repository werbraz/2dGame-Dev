import Phaser from 'phaser'

export class GameOverScene extends Phaser.Scene {
  constructor() { super({ key: 'GameOverScene' }) }

  init(data) {
    this.finalScore = data?.score ?? 0
    this.win = data?.win ?? false
  }

  create() {
    const { width: W, height: H } = this.scale
    const cx = W / 2, cy = H / 2

    this.add.rectangle(cx, cy, W, H, this.win ? 0x0a2a0a : 0x1a0a0a)

    // ชื่อ
    this.add.text(cx, cy - 45, this.win ? 'YOU WIN!' : 'GAME OVER', {
      fontSize: this.win ? '20px' : '18px',
      fontFamily: 'monospace',
      color: this.win ? '#fdcb6e' : '#e17055',
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5)

    this.add.text(cx, cy - 18, `SCORE: ${this.finalScore}`, {
      fontSize: '9px', fontFamily: 'monospace', color: '#ffffff'
    }).setOrigin(0.5)

    // กะพริบ retry
    const retry = this.add.text(cx, cy + 10, '[ SPACE ] to retry', {
      fontSize: '7px', fontFamily: 'monospace', color: '#a29bfe'
    }).setOrigin(0.5)

    this.tweens.add({ targets: retry, alpha: 0, duration: 500, yoyo: true, repeat: -1 })

    this.add.text(cx, cy + 28, '[ M ] menu', {
      fontSize: '6px', fontFamily: 'monospace', color: '#555577'
    }).setOrigin(0.5)

    const keys = this.input.keyboard.addKeys('SPACE,M')
    keys.SPACE.once('down', () => this.scene.start('GameScene'))
    keys.M.once('down',     () => this.scene.start('MenuScene'))
    this.input.once('pointerdown', () => this.scene.start('GameScene'))
  }
}
