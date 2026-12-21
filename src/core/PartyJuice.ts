import Phaser from 'phaser';

const CONFETTI_COLORS = [0x2ec4b6, 0xffc857, 0xff5a5f, 0x4fc3f7, 0x9ccc65, 0xce93d8];

/**
 * Efectos visuales estilo party game ("juice"): textos flotantes, confeti y sacudida de cámara.
 */
export function spawnFloatingText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  color = '#ffc857',
): void {
  const txt = scene.add
    .text(x, y - 10, text, {
      fontFamily: '"Fredoka", "Trebuchet MS", sans-serif',
      fontSize: '18px',
      color,
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3,
    })
    .setOrigin(0.5)
    .setDepth(35);

  scene.tweens.add({
    targets: txt,
    y: y - 54,
    alpha: 0,
    duration: 950,
    ease: 'Cubic.easeOut',
    onComplete: () => txt.destroy(),
  });
}

export function spawnConfetti(scene: Phaser.Scene, x: number, y: number, count = 16): void {
  for (let i = 0; i < count; i++) {
    const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length]!;
    const rect = scene.add.rectangle(x, y, 7, 7, color).setDepth(34);
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const dist = 36 + Math.random() * 54;
    scene.tweens.add({
      targets: rect,
      x: x + Math.cos(angle) * dist,
      y: y + Math.sin(angle) * dist + 18,
      angle: (Math.random() - 0.5) * 360,
      alpha: 0,
      duration: 650 + Math.random() * 250,
      ease: 'Quad.easeOut',
      onComplete: () => rect.destroy(),
    });
  }
}

export function shakeCamera(scene: Phaser.Scene, intensity = 0.004, durationMs = 140): void {
  scene.cameras.main.shake(durationMs, intensity);
}
