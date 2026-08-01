// ============================================================
// Nav: mobile toggle + active-link highlighting
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
  }

  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === current) a.classList.add('active');
  });
});

// ============================================================
// Palette for auto-generated avatars / gallery placeholders
// ============================================================
const PALETTE = ['#14213D', '#3D8B7D', '#E3A857', '#5C6F9B', '#8A6E4B'];
function colorFor(seed) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length];
}
function initialsFor(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

// ============================================================
// Anggota page: render + search/filter
// ============================================================
function renderAnggota(list) {
  const grid = document.getElementById('memberGrid');
  const count = document.getElementById('memberCount');
  if (!grid) return;
  grid.innerHTML = '';
  list.forEach(m => {
    const card = document.createElement('div');
    card.className = 'people-card member-photo-card' + (m.role === 'Pengurus' ? ' is-pengurus' : '');
    const inner = m.photo
      ? `<img src="${m.photo}" alt="${m.name}">`
      : `<div class="ph-avatar" style="background:${colorFor(m.name)}">${initialsFor(m.name)}</div>`;
    card.innerHTML = `
      ${inner}
      <div class="overlay">
        <h4>${m.name}</h4>
        <span>${m.jabatan ? m.jabatan : m.role}</span>
        <div class="nim-tag">${m.nim}</div>
      </div>
    `;
    grid.appendChild(card);
  });
  if (count) count.textContent = `Menampilkan ${list.length} dari ${ANGGOTA_DATA.length} anggota`;
}

function initAnggotaPage() {
  if (!document.getElementById('memberGrid')) return;
  renderAnggota(ANGGOTA_DATA);

  const search = document.getElementById('memberSearch');
  const filter = document.getElementById('memberFilter');

  function applyFilters() {
    const q = (search?.value || '').toLowerCase().trim();
    const role = filter?.value || 'all';
    const filtered = ANGGOTA_DATA.filter(m => {
      const matchQ = m.name.toLowerCase().includes(q) || m.nim.includes(q);
      const matchRole = role === 'all' || m.role === role;
      return matchQ && matchRole;
    });
    renderAnggota(filtered);
  }

  search?.addEventListener('input', applyFilters);
  filter?.addEventListener('change', applyFilters);
}

// ============================================================
// Galeri page: foto asli (kalau ada) atau kotak warna placeholder
// ============================================================
const GALERI_DATA = [
  { caption: "Kelompok Prisma",           ar: "4/3", image: "asset/anggota/prisma.jpg" },
  { caption: "Kegiatan Belajar Bersama",  ar: "1/1", image: "" },
  { caption: "Diskusi Kelompok Kalkulus", ar: "3/4", image: "" },
  { caption: "Rapat Angkatan 2026",       ar: "4/3", image: "" },
  { caption: "Praktikum & Workshop",      ar: "1/1", image: "" },
  { caption: "Kegiatan Kekeluargaan",     ar: "3/4", image: "" },
];

function initGaleriPage() {
  const grid = document.getElementById('galeriGrid');
  if (!grid) return;
  grid.innerHTML = '';
  GALERI_DATA.forEach((g, i) => {
    const item = document.createElement('div');
    item.className = 'gallery-item';
    const inner = g.image
      ? `<img class="ph" style="--ar:${g.ar}; object-fit:cover; width:100%;" src="${g.image}" alt="${g.caption}">`
      : `<div class="ph" style="--ar:${g.ar}; background:${colorFor(g.caption + i)}">${g.caption}</div>`;
    item.innerHTML = `
      ${inner}
      <div class="caption">${g.caption}</div>
    `;
    item.addEventListener('click', () => openLightbox(g, i));
    grid.appendChild(item);
  });
}

function openLightbox(g, i) {
  const box = document.getElementById('lightbox');
  if (!box) return;
  const ph = box.querySelector('.ph');
  ph.style.setProperty('--ar', g.ar);
  if (g.image) {
    ph.style.background = 'none';
    ph.textContent = '';
    ph.style.backgroundImage = `url('${g.image}')`;
    ph.style.backgroundSize = 'cover';
    ph.style.backgroundPosition = 'center';
  } else {
    ph.style.backgroundImage = 'none';
    ph.style.background = colorFor(g.caption + i);
    ph.textContent = g.caption;
  }
  box.querySelector('.lightbox-caption').textContent = g.caption;
  box.classList.add('open');
}

function closeLightbox() {
  document.getElementById('lightbox')?.classList.remove('open');
}

document.addEventListener('DOMContentLoaded', () => {
  initAnggotaPage();
  initGaleriPage();
  document.getElementById('lightboxClose')?.addEventListener('click', closeLightbox);
  document.getElementById('lightbox')?.addEventListener('click', (e) => {
    if (e.target.id === 'lightbox') closeLightbox();
  });
  initStatCounters();
  initPeoplePreview();
});

// ============================================================
// Stat counters: count up when scrolled into view
// ============================================================
function initStatCounters() {
  const counters = document.querySelectorAll('.stat-counter .num[data-target]');
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseInt(el.dataset.target, 10) || 0;
    const suffix = el.dataset.suffix || '';
    const duration = 1100;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.innerHTML = value + (suffix ? `<span class="suffix">${suffix}</span>` : '');
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  };

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach(c => obs.observe(c));
}

// ============================================================
// Homepage: preview of a few anggota, with photos
// ============================================================
function initPeoplePreview() {
  const grid = document.getElementById('peopleGrid');
  if (!grid || typeof ANGGOTA_DATA === 'undefined') return;
  const preview = ANGGOTA_DATA.slice(0, 6);
  grid.innerHTML = '';
  preview.forEach(m => {
    const card = document.createElement('div');
    card.className = 'people-card';
    const inner = m.photo
      ? `<img src="${m.photo}" alt="${m.name}">`
      : `<div class="ph-avatar" style="background:${colorFor(m.name)}">${initialsFor(m.name)}</div>`;
    card.innerHTML = `
      ${inner}
      <div class="overlay">
        <h4>${m.name}</h4>
        <span>${m.jabatan || m.role}</span>
      </div>
    `;
    grid.appendChild(card);
  });
}