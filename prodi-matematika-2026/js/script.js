// ============================================================
// Nav: mobile toggle + active-link highlighting
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => links.classList.remove('open'));
    });
  }

  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = (a.getAttribute('href') || '').split('#')[0];
    if (href === current) a.classList.add('active');
  });
});

// ============================================================
// Helpers
// ============================================================
const PALETTE = ['#14213D', '#3D8B7D', '#E3A857', '#5C6F9B', '#8A6E4B'];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function colorFor(seed) {
  const s = String(seed);
  let hash = 0;
  for (let i = 0; i < s.length; i++) hash = s.charCodeAt(i) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

function initialsFor(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0] || '')
    .join('')
    .toUpperCase();
}

function buildAvatarHtml(name, photo) {
  const safeName = escapeHtml(name);
  const bg = colorFor(name);
  const init = escapeHtml(initialsFor(name));
  if (!photo) {
    return `<div class="ph-avatar" style="background:${bg}">${init}</div>`;
  }
  const safePhoto = escapeHtml(photo);
  return `
    <img src="${safePhoto}" alt="${safeName}" loading="lazy"
      onerror="this.outerHTML='<div class=\\'ph-avatar\\' style=\\'background:${bg}\\'>${init}</div>';">
  `;
}

// ============================================================
// Anggota page: render + search/filter
// ============================================================
function renderAnggota(list) {
  const grid = document.getElementById('memberGrid');
  const count = document.getElementById('memberCount');
  const total = typeof ANGGOTA_DATA !== 'undefined' ? ANGGOTA_DATA.length : 0;
  if (!grid) return;

  grid.innerHTML = '';
  if (!list.length) {
    grid.innerHTML = '<p class="empty-state">Tidak ada anggota yang cocok dengan pencarian.</p>';
  } else {
    list.forEach(m => {
      const card = document.createElement('div');
      card.className = 'people-card member-photo-card' + (m.role === 'Pengurus' ? ' is-pengurus' : '');
      card.innerHTML = `
        ${buildAvatarHtml(m.name, m.photo)}
        <div class="overlay">
          <h4>${escapeHtml(m.name)}</h4>
          <span>${escapeHtml(m.jabatan || m.role)}</span>
          <div class="nim-tag">${escapeHtml(m.nim)}</div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  if (count) count.textContent = `Menampilkan ${list.length} dari ${total} anggota`;
}

function initAnggotaPage() {
  if (!document.getElementById('memberGrid') || typeof ANGGOTA_DATA === 'undefined') return;
  renderAnggota(ANGGOTA_DATA);

  const search = document.getElementById('memberSearch');
  const filter = document.getElementById('memberFilter');

  function applyFilters() {
    const q = (search?.value || '').toLowerCase().trim();
    const role = filter?.value || 'all';
    const filtered = ANGGOTA_DATA.filter(m => {
      const matchQ =
        String(m.name || '').toLowerCase().includes(q) ||
        String(m.nim || '').toLowerCase().includes(q) ||
        String(m.jabatan || '').toLowerCase().includes(q);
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
  { caption: "Kelompok Prisma",           ar: "4/3", image: "" },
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
    const bg = colorFor(g.caption + i);
    const safeCaption = escapeHtml(g.caption);
    const safeAr = escapeHtml(g.ar || '4/3');
    const safeImg = escapeHtml(g.image || '');

    const inner = g.image
      ? `<img class="ph" style="--ar:${safeAr}; object-fit:cover; width:100%;" src="${safeImg}" alt="${safeCaption}" loading="lazy"
           onerror="this.outerHTML='<div class=\\'ph\\' style=\\'--ar:${safeAr}; background:${bg}\\'>${safeCaption}</div>';">`
      : `<div class="ph" style="--ar:${safeAr}; background:${bg}">${safeCaption}</div>`;

    item.innerHTML = `${inner}<div class="caption">${safeCaption}</div>`;
    item.addEventListener('click', () => openLightbox(g, i));
    grid.appendChild(item);
  });
}

function openLightbox(g, i) {
  const box = document.getElementById('lightbox');
  if (!box) return;
  const ph = box.querySelector('.ph');
  ph.style.setProperty('--ar', g.ar || '4/3');

  if (g.image) {
    ph.style.backgroundColor = '#0b1926';
    ph.style.backgroundImage = `url('${g.image}')`;
    ph.style.backgroundSize = 'contain';
    ph.style.backgroundRepeat = 'no-repeat';
    ph.style.backgroundPosition = 'center';
    ph.textContent = '';
  } else {
    ph.style.backgroundImage = 'none';
    ph.style.backgroundColor = colorFor(g.caption + i);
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
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
  initStatCounters();
  initPengurusPreview();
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
      el.innerHTML = value + (suffix ? `<span class="suffix">${escapeHtml(suffix)}</span>` : '');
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
// Homepage: pengurus inti from ANGGOTA_DATA
// ============================================================
function initPengurusPreview() {
  const grid = document.getElementById('pengurusGrid');
  if (!grid || typeof ANGGOTA_DATA === 'undefined') return;
  const pengurus = ANGGOTA_DATA.filter(m => m.role === 'Pengurus');
  if (!pengurus.length) return;

  grid.innerHTML = pengurus.map(p => `
    <div class="card">
      <div class="tag">${escapeHtml(p.jabatan || 'Pengurus')}</div>
      <h3>${escapeHtml(p.name)}</h3>
      <p>NIM ${escapeHtml(p.nim)}</p>
    </div>
  `).join('');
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
    card.innerHTML = `
      ${buildAvatarHtml(m.name, m.photo)}
      <div class="overlay">
        <h4>${escapeHtml(m.name)}</h4>
        <span>${escapeHtml(m.jabatan || m.role)}</span>
      </div>
    `;
    grid.appendChild(card);
  });
}
