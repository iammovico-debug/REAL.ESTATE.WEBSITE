/**
 * Lightweight Three.js hero: warm gold torus knot, slow rotation, cinematic depth.
 * Loads only when #haven-webgl exists.
 */
export function initHavenWebGL() {
  const mount = document.getElementById("haven-webgl");
  if (!mount) return;

  const script = document.createElement("script");
  script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
  script.onload = () => {
    const THREE = window.THREE;
    const w = mount.clientWidth || window.innerWidth;
    const h = mount.clientHeight || window.innerHeight;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 0.2, 4.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.domElement.style.pointerEvents = "none";
    mount.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xfff3e0, 0.35);
    scene.add(ambient);
    const key = new THREE.DirectionalLight(0xffe6c7, 0.9);
    key.position.set(3, 4, 5);
    scene.add(key);
    const rim = new THREE.PointLight(0xd4af37, 0.6, 20);
    rim.position.set(-3, -1, 2);
    scene.add(rim);

    const geo = new THREE.TorusKnotGeometry(0.85, 0.28, 160, 24);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x1a1410,
      metalness: 0.92,
      roughness: 0.22,
      emissive: new THREE.Color(0x2a2218),
      emissiveIntensity: 0.08,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = 0.35;
    scene.add(mesh);

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      mesh.rotation.y = t * 0.22;
      mesh.rotation.z = t * 0.08;
      renderer.render(scene, camera);
    }
    animate();

    const ro = new ResizeObserver(() => {
      const nw = mount.clientWidth;
      const nh = mount.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(mount);
  };
  document.head.appendChild(script);
}

/** CSS-driven 3D tilt for cards */
export function initTiltCards(root = document) {
  root.querySelectorAll("[data-tilt]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(0)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
    });
  });
}
