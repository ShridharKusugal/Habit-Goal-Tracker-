// Futuristic Cyber Laser Particle Explosion Effect
export function triggerConfetti(originX = window.innerWidth / 2, originY = window.innerHeight / 2) {
  const canvas = document.createElement('canvas');
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.scale(dpr, dpr);

  const neonColors = [
    { color: '#00f2fe', shadow: 'rgba(0, 242, 254, 0.8)' }, // Neon Cyan
    { color: '#00ff87', shadow: 'rgba(0, 255, 135, 0.8)' }, // Matrix Emerald
    { color: '#ec4899', shadow: 'rgba(236, 72, 153, 0.8)' }, // Cyber Pink
    { color: '#a855f7', shadow: 'rgba(168, 85, 247, 0.8)' }, // Neon Violet
    { color: '#ffb703', shadow: 'rgba(255, 183, 3, 0.8)' },  // Plasma Gold
  ];

  const particles = [];
  const particleCount = 55;

  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = 5 + Math.random() * 9;
    const colorScheme = neonColors[Math.floor(Math.random() * neonColors.length)];
    particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 2.5,
      size: 3 + Math.random() * 5,
      color: colorScheme.color,
      shadow: colorScheme.shadow,
      alpha: 1,
      decay: 0.018 + Math.random() * 0.02,
      sparkTrail: Math.random() > 0.4,
      rotation: Math.random() * Math.PI * 2,
      vRotation: (Math.random() - 0.5) * 0.25,
    });
  }

  let animationFrame;
  function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.2; // slight gravity
      p.vx *= 0.97; // air resistance
      p.alpha -= p.decay;
      p.rotation += p.vRotation;

      if (p.alpha > 0) {
        alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.shadowColor = p.shadow;
        ctx.shadowBlur = 12;
        ctx.fillStyle = p.color;

        if (p.sparkTrail) {
          // Futuristic diamond laser spark
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 1.6);
          ctx.lineTo(p.size * 0.8, 0);
          ctx.lineTo(0, p.size * 1.6);
          ctx.lineTo(-p.size * 0.8, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          // Cyber square chip
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        }
        ctx.restore();
      }
    });

    if (alive) {
      animationFrame = requestAnimationFrame(update);
    } else {
      cancelAnimationFrame(animationFrame);
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    }
  }

  update();
}
