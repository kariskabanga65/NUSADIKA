'use client';

import { useEffect, useRef, useState } from 'react';

// Maskot NUSADIKA: koala 3D bergaya boneka tiup, memakai toga akademik hitam
// ala Oxford, dasi kupu-kupu putih, tudung berlapis emas, dan topi wisuda.
// Dibangun dari bentuk dasar three.js (tanpa file model), tanpa logo.
// Animasi: bernapas, melayang, kepala mengikuti kursor, berkedip, lompat saat diklik.
export default function Maskot3D() {
  const wadah = useRef(null);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    let batal = false;
    let bersihkan = () => {};

    import('three')
      .then((THREE) => {
        if (batal) return;
        bersihkan = bangun(THREE, el, () => setSiap(true));
      })
      .catch(() => {});

    return () => {
      batal = true;
      bersihkan();
    };
  }, []);

  return (
    <div ref={wadah} className="relative w-full">
      {/* Penjaga rasio 1:1. Tidak memakai aspect-ratio karena di Safari tingginya bisa 0
          saat semua isinya berposisi absolute. */}
      <div aria-hidden className="pb-[100%]" />
      {/* Lingkaran latar agar siluet toga hitam tetap terbaca di atas navy. */}
      <div aria-hidden className="absolute inset-[9%] rounded-full border border-navy-700 bg-navy-800/80" />
      <div aria-hidden className="absolute inset-[15%] rounded-full border border-gold/20" />
      {/* Gambar statis: tampil selama memuat dan bila WebGL tidak tersedia. */}
      <img
        src="/maskot-nusadika.png"
        alt=""
        aria-hidden
        className={`pointer-events-none absolute inset-0 size-full object-contain transition-opacity duration-500 ${siap ? 'opacity-0' : 'opacity-100'}`}
      />
      <span className="sr-only">Maskot NUSADIKA: koala biru memakai toga dan topi wisuda.</span>
    </div>
  );
}

