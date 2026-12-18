// Bouncing H3 cube in the page background. Tweak the numbers below.
(() => {
  const FRAMES = ["assets/f1.png", "assets/f2.png", "assets/f3.png", "assets/f4.png"]; // 3, 3->H, H, H->3
  const SPEED = 70;        // pixels per second
  const SPIN_MS = 700;     // time between angle changes
  const host = document.getElementById("bounce"), btn = document.getElementById("bounceBtn");
  if (!host) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const imgs = [0, 1].map(() => { const i = new Image(); i.alt = ""; i.decoding = "async"; host.appendChild(i); return i });
  FRAMES.forEach(s => { new Image().src = s });
  let size, x, y, vx, vy, k = 0, top = 0, last = 0, tick = 0, paused = reduce;
  const controlSelector = "textarea,select,[contenteditable='true'],input:not([type=hidden]):not([type=button]):not([type=submit]):not([type=reset]):not([type=checkbox]):not([type=radio]):not([type=file])";
  const overlapsControl = rect => Array.from(document.querySelectorAll(controlSelector)).some(el => {
    if (el.disabled || !el.getClientRects().length || getComputedStyle(el).visibility === "hidden") return false;
    const r = el.getBoundingClientRect();
    return rect.left < r.right && rect.right > r.left && rect.top < r.bottom && rect.bottom > r.top;
  });
  const updateTransparency = () => {
    host.style.opacity = overlapsControl({ left: x, right: x + size, top: y, bottom: y + size }) ? ".1" : ".5";
    const r = btn.getBoundingClientRect(), covered = overlapsControl({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    btn.style.opacity = covered ? ".18" : "1"; btn.style.pointerEvents = covered ? "none" : "";
  };
  const fit = () => { size = Math.max(90, Math.min(190, innerWidth * 0.22)); host.style.width = host.style.height = size + "px"; x = Math.min(x ?? 0, innerWidth - size); y = Math.min(y ?? 0, innerHeight - size) };
  fit(); x = Math.random() * (innerWidth - size); y = Math.random() * (innerHeight - size);
  const ang = Math.random() * Math.PI / 3 + Math.PI / 6; vx = SPEED * Math.cos(ang) * (Math.random() < .5 ? -1 : 1); vy = SPEED * Math.sin(ang) * (Math.random() < .5 ? -1 : 1);
  imgs[0].src = FRAMES[0]; imgs[0].style.opacity = 1;
  const next = () => { k = (k + 1) % FRAMES.length; const n = 1 - top; imgs[n].src = FRAMES[k]; imgs[n].style.opacity = 1; imgs[top].style.opacity = 0; top = n; tick = 0 };
  const draw = () => { host.style.transform = `translate(${x}px,${y}px)`; updateTransparency() };
  function loop(t) {
    const dt = Math.min(.05, ((t - (last || t)) / 1000)); last = t;
    if (!paused) {
      x += vx * dt; y += vy * dt; let hit = false;
      if (x < 0) { x = 0; vx = Math.abs(vx); hit = true } else if (x > innerWidth - size) { x = innerWidth - size; vx = -Math.abs(vx); hit = true }
      if (y < 0) { y = 0; vy = Math.abs(vy); hit = true } else if (y > innerHeight - size) { y = innerHeight - size; vy = -Math.abs(vy); hit = true }
      tick += dt * 1000; if (hit || tick > SPIN_MS) next();
      draw();
    }
    requestAnimationFrame(loop);
  }
  const label = () => { btn.textContent = paused ? "Play background animation" : "Pause background animation"; btn.setAttribute("aria-pressed", String(paused)) };
  btn.onclick = () => { paused = !paused; label() }; label();
  addEventListener("resize", () => { fit(); draw() }); addEventListener("scroll", draw, { passive: true }); draw(); requestAnimationFrame(loop);
})();
