/* ==========================================================================
   Atalay Mert Ileri — Client Interactions
   Theme toggle, mobile nav drawer, publication filtering/search, clipboard
   ========================================================================== */

(() => {
  'use strict';

  /* ---------- 1. Theme Toggle ---------- */
  const root = document.documentElement;
  const themeBtn = document.querySelector('[data-theme-toggle]');

  function currentTheme() {
    const explicit = root.getAttribute('data-theme');
    if (explicit === 'dark' || explicit === 'light') return explicit;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function syncThemeButton() {
    if (!themeBtn) return;
    const active = currentTheme();
    const next = active === 'dark' ? 'light' : 'dark';
    themeBtn.setAttribute('aria-label', `Switch to ${next} mode`);
    themeBtn.setAttribute('title', `Switch to ${next} mode`);
    themeBtn.setAttribute('aria-pressed', String(active === 'dark'));
  }

  if (themeBtn) {
    syncThemeButton();
    themeBtn.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('theme', next);
      } catch (_) {
        // Ignore storage access errors in restricted contexts
      }
      syncThemeButton();
    });
  }

  /* ---------- 2. Mobile Navigation Toggle ---------- */
  const navToggle = document.querySelector('[data-nav-toggle]');
  const siteNav = document.querySelector('[data-site-nav]');

  if (navToggle && siteNav) {
    const setOpen = (open) => {
      siteNav.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    };

    navToggle.addEventListener('click', () => {
      setOpen(!siteNav.classList.contains('is-open'));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
        setOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (
        siteNav.classList.contains('is-open') &&
        !siteNav.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        setOpen(false);
      }
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });
  }

  /* ---------- 3. Copy to Clipboard (BibTeX & Email) ---------- */
  const liveStatus = document.querySelector('[data-live-status]');

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch (_) {
        // Fall through to execCommand fallback when Clipboard API is restricted
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    if (!ok) {
      throw new Error('Clipboard copy unavailable');
    }
  }

  document.querySelectorAll('[data-copy-target], [data-copy-text]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      let text = btn.getAttribute('data-copy-text') || '';
      const targetId = btn.getAttribute('data-copy-target');
      if (targetId) {
        const el = document.getElementById(targetId);
        if (el) text = el.textContent.trim();
      }
      if (!text) return;

      const labelEl = btn.querySelector('[data-copy-label]') || btn;
      const original = labelEl.textContent;

      try {
        await copyText(text);
        btn.classList.add('is-copied');
        labelEl.textContent = 'Copied!';
        if (liveStatus) liveStatus.textContent = 'Copied to clipboard.';
        window.setTimeout(() => {
          btn.classList.remove('is-copied');
          labelEl.textContent = original;
        }, 1800);
      } catch (_) {
        labelEl.textContent = 'Copy failed';
        window.setTimeout(() => {
          labelEl.textContent = original;
        }, 1800);
      }
    });
  });

  /* ---------- 4. Print CV Button ---------- */
  document.querySelectorAll('[data-print-cv]').forEach((btn) => {
    btn.addEventListener('click', () => window.print());
  });

  /* ---------- 5. Publications Filtering & Search ---------- */
  const pubContainer = document.querySelector('[data-pub-directory]');
  if (pubContainer) {
    const cards = Array.from(pubContainer.querySelectorAll('[data-pub-card]'));
    const groups = Array.from(pubContainer.querySelectorAll('[data-pub-group]'));
    const categoryBtns = Array.from(document.querySelectorAll('[data-filter-category]'));
    const topicBtns = Array.from(document.querySelectorAll('[data-filter-topic]'));
    const searchInput = document.querySelector('[data-pub-search]');
    const statusEl = document.querySelector('[data-pub-status]');
    const emptyEl = document.querySelector('[data-pub-empty]');
    const resetBtn = document.querySelector('[data-pub-reset]');

    let activeCategory = 'all';
    let activeTopic = 'all';
    let query = '';

    function applyFilters() {
      const q = query.trim().toLowerCase();
      let visibleCount = 0;

      cards.forEach((card) => {
        const cat = card.dataset.category || '';
        const selected = card.dataset.selected === 'true';
        const topics = (card.dataset.topics || '').split(/\s+/).filter(Boolean);
        const searchable = (card.textContent || '').toLowerCase();

        const catMatch =
          activeCategory === 'all' ||
          (activeCategory === 'selected' ? selected : cat === activeCategory);
        const topicMatch = activeTopic === 'all' || topics.includes(activeTopic);
        const searchMatch = !q || searchable.includes(q);

        const show = catMatch && topicMatch && searchMatch;
        card.hidden = !show;
        if (show) visibleCount += 1;
      });

      groups.forEach((group) => {
        const groupCards = Array.from(group.querySelectorAll('[data-pub-card]'));
        const visibleInGroup = groupCards.filter((c) => !c.hidden).length;
        group.hidden = visibleInGroup === 0;
        const countEl = group.querySelector('[data-group-count]');
        if (countEl) {
          countEl.textContent = `${visibleInGroup} ${visibleInGroup === 1 ? 'work' : 'works'}`;
        }
      });

      if (statusEl) {
        statusEl.textContent = `Showing ${visibleCount} of ${cards.length} works`;
      }
      if (emptyEl) {
        emptyEl.hidden = visibleCount !== 0;
      }
    }

    categoryBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.filterCategory || 'all';
        categoryBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        applyFilters();
      });
    });

    topicBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTopic = btn.dataset.filterTopic || 'all';
        topicBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        query = searchInput.value;
        applyFilters();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeCategory = 'all';
        activeTopic = 'all';
        query = '';
        if (searchInput) searchInput.value = '';
        categoryBtns.forEach((b) =>
          b.setAttribute('aria-pressed', String(b.dataset.filterCategory === 'all'))
        );
        topicBtns.forEach((b) =>
          b.setAttribute('aria-pressed', String(b.dataset.filterTopic === 'all'))
        );
        applyFilters();
      });
    }

    // Auto-expand abstract if navigated directly to a paper anchor (e.g. #confrm)
    if (window.location.hash) {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target && target.matches('[data-pub-card]')) {
        const firstDetails = target.querySelector('details');
        if (firstDetails) firstDetails.open = true;
      }
    }

    applyFilters();
  }
})();