function bangun(THREE, el, onSiap) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    return () => {};
  }
  const kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const kanvas = renderer.domElement;
  kanvas.className = 'absolute inset-0 size-full cursor-pointer opacity-0 transition-opacity duration-500';
  kanvas.setAttribute('aria-hidden', 'true');
  el.appendChild(kanvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.3, 9.2);
  camera.lookAt(0, 0.15, 0);

  // Cahaya: langit ivory, pantulan navy, cahaya utama hangat, rim emas dari belakang.
  scene.add(new THREE.HemisphereLight(0xf5f2eb, 0x26364f, 1.4));
  const utama = new THREE.DirectionalLight(0xfff6e8, 2.4);
  utama.position.set(3, 5, 6);
  scene.add(utama);
  const rim = new THREE.DirectionalLight(0xd6bb82, 2.2);
  rim.position.set(-4, 3, -5);
  scene.add(rim);
  const isi = new THREE.DirectionalLight(0xa9c4ff, 0.6);
  isi.position.set(-5, -1, 4);
  scene.add(isi);

  const geo = [];
  const mat = [];
  const g = (x) => (geo.push(x), x);
  const plastik = (color, o = {}) => {
    const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35, sheen: 0.3, ...o });
    mat.push(m);
    return m;
  };
  const kain = (color, o = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
    mat.push(m);
    return m;
  };

  const M = {
    bulu: plastik(0xbcd0ea),
    buluTua: plastik(0x8296b8),
    putih: plastik(0xf2f6fb),
    hidung: plastik(0x6f7f9c, { roughness: 0.3 }),
    hitam: plastik(0x0e1420, { roughness: 0.15, clearcoat: 1 }),
    kilau: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    pipi: new THREE.MeshStandardMaterial({ color: 0xf3a9b8, transparent: true, opacity: 0.45, roughness: 1 }),
    toga: kain(0x141821, { side: THREE.DoubleSide }),
    emas: kain(0xd6bb82, { roughness: 0.45, metalness: 0.35, side: THREE.DoubleSide }),
    kemeja: kain(0xf8f6f1),
    buku: kain(0x1a2840, { roughness: 0.6 }),
    kertas: kain(0xf0ece3),
  };
  mat.push(M.kilau, M.pipi);

  const bola = g(new THREE.SphereGeometry(1, 48, 32));
  const mesh = (geometry, material, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], parent) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    parent?.add(m);
    return m;
  };

  const akar = new THREE.Group();
  scene.add(akar);
  const tubuh = new THREE.Group();
  akar.add(tubuh);

  // Badan + perut putih
  mesh(bola, M.bulu, [0, -0.55, 0], [1.08, 1.15, 0.95], tubuh);
  mesh(bola, M.putih, [0, -0.6, 0.42], [0.72, 0.85, 0.6], tubuh);

  // Kaki duduk menjulur ke depan
  const kapsul = g(new THREE.CapsuleGeometry(0.34, 0.55, 8, 24));
  const tapak = g(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 32));
  for (const s of [-1, 1]) {
    const kaki = mesh(kapsul, M.bulu, [s * 0.55, -1.48, 0.55], [1, 1, 1], tubuh);
    kaki.rotation.set(Math.PI / 2 - 0.15, 0, s * -0.12);
    const t = mesh(tapak, M.buluTua, [s * 0.6, -1.4, 1.17], [1, 1, 1], tubuh);
    t.rotation.set(Math.PI / 2 - 0.15, 0, 0);
  }

  // Toga: cangkang terbuka di depan sehingga kemeja dan perut terlihat.
  const togaGeo = g(new THREE.SphereGeometry(1.12, 48, 32, Math.PI / 2 + 0.55, Math.PI * 2 - 1.1, 0.42, 2.05));
  mesh(togaGeo, M.toga, [0, -0.5, 0], [1.08, 1.17, 0.98], tubuh);
  // Tudung akademik di bahu: luar hitam, lapisan dalam emas.
  const tudungGeo = g(new THREE.TorusGeometry(0.78, 0.17, 16, 48, Math.PI * 1.25));
  const tudung = mesh(tudungGeo, M.toga, [0, 0.32, -0.08], [1.05, 1, 0.85], tubuh);
  tudung.rotation.set(Math.PI / 2 + 0.25, 0, Math.PI * 1.125 - Math.PI);
  const lapisGeo = g(new THREE.TorusGeometry(0.78, 0.12, 12, 48, Math.PI * 1.25));
  const lapis = mesh(lapisGeo, M.emas, [0, 0.36, -0.02], [1.02, 1, 0.82], tubuh);
  lapis.rotation.copy(tudung.rotation);

  // Kerah kemeja + dasi kupu-kupu putih (subfusc)
  mesh(bola, M.kemeja, [0, 0.22, 0.52], [0.42, 0.16, 0.22], tubuh);
  const dasi = new THREE.Group();
  dasi.position.set(0, 0.22, 0.74);
  tubuh.add(dasi);
  const sayap = g(new THREE.ConeGeometry(0.13, 0.22, 16));
  for (const s of [-1, 1]) {
    const w = mesh(sayap, M.kemeja, [s * 0.11, 0, 0], [1, 1, 0.6], dasi);
    w.rotation.z = s * (Math.PI / 2);
  }
  mesh(bola, M.kemeja, [0, 0, 0.02], [0.06, 0.06, 0.05], dasi);

  // Lengan bersarung toga memegang buku
  const lengan = g(new THREE.CapsuleGeometry(0.26, 0.6, 8, 24));
  for (const s of [-1, 1]) {
    const grup = new THREE.Group();
    grup.position.set(s * 0.95, -0.05, 0.2);
    const arah = new THREE.Vector3(s * -0.55, -0.62, 0.8).normalize();
    grup.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), arah);
    tubuh.add(grup);
    mesh(lengan, M.toga, [0, -0.42, 0], [1.12, 1, 1.12], grup);
    mesh(bola, M.bulu, [0, -0.86, 0.02], [0.27, 0.25, 0.27], grup);
  }
  const buku = new THREE.Group();
  buku.position.set(0, -0.72, 1.02);
  buku.rotation.set(-0.35, 0, 0.08);
  tubuh.add(buku);
  mesh(g(new THREE.BoxGeometry(0.98, 0.7, 0.2)), M.buku, [0, 0, 0], [1, 1, 1], buku);
  mesh(g(new THREE.BoxGeometry(0.9, 0.64, 0.16)), M.kertas, [0.03, 0, 0.005], [1, 1, 1], buku);
  mesh(g(new THREE.BoxGeometry(0.5, 0.03, 0.01)), M.emas, [0, 0.12, 0.105], [1, 1, 1], buku);

  // Kepala
  const kepala = new THREE.Group();
  kepala.position.set(0, 0.95, 0);
  akar.add(kepala);
  mesh(bola, M.bulu, [0, 0, 0], [1.18, 1.02, 0.98], kepala);
  mesh(bola, M.putih, [0, -0.32, 0.6], [0.78, 0.5, 0.42], kepala);
  // Telinga besar
  const telinga = [];
  for (const s of [-1, 1]) {
    const t = new THREE.Group();
    t.position.set(s * 1.12, 0.42, -0.12);
    kepala.add(t);
    mesh(bola, M.bulu, [0, 0, 0], [0.62, 0.6, 0.3], t);
    mesh(bola, M.buluTua, [s * -0.02, -0.02, 0.16], [0.42, 0.42, 0.18], t);
    telinga.push(t);
  }
  // Hidung besar khas koala
  mesh(bola, M.hidung, [0, 0.0, 0.95], [0.32, 0.4, 0.26], kepala);
  // Mata
  const mata = [];
  for (const s of [-1, 1]) {
    const m = new THREE.Group();
    m.position.set(s * 0.48, 0.14, 0.82);
    m.rotation.y = s * 0.35;
    kepala.add(m);
    mesh(bola, M.putih, [0, 0, -0.02], [0.21, 0.27, 0.08], m);
    mesh(bola, M.hitam, [s * 0.03, -0.01, 0.03], [0.15, 0.21, 0.07], m);
    mesh(bola, M.kilau, [s * -0.01, 0.08, 0.09], [0.045, 0.055, 0.02], m);
    mata.push(m);
    // Pipi merona
    mesh(bola, M.pipi, [s * 0.72, -0.25, 0.7], [0.16, 0.09, 0.05], kepala).rotation.y = s * 0.6;
  }
  // Senyum
  const senyum = mesh(g(new THREE.TorusGeometry(0.4, 0.028, 8, 32, 2.1)), M.hitam, [0, -0.22, 0.9], [1, 0.7, 1], kepala);
  senyum.rotation.set(-0.25, 0, Math.PI + (Math.PI - 2.1) / 2);

  // Jambul kecil yang menyembul dari bawah topi
  for (const [x, r] of [[-0.14, 0.35], [0.02, 0], [0.17, -0.35]]) {
    const j = mesh(bola, M.bulu, [x, 0.68, 0.74], [0.09, 0.17, 0.08], kepala);
    j.rotation.set(0.35, 0, r);
  }

  // Topi wisuda (mortarboard) + rumbai emas
  const topi = new THREE.Group();
  topi.position.set(0.05, 0.86, -0.05);
  topi.rotation.set(-0.12, 0, -0.1);
  kepala.add(topi);
  mesh(g(new THREE.CylinderGeometry(0.66, 0.72, 0.36, 40)), M.toga, [0, 0, 0], [1, 1, 1], topi);
  const papan = mesh(g(new THREE.BoxGeometry(1.75, 0.07, 1.75)), M.toga, [0, 0.21, 0], [1, 1, 1], topi);
  papan.rotation.y = Math.PI / 4;
  mesh(g(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16)), M.emas, [0, 0.27, 0], [1, 1, 1], topi);
  const rumbai = new THREE.Group();
  rumbai.position.set(0, 0.27, 0);
  topi.add(rumbai);
  const tali = mesh(g(new THREE.CylinderGeometry(0.018, 0.018, 0.95, 8)), M.emas, [0.46, 0, 0.18], [1, 1, 1], rumbai);
  tali.rotation.set(0, -0.37, Math.PI / 2);
  const ujung = new THREE.Group();
  ujung.position.set(0.88, -0.02, 0.33);
  rumbai.add(ujung);
  mesh(g(new THREE.CylinderGeometry(0.018, 0.018, 0.45, 8)), M.emas, [0, -0.22, 0], [1, 1, 1], ujung);
  mesh(g(new THREE.CylinderGeometry(0.05, 0.09, 0.32, 12)), M.emas, [0, -0.55, 0], [1, 1, 1], ujung);

  // Bayangan kontak lembut
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const rg = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, 'rgba(0,0,0,0.55)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 128, 128);
  const teksBayang = new THREE.CanvasTexture(c);
  const matBayang = new THREE.MeshBasicMaterial({ map: teksBayang, transparent: true, depthWrite: false });
  mat.push(matBayang);
  const bayang = new THREE.Mesh(g(new THREE.PlaneGeometry(3.6, 1.6)), matBayang);
  bayang.rotation.x = -Math.PI / 2;
  bayang.position.y = -1.85;
  scene.add(bayang);

  akar.position.y = 0;

  // Ukuran
  const ubahUkuran = () => {
    const w = el.clientWidth || 1;
    const h = el.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (kurangiGerak) renderer.render(scene, camera);
  };
  const ro = new ResizeObserver(ubahUkuran);
  ro.observe(el);
  ubahUkuran();

  // Interaksi
  const kursor = { x: 0, y: 0 };
  const onPointer = (e) => {
    const r = el.getBoundingClientRect();
    kursor.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    kursor.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
  };
  let lompatMulai = -10;
  const onKlik = () => {
    lompatMulai = jam.getElapsedTime();
  };
  if (!kurangiGerak) {
    window.addEventListener('pointermove', onPointer, { passive: true });
    kanvas.addEventListener('click', onKlik);
  }

  const jam = new THREE.Clock();
  let kedipBerikut = 2.5;
  let bingkai = 0;
  let terlihat = true;

  const gambar = () => {
    const t = jam.getElapsedTime();
    // Melayang + bernapas
    const lompat = t - lompatMulai < 0.7 ? Math.sin(((t - lompatMulai) / 0.7) * Math.PI) : 0;
    akar.position.y = Math.sin(t * 1.3) * 0.06 + lompat * 0.45;
    tubuh.scale.set(1 + Math.sin(t * 2) * 0.012, 1 + Math.sin(t * 2 + 0.5) * 0.018, 1);
    bayang.scale.setScalar(1 - akar.position.y * 0.5);
    matBayang.opacity = 1 - akar.position.y * 0.9;
    // Kepala mengikuti kursor
    kepala.rotation.y += (kursor.x * 0.45 - kepala.rotation.y) * 0.06;
    kepala.rotation.x += (kursor.y * 0.22 - kepala.rotation.x) * 0.06;
    kepala.rotation.z = Math.sin(t * 0.9) * 0.04 + lompat * 0.08;
    akar.rotation.y += (kursor.x * 0.18 - akar.rotation.y) * 0.04;
    // Telinga & rumbai bergoyang
    telinga[0].rotation.z = Math.sin(t * 2.2) * 0.06 + lompat * 0.3;
    telinga[1].rotation.z = -Math.sin(t * 2.2 + 0.4) * 0.06 - lompat * 0.3;
    ujung.rotation.z = Math.sin(t * 1.8) * 0.18 - kepala.rotation.y * 0.4 + lompat * 0.6;
    ujung.rotation.x = Math.sin(t * 1.3) * 0.1;
    // Kedip
    if (t > kedipBerikut) {
      const k = (t - kedipBerikut) / 0.16;
      const sy = k < 1 ? Math.abs(1 - 2 * k) * 0.9 + 0.1 : 1;
      mata.forEach((m) => (m.scale.y = sy));
      if (k >= 1) kedipBerikut = t + 2.5 + Math.random() * 3;
    }
    renderer.render(scene, camera);
  };

  const loop = () => {
    bingkai = 0;
    if (!terlihat || document.hidden) return;
    gambar();
    bingkai = requestAnimationFrame(loop);
  };
  const mulai = () => {
    if (!bingkai && !kurangiGerak) bingkai = requestAnimationFrame(loop);
  };

  const io = new IntersectionObserver(([e]) => {
    terlihat = e.isIntersecting;
    if (terlihat) mulai();
  });
  io.observe(el);
  const onVis = () => !document.hidden && mulai();
  document.addEventListener('visibilitychange', onVis);

  gambar();
  kanvas.classList.replace('opacity-0', 'opacity-100');
  onSiap();
  mulai();

  return () => {
    cancelAnimationFrame(bingkai);
    io.disconnect();
    ro.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('pointermove', onPointer);
    kanvas.removeEventListener('click', onKlik);
    geo.forEach((x) => x.dispose());
    mat.forEach((x) => x.dispose());
    teksBayang.dispose();
    renderer.dispose();
    kanvas.remove();
  };
}
