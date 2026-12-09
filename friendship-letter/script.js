/* =========================================================
   1. MEMORIES: edit this list to add your own photos!
   Put the image files inside the "photos" folder.
   ========================================================= */
const memories = [
  { src: 'photos/memory1.jpg', caption: 'Our first little adventure', date: 'KM90' },
  { src: 'photos/memory2.jpg', caption: 'Pinning Photography',              date: '2026' },
  { src: 'photos/memory3.jpg', caption: 'Your Matcha Outfit',                date: 'National Museum' },
  { src: 'photos/memory4.jpg', caption: 'Digital You',           date: 'with totoro and snoopy' },
  { src: 'photos/memory5.jpg', caption: 'Silly faces',                date: '2024' },
  { src: 'photos/memory6.jpg', caption: 'Circle of friends',          date: 'Always' }
];


/* ---------- Helpers ---------- */

function makePlaceholder(caption, index) {
  const colors = ['#f6d5dd', '#dfe8cf', '#f7ead0', '#d9e6e0'];
  const safe = caption.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="600">
      <rect width="100%" height="100%" fill="${colors[index % colors.length]}"/>
      <text x="50%" y="46%" font-family="Georgia" font-size="38" fill="#6f7e49" text-anchor="middle">Add your photo</text>
      <text x="50%" y="56%" font-family="Georgia" font-size="26" fill="#8a8775" text-anchor="middle">${safe}</text>
    </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}


// Where hearts should start: the click position, or the center of the element for keyboard clicks
function getOrigin(e, el) {
  if (e && (e.clientX || e.clientY)) {
    return { x: e.clientX, y: e.clientY };
  }
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}


function spawnHearts(x, y, count = 8) {
  for (let i = 0; i < count; i++) {
    const heart = document.createElement('span');
    heart.className = 'burst-heart';
    heart.textContent = '♡';
    heart.style.left = x + 'px';
    heart.style.top = y + 'px';
    heart.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
    heart.style.animationDelay = (Math.random() * 0.2) + 's';
    document.body.appendChild(heart);
    heart.addEventListener('animationend', () => heart.remove());
  }
}


const toastEl = document.getElementById('toast');
let toastTimer;
function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}


/* =========================================================
   2. OPEN / CLOSE LETTER
   ========================================================= */
const openBtn = document.getElementById('openLetter');
const extraLetter = document.getElementById('extraLetter');

if (openBtn && extraLetter) {
  openBtn.addEventListener('click', (e) => {
    const isOpen = extraLetter.classList.toggle('open');
    openBtn.textContent = isOpen ? 'Close my letter ♡' : 'Open my letter ♡';
    openBtn.setAttribute('aria-expanded', isOpen);
    if (isOpen) {
      const o = getOrigin(e, openBtn);
      spawnHearts(o.x, o.y, 12);
    }
  });
}


/* =========================================================
   3. MEMORIES GALLERY + LIGHTBOX
   ========================================================= */
const memoryGrid = document.getElementById('memoryGrid');
const lightbox = document.getElementById('lightbox');

