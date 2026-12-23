(function () {
  'use strict';

  /* ===== 1. MENÚ MÓVIL ACCESIBLE ===== */
  const menuBtn = document.querySelector('.menu-toggle');
  const navbar = document.querySelector('.navbar');
  if (menuBtn && navbar) {
    menuBtn.addEventListener('click', function () {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      navbar.classList.toggle('is-open', !expanded);
    });

    navbar.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menuBtn.setAttribute('aria-expanded', 'false');
        navbar.classList.remove('is-open');
      });
    });
  }

  /* ===== 2. GALERÍA DINÁMICA DEL HERO ===== */
  const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));
  const heroThumbs = Array.from(document.querySelectorAll('.hero-thumb'));
  if (heroSlides.length > 1) {
    let heroIdx = 0;
    let heroTimer = null;

    function showHeroSlide(index) {
      heroIdx = (index + heroSlides.length) % heroSlides.length;
      heroSlides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === heroIdx);
      });
      heroThumbs.forEach(function (thumb, i) {
        thumb.classList.toggle('is-active', i === heroIdx);
        thumb.setAttribute('aria-pressed', String(i === heroIdx));
      });
    }

    function startHeroAuto() {
      stopHeroAuto();
      heroTimer = window.setInterval(function () {
        showHeroSlide(heroIdx + 1);
      }, 5500);
    }

    function stopHeroAuto() {
      if (heroTimer) {
        window.clearInterval(heroTimer);
        heroTimer = null;
      }
    }

    heroThumbs.forEach(function (thumb, i) {
      thumb.addEventListener('click', function () {
        showHeroSlide(i);
        startHeroAuto();
      });
    });

    const showcase = document.querySelector('.hero-showcase');
    if (showcase) {
      showcase.addEventListener('mouseenter', stopHeroAuto);
      showcase.addEventListener('mouseleave', startHeroAuto);
    }

    startHeroAuto();
  }

  /* ===== 3. REEL / CARRUSEL INTERACTIVO DE EVENTOS Y NOTICIAS ===== */
  const track = document.getElementById('events-reel-track');
  const prevBtn = document.getElementById('reel-prev');
  const nextBtn = document.getElementById('reel-next');
  const dotsContainer = document.getElementById('reel-dots');
  const filterBtns = Array.from(document.querySelectorAll('.reel-filter-btn'));

  if (track) {
    const allCards = Array.from(track.querySelectorAll('.reel-card'));

    function visibleCards() {
      return allCards.filter(function (c) {
        return !c.classList.contains('is-hidden');
      });
    }

    function buildDots() {
      if (!dotsContainer) return;
      const cards = visibleCards();
      dotsContainer.innerHTML = '';
      cards.forEach(function (card, idx) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'reel-dot' + (idx === 0 ? ' is-active' : '');
        dot.setAttribute('aria-label', 'Ir al evento ' + (idx + 1));
        dot.addEventListener('click', function () {
          card.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
        });
        dotsContainer.appendChild(dot);
      });
    }

    function syncActiveDot() {
      if (!dotsContainer) return;
      const cards = visibleCards();
      const dots = Array.from(dotsContainer.querySelectorAll('.reel-dot'));
      if (!cards.length || !dots.length) return;
      const scrollLeft = track.scrollLeft;
      let closestIdx = 0;
      let minDist = Infinity;
      cards.forEach(function (card, idx) {
        const dist = Math.abs(card.offsetLeft - track.offsetLeft - scrollLeft);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      dots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === closestIdx);
      });
    }

    function scrollByCard(direction) {
      const cards = visibleCards();
      if (!cards.length) return;
      const cardWidth = cards[0].getBoundingClientRect().width + 24;
      track.scrollBy({ left: direction * cardWidth, behavior: 'smooth' });
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { scrollByCard(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { scrollByCard(1); });

    track.addEventListener('scroll', syncActiveDot, { passive: true });

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const category = btn.dataset.filter;
        filterBtns.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });
        allCards.forEach(function (card) {
          const match = category === 'all' || card.dataset.category === category;
          card.classList.toggle('is-hidden', !match);
        });
        track.scrollTo({ left: 0, behavior: 'smooth' });
        buildDots();
      });
    });

    buildDots();
  }

  /* ===== 4. BUSCADOR EN TIEMPO REAL EN CONTACTO DE EMPRESAS ===== */
  const searchInput = document.getElementById('company-search');
  const countLabel = document.getElementById('company-count');
  if (searchInput) {
    const cards = Array.from(document.querySelectorAll('.company-card'));
    searchInput.addEventListener('input', function () {
      const q = searchInput.value.trim().toLowerCase();
      let visible = 0;
      cards.forEach(function (card) {
        const text = card.textContent.toLowerCase();
        const show = !q || text.includes(q);
        card.style.display = show ? '' : 'none';
        if (show) visible += 1;
      });
      if (countLabel) {
        countLabel.textContent = visible + ' empresa' + (visible === 1 ? '' : 's') + ' encontrada' + (visible === 1 ? '' : 's');
      }
    });
  }
})();
