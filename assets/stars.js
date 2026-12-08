// Twinkling starfield with occasional four-point sparkles and shooting stars.
(function () {
  const canvas = document.getElementById('stars');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, dpr, stars = [], shooters = [], nextShot = 2000;

  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((w * h) / 2600);
    stars = Array.from({ length: count }, () => {
      const sparkle = Math.random() < 0.05;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: sparkle ? 1.1 + Math.random() * 1.1 : 0.25 + Math.random() * 0.9,
        base: 0.25 + Math.random() * 0.6,
        speed: 0.4 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        sparkle,
      };
    });
  }

  function drawSparkle(x, y, size, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, size * 2.2);
    g.addColorStop(0, `rgba(255,255,255,${0.35 * a})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, size * 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.quadraticCurveTo(x, y, x + size, y);
    ctx.quadraticCurveTo(x, y, x, y + size);
    ctx.quadraticCurveTo(x, y, x - size, y);
    ctx.quadraticCurveTo(x, y, x, y - size);
    ctx.fill();
  }

  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    const time = t / 1000;
    for (const s of stars) {
      const tw = reduce ? 1 : 0.55 + 0.45 * Math.sin(time * s.speed + s.phase);
      const a = s.base * tw;
      if (s.sparkle) {
        drawSparkle(s.x, s.y, s.r * (3 + 3 * tw), Math.min(1, a + 0.3));
      } else {
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (!reduce) {
      if (t > nextShot) {
        shooters.push({ x: w * (0.3 + Math.random() * 0.7), y: Math.random() * h * 0.4, life: 0 });
        nextShot = t + 5000 + Math.random() * 7000;
      }
      shooters = shooters.filter((s) => s.life < 1);
      for (const s of shooters) {
        s.life += 0.018;
        const len = 120, dx = -Math.cos(0.45), dy = Math.sin(0.45);
        const hx = s.x + dx * s.life * 420, hy = s.y + dy * s.life * 420;
        const g = ctx.createLinearGradient(hx, hy, hx - dx * len, hy - dy * len);
        const a = Math.sin(s.life * Math.PI);
        g.addColorStop(0, `rgba(255,255,255,${0.9 * a})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - dx * len, hy - dy * len); ctx.stroke();
      }
      requestAnimationFrame(frame);
    }
  }

  build();
  window.addEventListener('resize', () => { build(); if (reduce) frame(0); });
  requestAnimationFrame(frame);
})();
