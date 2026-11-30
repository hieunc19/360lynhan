/* Module 2 – menu điều hướng tham quan */
(() => {
  'use strict';

  function normalizeSearch(value) {
    return value.toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[\s_]+/g, '');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const menu = document.getElementById('ui-menu');
    if (!menu || !menu.hidden) return;

    const panel = menu.querySelector('.tour-menu-panel');
    const toggle = menu.querySelector('.tour-menu-toggle');
    const search = menu.querySelector('#tour-menu-query');
    const clear = menu.querySelector('.tour-menu-clear');
    const status = menu.querySelector('.tour-menu-search-status');
    const list = menu.querySelector('.tour-menu-list');
    const template = menu.querySelector('#tour-menu-scene-template');
    const compact = window.matchMedia('(max-width: 600px), (max-height: 500px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const viewer = window.tourViewer;
    const sceneData = window.APP_DATA?.scenes;
    const canSwitchScene = typeof window.findSceneById === 'function' && typeof window.switchScene === 'function';
    const idByScene = new Map();
    const items = new Map();
    let activeItem;
    let revealOnOpen = false;
    let expanded = false;
    let lastListScrollAt = -Infinity;

    if (Array.isArray(window.tourScenes)) {
      for (const entry of window.tourScenes) {
        if (entry?.scene && typeof entry.data?.id === 'string') {
          idByScene.set(entry.scene, entry.data.id);
        }
      }
    }

    const fragment = document.createDocumentFragment();
    for (const scene of Array.isArray(sceneData) ? sceneData : []) {
      if (typeof scene?.id !== 'string' || !scene.id.trim() || items.has(scene.id) ||
          typeof scene.name !== 'string' || !scene.name.trim()) continue;

      const row = template.content.firstElementChild.cloneNode(true);
      const button = row.querySelector('button');
      const target = canSwitchScene ? window.findSceneById(scene.id) : null;
      button.dataset.sceneId = scene.id;
      button.disabled = !target?.scene;
      button.querySelector('.tour-menu-scene-name').textContent = scene.name;
      items.set(scene.id, { row, button, target, searchName: normalizeSearch(scene.name) });
      fragment.append(row);
    }
    list.append(fragment);

    function revealActiveScene() {
      if (!expanded || !activeItem || search.value || document.activeElement === search ||
          list.contains(document.activeElement) || performance.now() - lastListScrollAt < 400) return;

      const row = activeItem.row;
      if (row.offsetHeight === 0) return;
      const rowBounds = row.getBoundingClientRect();
      const listBounds = list.getBoundingClientRect();
      if (rowBounds.top < listBounds.top) {
        list.scrollTop += rowBounds.top - listBounds.top;
      } else if (rowBounds.bottom > listBounds.bottom) {
        list.scrollTop += rowBounds.bottom - listBounds.bottom;
      }
    }

    function syncActiveScene() {
      const current = items.get(idByScene.get(viewer.scene()));
      if (current === activeItem) return;

      activeItem?.button.removeAttribute('aria-current');
      activeItem = current;
      activeItem?.button.setAttribute('aria-current', 'location');
      revealOnOpen = !expanded;
      revealActiveScene();
    }

    function filterScenes(announce) {
      const query = normalizeSearch(search.value);
      let visibleCount = 0;
      for (const item of items.values()) {
        const matches = item.searchName.includes(query);
        item.row.hidden = !matches;
        if (matches) visibleCount += 1;
      }

      clear.hidden = !search.value;
      status.toggleAttribute('data-empty', visibleCount === 0);
      if (visibleCount === 0) {
        status.textContent = items.size ? 'Không tìm thấy địa điểm phù hợp' : 'Chưa có địa điểm tham quan';
      } else {
        status.textContent = announce ? `${visibleCount} địa điểm` : '';
      }
    }

    function setExpanded(next) {
      expanded = next;
      if (!expanded && panel.contains(document.activeElement)) toggle.focus({ preventScroll: true });

      menu.dataset.open = String(expanded);
      panel.toggleAttribute('inert', !expanded);
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.setAttribute('aria-label', expanded ? 'Thu gọn menu tham quan' : 'Mở menu tham quan');

      if (expanded && revealOnOpen) {
        revealOnOpen = false;
        revealActiveScene();
      }
    }

    function clearSearch() {
      search.focus();
      search.value = '';
      filterScenes(true);
    }

    search.addEventListener('input', () => filterScenes(true));
    list.addEventListener('scroll', () => {
      lastListScrollAt = performance.now();
    }, { passive: true });

    menu.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button || button.disabled) return;

      if (button === toggle) {
        setExpanded(!expanded);
      } else if (button === clear) {
        clearSearch();
      } else if (button.dataset.popupTab) {
        window.dispatchEvent(new CustomEvent('open-tour-popup', { detail: { tab: button.dataset.popupTab } }));
      } else {
        const target = items.get(button.dataset.sceneId)?.target;
        if (target && target.scene !== viewer?.scene()) window.switchScene(target);
      }
    });

    menu.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || !expanded) return;
      event.preventDefault();
      if (event.target === search && search.value) clearSearch();
      else setExpanded(false);
    });

    compact.addEventListener('change', () => setExpanded(!compact.matches));

    // Dùng nút có sẵn để đóng danh sách gốc đang mở mặc định trên desktop.
    // Người dùng vẫn có thể mở lại qua điều khiển của trình xem.
    if (items.size && document.querySelector('#sceneList.enabled')) {
      document.getElementById('sceneListToggle')?.click();
    }
    filterScenes(false);
    setExpanded(!compact.matches);
    if (!reducedMotion.matches) {
      menu.toggleAttribute('data-entering', true);
      menu.addEventListener('animationend', () => menu.removeAttribute('data-entering'), { once: true });
    }
    menu.hidden = false;

    if (typeof viewer?.scene === 'function' && typeof viewer.addEventListener === 'function') {
      viewer.addEventListener('sceneChange', syncActiveScene);
      syncActiveScene();
    }
  }, { once: true });
})();
