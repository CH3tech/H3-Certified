// Your H3_Logo.stl bouncing in the background (three.js). Falls back to the photo version (bounce.js) if WebGL fails.
const host = document.getElementById("bounce3d"), btn = document.getElementById("bounceBtn");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SPEED = 70; // pixels per second

async function main() {
  const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js");
  const cv = document.createElement("canvas"); host.appendChild(cv);
  const sh = document.createElement("div"); sh.id = "cubeShadow"; sh.setAttribute("aria-hidden", "true"); // soft floor shadow that follows the cube
  sh.style.cssText = "position:fixed;left:0;top:0;z-index:-1;pointer-events:none;border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,.5) 0%,rgba(0,0,0,.25) 45%,rgba(0,0,0,0) 72%);will-change:transform,opacity"; host.parentNode.insertBefore(sh, host);
  const R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
  const O = new THREE.MeshStandardMaterial({ color: 0xc98a1c, roughness: .55, metalness: .05, flatShading: true, side: THREE.DoubleSide });
  const K = new THREE.MeshStandardMaterial({ color: 0x1b1b1f, roughness: .5, flatShading: true, side: THREE.DoubleSide });
  const g = new THREE.Group();
  const M = await (await fetch("assets/h3-cube.json")).json(); // your STL, centred, unit size, Y-up
  for (const [k, mat] of [["orange", O], ["dark", K]]) {
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(M[k]), 3)); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, mat));
  }

  const scene = new THREE.Scene(); scene.add(g); scene.add(new THREE.AmbientLight(0xffffff, 1.1));
  const L = new THREE.DirectionalLight(0xffffff, 2.2); L.position.set(-200, 300, 400); scene.add(L);
  // Mini replica of the cube: it is the pause/play button and mirrors the big cube's orientation.
  btn.textContent = ""; btn.classList.add("mini"); const pr = Math.min(devicePixelRatio || 1, 2), mc = document.createElement("canvas"); btn.appendChild(mc);
  const R2 = new THREE.WebGLRenderer({ canvas: mc, alpha: true, antialias: true }); R2.setPixelRatio(pr); R2.setSize(72, 72, false);
  const scene2 = new THREE.Scene(), g2 = new THREE.Group(), cam2 = new THREE.OrthographicCamera(-36, 36, 36, -36, -100, 100);
  g.children.forEach(m => g2.add(new THREE.Mesh(m.geometry, m.material))); g2.scale.setScalar(44); scene2.add(g2); scene2.add(new THREE.AmbientLight(0xffffff, 1.1));
  const L2 = new THREE.DirectionalLight(0xffffff, 2.2); L2.position.set(-200, 300, 400); scene2.add(L2);
  let w, h, size, half, cam, px, py, vx, vy, wy = .7, t = 0, last = 0, paused = reduce;
  const controlSelector = "textarea,select,[contenteditable='true'],input:not([type=hidden]):not([type=button]):not([type=submit]):not([type=reset]):not([type=checkbox]):not([type=radio]):not([type=file])";
  const overlapsControl = rect => Array.from(document.querySelectorAll(controlSelector)).some(el => {
    if (el.disabled || !el.getClientRects().length || getComputedStyle(el).visibility === "hidden") return false;
    const r = el.getBoundingClientRect();
    return rect.left < r.right && rect.right > r.left && rect.top < r.bottom && rect.bottom > r.top;
  });
  const updateTransparency = () => {
    const cubeRect = { left: px - half, right: px + half, top: py - half, bottom: py + half };
    host.style.opacity = overlapsControl(cubeRect) ? ".12" : ".6";
    const buttonRect = btn.getBoundingClientRect(), buttonBounds = { left: buttonRect.left, right: buttonRect.right, top: buttonRect.top, bottom: buttonRect.bottom };
    const covered = overlapsControl(buttonBounds);
    btn.style.opacity = covered ? ".18" : "1"; btn.style.pointerEvents = covered ? "none" : "";
  };
  const draw = () => {
    g.position.set(px - w / 2, h / 2 - py, 0); R.render(scene, cam); g2.rotation.copy(g.rotation); R2.render(scene2, cam2);
    const depth = Math.max(0, Math.min(1, (py - half) / Math.max(1, h - 2 * half)));
    const shadowScale = .45 + .9 * depth;
    sh.style.transform = "translate(" + (px - size * .6) + "px," + (h - 30 - size * .13) + "px) scale(" + shadowScale + ")";
    sh.style.opacity = .18 + .62 * depth;
    updateTransparency();
  };
  const fit = () => {
    w = innerWidth; h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h, false);
    cv.style.width = w + "px"; cv.style.height = h + "px";
    cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, -1000, 1000);
    size = Math.max(110, Math.min(210, w * .24)); g.scale.setScalar(size); half = size * .62; sh.style.width = size * 1.2 + "px"; sh.style.height = size * .26 + "px";
    px = Math.min(Math.max(px ?? half, half), w - half); py = Math.min(Math.max(py ?? half, half), h - half);
  };
  fit(); px = half + Math.random() * (w - 2 * half); py = half + Math.random() * (h - 2 * half);
  const a = Math.random() * Math.PI / 3 + Math.PI / 6; vx = SPEED * Math.cos(a) * (Math.random() < .5 ? -1 : 1); vy = SPEED * Math.sin(a) * (Math.random() < .5 ? -1 : 1);
  g.rotation.set(.5, -.6, 0); draw();
  function loop(ts) {
    const dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
    if (!paused) {
      t += dt; px += vx * dt; py += vy * dt; let hit = false;
      if (px < half) { px = half; vx = Math.abs(vx); hit = true } else if (px > w - half) { px = w - half; vx = -Math.abs(vx); hit = true }
      if (py < half) { py = half; vy = Math.abs(vy); hit = true } else if (py > h - half) { py = h - half; vy = -Math.abs(vy); hit = true }
      if (hit) wy = (Math.random() < .5 ? -1 : 1) * (.5 + Math.random() * .6);
      g.rotation.y += wy * dt; g.rotation.x = .5 + Math.sin(t * .7) * .18; draw();
    }
    requestAnimationFrame(loop);
  }
  const label = () => { const t = paused ? "Play background animation" : "Pause background animation"; btn.setAttribute("aria-label", t); btn.title = t; btn.setAttribute("aria-pressed", String(paused)) };
  btn.onclick = () => { paused = !paused; label() }; label();
  addEventListener("resize", () => { fit(); draw() });
  addEventListener("scroll", draw, { passive: true });
  document.getElementById("bounce")?.remove(); requestAnimationFrame(loop);
}
const lite = (navigator.deviceMemory && navigator.deviceMemory < 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || matchMedia("(prefers-reduced-data: reduce)").matches;
(lite ? Promise.reject(new Error("lite")) : main()).catch(() => { btn.classList.remove("mini"); document.getElementById("cubeShadow")?.remove(); btn.textContent = ""; host.remove(); const s = document.createElement("script"); s.src = "bounce.js"; document.body.appendChild(s) });
