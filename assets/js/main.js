/* Global */
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));

window.addEventListener('DOMContentLoaded', () => {
  // Header scroll effect
  const header = $('.site-header');
  const onScroll = () => {
    header.style.boxShadow = window.scrollY > 8 ? '0 8px 30px rgba(0,0,0,0.35)' : 'none';
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Smooth anchor scroll (enhanced for older browsers)
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = $(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Year in footer
  const y = new Date().getFullYear();
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = y;

  // GSAP
  if (window.gsap) {
    const { gsap } = window;
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    // Hero intro
    gsap.from(['.headline', '.subhead', '.meta', '.cta-row'], {
      y: 24,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.08,
      delay: 0.1
    });
    gsap.to('.orb-1', { y: -10, x: 12, repeat: -1, yoyo: true, duration: 4, ease: 'sine.inOut' });
    gsap.to('.orb-2', { y: 10, x: -8, repeat: -1, yoyo: true, duration: 3.2, ease: 'sine.inOut' });
    gsap.to('.orb-3', { y: -6, x: 6, repeat: -1, yoyo: true, duration: 2.7, ease: 'sine.inOut' });

    // Section reveals - only for non-agenda sections
    $$('.section:not(#agenda)').forEach((sec) => {
      const items = Array.from(sec.children);
      gsap.from(items, {
        scrollTrigger: {
          trigger: sec,
          start: 'top 78%',
          toggleActions: 'play none none none'
        },
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.06,
        ease: 'power2.out'
      });
    });

    // Agenda timeline animation - only visible items (not hidden-item)
    const agendaSection = $('#agenda');
    if (agendaSection) {
      const visibleCards = $$('.timeline-item:not(.hidden-item) .card', agendaSection);
      gsap.fromTo(visibleCards, 
        { y: 22, opacity: 0 },
        {
          scrollTrigger: {
            trigger: agendaSection,
            start: 'top 78%',
            toggleActions: 'play none none none'
          },
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.06,
          ease: 'power2.out'
        }
      );
    }
  }

  // Speaker grid reveal animation
  const cards = $$('.speaker-card');
  const grid = $('#speaker-grid');
  const detailView = $('#speaker-detail-view');

  // Ensure all cards are fully visible (no dimming)
  cards.forEach(card => {
    card.style.opacity = '1';
    card.style.filter = 'none';
  });

  const toSlug = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const slugs = cards.map(c => toSlug($('h3', c)?.textContent || 'speaker'));

  const getData = (card) => {
    const photoEl = $('.speaker-photo', card);
    const img = photoEl ? photoEl.style.getPropertyValue('--img') : '';
    return {
      img,
      name: $('h3', card)?.textContent || '',
      role: $('.speaker-info p', card)?.textContent || '',
      bio: $('.speaker-extra .bio', card)?.textContent || '',
      badges: $$('.speaker-extra .badges li', card).map(li => li.textContent)
    };
  };

  let currentIndex = -1;

  const renderDetail = (index) => {
    const all = $$('.speaker-card');
    const main = all[index];
    if (!main) return;
    const data = getData(main);
    const others = all.map((c, i) => ({ i, img: $('.speaker-photo', c)?.style.getPropertyValue('--img') || '' })).filter(o => o.i !== index);

    const badgesHtml = (data.badges || []).map(b => `<li>${b}</li>`).join('');
    const miniHtml = others.map(o => `<button class="mini-card" style="--img:${o.img}" data-index="${o.i}" aria-label="View speaker ${o.i+1}"></button>`).join('');

    detailView.innerHTML = `
      <div class="speaker-detail">
        <button class="detail-back" id="speakers-back" aria-label="Back to speakers"></button>
        <div class="detail-media" style="--img:${data.img}"></div>
        <div class="detail-body">
          <h3>${data.name}</h3>
          <p class="role">${data.role}</p>
          <p class="bio">${data.bio}</p>
          <ul class="badges">${badgesHtml}</ul>
          <div class="actions"></div>
        </div>
      </div>
      <div class="speaker-mini-grid">${miniHtml}</div>
    `;

    // wire actions
    $('#speakers-back')?.addEventListener('click', () => navigateToGrid());
    $$('.mini-card', detailView).forEach(btn => btn.addEventListener('click', () => {
      const i = parseInt(btn.dataset.index, 10); if (!isNaN(i)) navigateTo(i);
    }));
  };

  const openDetail = (index) => {
    currentIndex = index;
    renderDetail(index);
    // Ensure only one view is visible at a time
    grid.hidden = true;
    detailView.hidden = false;
    // Extra safety: force display styles in case the UA "hidden" styling is overridden
    if (grid) grid.style.display = 'none';
    if (detailView) detailView.style.display = '';
    if (window.gsap) {
      gsap.fromTo('.speaker-detail', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' });
      gsap.fromTo('.speaker-mini-grid .mini-card', { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out', stagger: 0.03, delay: 0.05 });
    }
  };

  const switchToGrid = () => {
    // Back to grid-only view
    detailView.hidden = true;
    grid.hidden = false;
    if (detailView) {
      detailView.style.display = 'none';
      // Optional: clear detail content so it doesn't take space in some browsers
      // while hidden attributes are applied.
      // detailView.innerHTML = '';
    }
    if (grid) grid.style.display = '';
    if (window.gsap) { gsap.fromTo(cards, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out', stagger: 0.03 }); }
  };

  // Deep linking
  const navigateTo = (index) => {
    const slug = slugs[index] || index;
    location.hash = `#speaker-${slug}`;
  };
  const navigateToGrid = () => {
    location.hash = '#speakers';
  };

  const syncFromHash = () => {
    const h = (location.hash || '').toLowerCase();
    if (!h || h === '#speakers' || h === '#') { switchToGrid(); return; }
    const m = h.match(/^#speaker-(.+)$/);
    if (m && m[1]) {
      const slug = m[1];
      const idx = slugs.indexOf(slug);
      if (idx !== -1) openDetail(idx);
      else switchToGrid();
      return;
    }
  };

  cards.forEach((card, i) => {
    card.addEventListener('click', () => navigateTo(i));
    card.addEventListener('keydown', (e) => { if (['Enter', ' '].includes(e.key)) { e.preventDefault(); navigateTo(i); } });
  });

  window.addEventListener('hashchange', syncFromHash);
  // Initialize view from hash on load
  syncFromHash();

  // Form validation + UX
  const form = $('#interest-form');
  const success = $('.form-success');
  const errors = {
    name: 'Please enter your full name',
    email: 'Please enter a valid work email',
    company: 'Please enter your company',
    role: 'Please enter your role/title',
    consent: 'Please agree to be contacted'
  };

  const showError = (name, msg) => {
    const el = $(`.error[data-for="${name}"]`);
    if (el) el.textContent = msg || '';
  };

  const validate = () => {
    let ok = true;
    const data = new FormData(form);
    const name = (data.get('name') || '').toString().trim();
    const email = (data.get('email') || '').toString().trim();
    const company = (data.get('company') || '').toString().trim();
    const role = (data.get('role') || '').toString().trim();
    const consent = form.querySelector('input[name="consent"]').checked;

    showError('name', name ? '' : errors.name); ok = ok && !!name;
    const emailOk = /.+@.+\..+/.test(email); showError('email', emailOk ? '' : errors.email); ok = ok && emailOk;
    showError('company', company ? '' : errors.company); ok = ok && !!company;
    showError('role', role ? '' : errors.role); ok = ok && !!role;
    showError('consent', consent ? '' : errors.consent); ok = ok && consent;

    return ok;
  };

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate()) {
        if (window.gsap) gsap.fromTo('.error', { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: 0.03 });
        return;
      }

      // Simulate submission; integrate with your backend or a form service here.
      const submitBtn = form.querySelector('button[type="submit"]');
      const orig = submitBtn.textContent;
      submitBtn.disabled = true; submitBtn.textContent = 'Submitting…';

      await new Promise(r => setTimeout(r, 900));

      submitBtn.textContent = orig; submitBtn.disabled = false;
      success.hidden = false;
      if (window.gsap) gsap.fromTo(success, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' });
      form.reset();
    });
  }

  // ========================================
  // Agenda "Show More" Toggle
  // ========================================
  const toggleBtn = $('#toggle-agenda');
  const hiddenItems = $$('.timeline-item.hidden-item');
  let agendaExpanded = false;

  if (toggleBtn && hiddenItems.length) {
    toggleBtn.addEventListener('click', () => {
      agendaExpanded = !agendaExpanded;
      
      if (agendaExpanded) {
        // Reveal hidden items with staggered animation
        hiddenItems.forEach((item, i) => {
          setTimeout(() => {
            item.classList.add('revealed');
          }, i * 100);
        });
        toggleBtn.classList.add('expanded');
        toggleBtn.querySelector('.toggle-text').textContent = 'Show Less';
      } else {
        // Hide items
        hiddenItems.forEach(item => {
          item.classList.remove('revealed');
        });
        toggleBtn.classList.remove('expanded');
        toggleBtn.querySelector('.toggle-text').textContent = 'Show Full Agenda';
      }
    });
  }

  // ========================================
  // Parallax effect for background glows
  // ========================================
  const glows = $$('.shape.glow');
  if (glows.length) {
    document.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      glows.forEach((glow, i) => {
        const factor = (i + 1) * 0.5;
        glow.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
      });
    }, { passive: true });
  }
});