if (memoryGrid && lightbox) {
  const lbImg = document.getElementById('lbImg');
  const lbCap = document.getElementById('lbCap');
  const lbDate = document.getElementById('lbDate');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  let currentIndex = 0;

  // Build the polaroid grid
  memories.forEach((memory, index) => {
    const figure = document.createElement('figure');
    figure.className = 'polaroid';
    figure.tabIndex = 0;
    figure.setAttribute('role', 'button');
    figure.setAttribute('aria-label', `Open photo: ${memory.caption}`);
    figure.style.animationDelay = (index * 0.12) + 's';

    const img = document.createElement('img');
    img.src = memory.src;
    img.alt = memory.caption;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', () => {
      img.src = makePlaceholder(memory.caption, index);
    });

    const caption = document.createElement('figcaption');
    caption.textContent = memory.caption;

    figure.append(img, caption);
    figure.addEventListener('click', () => openLightbox(index));
    figure.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });
    memoryGrid.appendChild(figure);
  });

  function updateLightbox() {
    const m = memories[currentIndex];
    lbImg.src = m.src;
    lbImg.alt = m.caption;
    lbImg.onerror = () => { lbImg.src = makePlaceholder(m.caption, currentIndex); };
    lbCap.textContent = m.caption;
    lbDate.textContent = m.date || '';
  }

  function openLightbox(index) {
    currentIndex = index;
    updateLightbox();
    lightbox.classList.add('show');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus({ preventScroll: true });
  }

  function closeLightbox() {
    lightbox.classList.remove('show');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function changePhoto(step) {
    currentIndex = (currentIndex + step + memories.length) % memories.length;
    updateLightbox();
  }

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => changePhoto(-1));
  if (lbNext) lbNext.addEventListener('click', () => changePhoto(1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('show')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') changePhoto(-1);
    if (e.key === 'ArrowRight') changePhoto(1);
  });

  // Swipe left/right to change photo, swipe down to close
  let touchStartX = 0;
  let touchStartY = 0;

  lightbox.addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;

    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      changePhoto(dx < 0 ? 1 : -1);
    } else if (dy > 120 && Math.abs(dy) > Math.abs(dx)) {
      closeLightbox();
    }
  }, { passive: true });
}

/* =========================================================
   4. FAVORITES: SNOOPY + TOTORO BUTTONS
   ========================================================= */
const reactions = {
  snoopy: 'Woof! Hello, Lly Anne! ♡',
  totoro: 'Hold on tight, the forest is calling. ♡'
};


// Falling leaves for Totoro
function spawnLeaves(x, y, count = 8) {
  for (let i = 0; i < count; i++) {
    const leaf = document.createElement('span');
    leaf.className = 'burst-leaf';
    leaf.textContent = '🍃';
    leaf.style.left = (x + (Math.random() * 140 - 70)) + 'px';
    leaf.style.top = (y - 30 - Math.random() * 40) + 'px';
    leaf.style.fontSize = (13 + Math.random() * 10) + 'px';
    leaf.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
    leaf.style.animationDelay = (Math.random() * 0.4) + 's';
    document.body.appendChild(leaf);
    leaf.addEventListener('animationend', () => leaf.remove());
  }
}


// Popping paw prints for Snoopy
function spawnPaws(x, y, count = 7) {
  for (let i = 0; i < count; i++) {
    const paw = document.createElement('span');
    paw.className = 'burst-paw';
    paw.textContent = '🐾';
    paw.style.left = (x + (Math.random() * 160 - 80)) + 'px';
    paw.style.top = (y - 10 - Math.random() * 60) + 'px';
    paw.style.fontSize = (14 + Math.random() * 10) + 'px';
    paw.style.setProperty('--dx', (Math.random() * 100 - 50) + 'px');
    paw.style.animationDelay = (Math.random() * 0.3) + 's';
    document.body.appendChild(paw);
    paw.addEventListener('animationend', () => paw.remove());
  }
}


document.querySelectorAll('[data-action]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    const key = btn.dataset.action;

    const card = btn.closest('.fav-card');
    const art = card ? card.querySelector('.art') : null;
    if (art) {
      art.classList.remove('bounce');
      void art.offsetWidth;
      art.classList.add('bounce');
    }

    showToast(reactions[key]);
    const o = getOrigin(e, btn);
    spawnHearts(o.x, o.y);

    // Snoopy: happy wiggle dance, excited tail, paw prints
    if (key === 'snoopy') {
      const snoopySvg = document.getElementById('snoopySvg');
      if (snoopySvg) {
        snoopySvg.classList.remove('snoopy-dance');
        void snoopySvg.getBoundingClientRect(); // force restart
        snoopySvg.classList.add('snoopy-dance');
        snoopySvg.addEventListener('animationend', () => {
          snoopySvg.classList.remove('snoopy-dance');
        }, { once: true });
        spawnPaws(o.x, o.y - 40, 7);
      }
    }

    // Totoro: squash, big hop, happy squint eyes, falling leaves
    if (key === 'totoro') {
      const totoroSvg = document.getElementById('totoroSvg');
      if (totoroSvg) {
        totoroSvg.classList.remove('totoro-hop');
        void totoroSvg.getBoundingClientRect(); // force restart
        totoroSvg.classList.add('totoro-hop', 'happy');
        setTimeout(() => totoroSvg.classList.remove('happy'), 1200);
        totoroSvg.addEventListener('animationend', () => {
          totoroSvg.classList.remove('totoro-hop');
        }, { once: true });
        spawnLeaves(o.x, o.y - 60, 8);
      }
    }
  });
});

