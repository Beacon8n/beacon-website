/* Beacon dot field: the faint dot grid from the case-study pages, used site-wide.
   Dots lean away from the mouse and brighten around it; now and then a gold pulse
   runs across a row. It sits behind everything (z-index -1), so solid cards and
   sections cover it and it only shows in open background. Still for reduced motion. */
(() => {
  if (document.getElementById('dotField')) return;
  const cv = document.createElement('canvas');
  cv.id = 'dotField'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:-1;pointer-events:none';
  document.body.prepend(cv);
  const c = cv.getContext('2d');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = Math.min(devicePixelRatio || 1, 2);
  const GAP = 22, R = 150, BASE = 0.075, pulses = [];
  let W, H, mx = -999, my = -999, tx = -999, ty = -999, inside = false, running = false;
  const lerp = (a, b, t) => a + (b - a) * t;

  function size() {
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; c.setTransform(DPR, 0, 0, DPR, 0, 0);
    draw(); wake();
  }
  function draw() {
    c.clearRect(0, 0, W, H);
    mx = lerp(mx, tx, 0.12); my = lerp(my, ty, 0.12);
    const cols = Math.ceil(W / GAP) + 1, rows = Math.ceil(H / GAP) + 1, hot = new Map();
    for (const p of pulses) { p.x += p.v; const hx = Math.round(p.x / GAP); for (let k = 0; k < 10; k++) hot.set(p.row * 1000 + hx - k, 1 - k / 10); }
    for (let i = pulses.length - 1; i >= 0; i--) if (pulses[i].x > W + 220) pulses.splice(i, 1);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      let x = i * GAP + 6, y = j * GAP + 6, r = 0.8, a = BASE;
      if (inside) {
        const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy);
        if (d < R) { const f = 1 - d / R, e = f * f; r += e * 1.5; a += e * 0.22; x += dx / (d || 1) * e * 6; y += dy / (d || 1) * e * 6; }
      }
      const hv = hot.get(j * 1000 + i);
      if (hv) { c.fillStyle = `rgba(229,168,35,${0.25 + hv * 0.5})`; r = Math.max(r, 0.9 + hv * 1.4); }
      else c.fillStyle = `rgba(0,27,84,${a})`;
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
  }
  // Only animate while something is moving; idle pages cost nothing
  const busy = () => pulses.length || (inside && (Math.abs(mx - tx) > 0.3 || Math.abs(my - ty) > 0.3));
  function loop() { draw(); if (busy() && !document.hidden) requestAnimationFrame(loop); else running = false; }
  function wake() { if (RM || running) return; running = true; requestAnimationFrame(loop); }

  addEventListener('resize', size);
  if (!RM) {
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      tx = e.clientX; ty = e.clientY; if (!inside) { mx = tx; my = ty; } inside = true; wake();
    }, { passive: true });
    addEventListener('pointerout', e => { if (!e.relatedTarget) { inside = false; wake(); } });
    setInterval(() => {
      if (document.hidden || Math.random() > 0.35) return;
      pulses.push({ row: Math.floor(Math.random() * (H / GAP)), x: -40, v: 3.5 + Math.random() * 2.5 }); wake();
    }, 4000);
  }
  size();
})();
