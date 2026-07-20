(function () {
  'use strict';

  /* ----- Menu mobile ----- */
  var nav = document.querySelector('.nav-main');
  var toggle = document.querySelector('.nav-toggle');
  if (nav && toggle) {
    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', isOpen);
      toggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Abrir menu');
      }
    });
  }

  /* ----- Filtros do blog (busca, temas, tags) ----- */
  var root = document.querySelector('[data-blog-filter]');
  if (!root) return;

  var searchInput = root.querySelector('[data-blog-search]');
  var items = Array.prototype.slice.call(root.querySelectorAll('[data-blog-item]'));
  var emptyEl = root.querySelector('[data-blog-empty]');
  var activeEl = root.querySelector('[data-blog-active]');
  var clearBtn = root.querySelector('[data-filter-clear]');
  var themeButtons = Array.prototype.slice.call(root.querySelectorAll('[data-filter-theme]'));
  var tagButtons = Array.prototype.slice.call(document.querySelectorAll('[data-filter-tag]'));

  var state = {
    query: '',
    theme: 'all',
    tag: ''
  };

  function normalize(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  function tokens(value) {
    return normalize(value)
      .split('|')
      .map(function (part) { return part.trim(); })
      .filter(Boolean);
  }

  function hasToken(haystack, needle) {
    if (!needle) return true;
    var wanted = normalize(needle);
    return tokens(haystack).some(function (part) {
      return part === wanted;
    });
  }

  function applyFilters() {
    var visible = 0;
    var q = normalize(state.query);

    items.forEach(function (item) {
      var title = item.getAttribute('data-title') || '';
      var excerpt = item.getAttribute('data-excerpt') || '';
      var themes = item.getAttribute('data-themes') || '';
      var tags = item.getAttribute('data-tags') || '';
      var haystack = normalize(title + ' ' + excerpt + ' ' + themes + ' ' + tags);

      var matchQuery = !q || haystack.indexOf(q) !== -1;
      var matchTheme = state.theme === 'all' || hasToken(themes, state.theme);
      var matchTag = !state.tag || hasToken(tags, state.tag);
      var show = matchQuery && matchTheme && matchTag;

      item.hidden = !show;
      if (show) visible += 1;
    });

    if (emptyEl) emptyEl.hidden = visible > 0;
    updateChrome();
  }

  function updateChrome() {
    var themeLabel = 'Todos';

    themeButtons.forEach(function (btn) {
      var value = btn.getAttribute('data-filter-theme');
      var active =
        state.theme === 'all'
          ? value === 'all'
          : normalize(value) === normalize(state.theme);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (active) {
        var labelNode = btn.querySelector('span:first-child');
        themeLabel = labelNode ? labelNode.textContent.trim() : value;
      }
    });

    tagButtons.forEach(function (btn) {
      var value = btn.getAttribute('data-filter-tag');
      var active = !!state.tag && normalize(value) === normalize(state.tag);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    var parts = [];
    if (state.theme !== 'all') parts.push('tema “' + themeLabel + '”');
    if (state.tag) parts.push('tag “#' + state.tag + '”');
    if (state.query) parts.push('busca “' + state.query + '”');

    if (activeEl) {
      if (parts.length) {
        activeEl.hidden = false;
        activeEl.textContent = 'Filtros ativos: ' + parts.join(' · ');
      } else {
        activeEl.hidden = true;
        activeEl.textContent = '';
      }
    }

    if (clearBtn) {
      clearBtn.hidden = parts.length === 0;
    }
  }

  function setTheme(theme) {
    state.theme = theme || 'all';
    applyFilters();
  }

  function setTag(tag) {
    var next = normalize(tag);
    state.tag = state.tag === next ? '' : next;
    applyFilters();
  }

  function clearFilters() {
    state.query = '';
    state.theme = 'all';
    state.tag = '';
    if (searchInput) searchInput.value = '';
    applyFilters();
  }

  function readUrlParams() {
    var params = new URLSearchParams(window.location.search);
    var tema = params.get('tema');
    var tag = params.get('tag');
    var q = params.get('q');
    if (tema) state.theme = normalize(tema);
    if (tag) state.tag = normalize(tag);
    if (q) {
      state.query = q;
      if (searchInput) searchInput.value = q;
    }
  }

  themeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setTheme(btn.getAttribute('data-filter-theme'));
    });
  });

  tagButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setTag(btn.getAttribute('data-filter-tag'));
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      state.query = searchInput.value;
      applyFilters();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', clearFilters);
  }

  readUrlParams();
  applyFilters();
})();