/* =========================================================
   5. MATCHA: TAKE REAL SIPS
   ========================================================= */
const matchaBtn = document.getElementById('matchaBtn');
const matchaCup = document.getElementById('matchaCup');
const matchaLiquid = document.getElementById('matchaLiquid');
const sipBubble = document.getElementById('sipBubble');
const sipCount = document.getElementById('sipCount');

if (matchaBtn && matchaCup && matchaLiquid && sipBubble && sipCount) {
  const MAX_SIPS = 5;
  const SIP_LINES = ['Ahh, so smooth ♡', 'Mmm, a little sweet ♡', 'So cozy… ♡', 'Perfectly green ♡'];

  let sipsLeft = MAX_SIPS;
  let isSipping = false;
  let bubbleTimer;

  // Set the transform origin in JavaScript so it works even if CSS is missing
  matchaCup.style.transformBox = 'fill-box';
  matchaCup.style.transformOrigin = '50% 100%';
  matchaLiquid.style.transformBox = 'fill-box';
  matchaLiquid.style.transformOrigin = '50% 100%';
  matchaLiquid.style.transition = 'transform 0.7s ease';

  function renderMatcha() {
    matchaLiquid.style.transform = `scaleY(${sipsLeft / MAX_SIPS})`;

    if (sipsLeft > 0) {
      sipCount.textContent = `${sipsLeft} sip${sipsLeft === 1 ? '' : 's'} left`;
      matchaBtn.textContent = 'Take a sip ♡';
    } else {
      sipCount.textContent = 'All gone! Refill for more ♡';
      matchaBtn.textContent = 'Refill ♡';
    }
  }

  function flashBubble(text, duration = 1800) {
    sipBubble.textContent = text;
    sipBubble.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => sipBubble.classList.remove('show'), duration);
  }

  function takeSip() {
    if (isSipping) return;

    // Empty cup: refill it
    if (sipsLeft === 0) {
      sipsLeft = MAX_SIPS;
      renderMatcha();
      flashBubble('Fresh cup! ♡');
      return;
    }

    isSipping = true;
    matchaBtn.disabled = true;

    // Tilt the cup toward the mouth, pause, then return it
    matchaCup.animate([
      { transform: 'rotate(0deg) translate(0px, 0px)' },
      { transform: 'rotate(16deg) translate(6px, -12px)', offset: 0.35 },
      { transform: 'rotate(16deg) translate(6px, -12px)', offset: 0.6 },
      { transform: 'rotate(0deg) translate(0px, 0px)' }
    ], { duration: 1800, easing: 'ease-in-out' });

    // Hearts from the straw area
    const r = matchaCup.getBoundingClientRect();
    spawnHearts(r.left + r.width * 0.7, r.top + r.height * 0.2, 6);

    flashBubble(SIP_LINES[Math.floor(Math.random() * SIP_LINES.length)], 1800);

    // Liquid drops while the cup is tilted
    setTimeout(() => {
      sipsLeft--;
      renderMatcha();
    }, 900);

    // Finish the sip
    setTimeout(() => {
      isSipping = false;
      matchaBtn.disabled = false;
    }, 1800);
  }

  matchaBtn.addEventListener('click', takeSip);
  renderMatcha();
}


/* =========================================================
   6. SCROLL REVEAL ANIMATION
   ========================================================= */
const revealEls = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

revealEls.forEach((el) => observer.observe(el));