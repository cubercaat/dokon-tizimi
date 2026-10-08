/* Haqiqiy 3D sahna (Three.js). Internet bo'lmasa yoki WebGL ishlamasa — jimgina o'tkazib yuboriladi. */
(function () {
  const THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  let loading;
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (loading) return loading;
    loading = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = THREE_URL; s.async = true;
      s.onload = () => (window.THREE ? res(window.THREE) : rej(new Error('three')));
      s.onerror = () => rej(new Error('three yuklanmadi'));
      document.head.appendChild(s);
    });
    return loading;
  }

  window.initScene = async function initScene(canvas, opts = {}) {
    let THREE;
    try { THREE = await loadThree(); } catch { return null; }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return null; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 11);

    scene.add(new THREE.AmbientLight(0xffffff, 0.28));
    const key = new THREE.DirectionalLight(0xffffff, 0.75); key.position.set(4, 6, 8); scene.add(key);
    const p1 = new THREE.PointLight(0x34d399, 1.1, 30); p1.position.set(-6, 3, 4); scene.add(p1);
    const p2 = new THREE.PointLight(0x38bdf8, 0.6, 30); p2.position.set(6, -3, 3); scene.add(p2);

    const mat = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.2, ...extra });
    const world = new THREE.Group(); scene.add(world);
    const floaters = [];
    const add = (obj, x, y, z, s = 1, speed = 1) => {
      obj.position.set(x, y, z); obj.scale.setScalar(s);
      obj.userData = { baseY: y, phase: Math.random() * 6.28, speed, spin: (Math.random() - 0.5) * 0.4 };
      world.add(obj); floaters.push(obj); return obj;
    };

    function bag(color) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.8, 0.8, 1, 1, 1), mat(color));
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 0.86), mat(0xffffff, { roughness: 0.5 }));
      top.position.y = 0.9;
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.05, 10, 32, Math.PI), mat(0xffffff, { roughness: 0.4 }));
      handle.position.y = 0.96;
      g.add(body, top, handle);
      return g;
    }
    function ring(color, r = 1) { return new THREE.Mesh(new THREE.TorusGeometry(r, 0.12, 24, 64), mat(color, { metalness: 0.5, roughness: 0.2 })); }
    function orb(color, r = 0.6) { return new THREE.Mesh(new THREE.SphereGeometry(r, 48, 48), mat(color, { roughness: 0.15, clearcoat: 1 })); }
    function gem(color, r = 0.7) { return new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat(color, { flatShading: true, roughness: 0.25 })); }
    function cube(color, s = 0.8) { return new THREE.Mesh(new THREE.BoxGeometry(s, s, s), mat(color)); }
    function wire(r = 2) {
      return new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshBasicMaterial({ color: 0x34d399, wireframe: true, transparent: true, opacity: 0.5 }));
    }

    if (opts.preset === 'login') {
      add(wire(2.4), 0.4, 1.4, -1, 1, 0.3);
      add(gem(0x34d399, 0.9), -1.8, 3.2, 0, 1, 0.8);
      add(cube(0x0ea5e9, 0.9), 0.3, -0.9, 1, 1, 0.9);
      add(orb(0xffffff, 0.45), 2.4, 3.0, 1, 1, 1.2);
      add(ring(0x34d399, 1.1), -1.4, 0.6, -1, 1, 0.6);
      add(bag(0x059669), 2.0, -2.2, 0, 0.9, 0.7);
    } else {
      add(bag(0x059669), 3.6, 0.1, 0, 1.25, 0.7);
      add(bag(0xe5e7eb), 1.5, -1.6, 1.6, 0.85, 0.9);
      add(bag(0x0369a1), 5.6, -1.5, -0.5, 0.8, 1.0);
      add(orb(0xfbbf24, 0.55), 5.7, 1.9, 0.5, 1, 1.2);
      add(orb(0xffffff, 0.32), 2.2, 2.1, 1.2, 1, 1.4);
      add(ring(0x34d399, 1.3), 4.4, 2.7, -1.5, 1, 0.5);
      add(gem(0xf472b6, 0.55), 1.9, 0.5, 2, 1, 1.1);
      add(cube(0xffffff, 0.55), 6.6, -0.2, 1, 1, 1.0);
    }

    const target = { x: 0, y: 0 }; let curX = 0, curY = 0;
    const host = opts.pointerHost || canvas.parentElement || window;
    host.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }, { passive: true });
    host.addEventListener('pointerleave', () => { target.x = 0; target.y = 0; });

    function resize() {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      world.position.x = opts.preset === 'login' ? 0 : (w < 640 ? -1.4 : 0);
      camera.position.z = opts.preset === 'login' ? (w / h < 1 ? 17 : 12) : (w < 640 ? 15 : 11);
    }
    new ResizeObserver(resize).observe(canvas); resize();

    let visible = true, last = performance.now(), t0 = last;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }).observe(canvas);
    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const t = (now - t0) / 1000;
      curX += (target.x - curX) * 0.06; curY += (target.y - curY) * 0.06;
      world.rotation.y = curX * 0.35; world.rotation.x = curY * 0.18;
      for (const o of floaters) {
        const u = o.userData;
        o.position.y = u.baseY + Math.sin(t * u.speed + u.phase) * 0.28;
        o.rotation.y += dt * (0.35 + u.spin);
        o.rotation.x += dt * u.spin * 0.6;
      }
      p1.position.x = -6 + Math.sin(t * 0.6) * 2; p2.position.y = -3 + Math.cos(t * 0.5) * 2;
      renderer.render(scene, camera);
    }
    canvas.classList.add('ready');
    if (reduce) { renderer.render(scene, camera); return renderer; }
    requestAnimationFrame(frame);
    return renderer;
  };
})();
