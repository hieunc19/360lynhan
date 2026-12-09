/* Module 2 – menu điều hướng tham quan */
(() => {
  'use strict';

  function normalizeSearch(value) {
    return value.toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[\s_]+/g, '');
  }

  const sceneDisplayNames = {
    '0-01_bentrong': 'Hành lang chính',
    '1-01_toancanh': 'Toàn cảnh di tích',
    '2-02_bentrong': 'Hành lang nội',
    '3-03_bentrong': 'Không gian thờ tự',
    '4-04_san': 'Sân trước',
    '5-05_san': 'Sân trong',
    '6-06_san': 'Góc nhìn sân phía trong',
    '7-07_san': 'Góc nhìn sân phụ',
    '8-08_cong': 'Cổng di tích',
    '9-09_cong': 'Lối ra cổng',
    '10-10_cong': 'Lối vào di tích',
    '11-11_bentrong': 'Không gian bên trong',
    '12-12_bentrong': 'Không gian nội góc khác',
    '13-13_bentrong': 'Không gian thờ tự phía sau',
    '14-14_bentrong': 'Không gian thờ tự góc nhìn',
    '15-15_bentrong': 'Gian thờ chính',
    '16-16_bentrong': 'Gian thờ chính góc nhìn',
    '17-17_bentrong': 'Cổng vào di tích'
  };

  const menuLabelOverrides = {
    '0-01_bentrong': 'Không gian Đại bái',
    '1-01_toancanh': 'Toàn cảnh sân đình',
    '2-02_bentrong': 'Hành lang nội tự',
    '3-03_bentrong': 'Cửa bức bàn vào Hậu cung',
    '4-04_san': 'Sân trước và thềm đá cổ',
    '5-05_san': 'Hàng cau và sân vườn',
    '6-06_san': 'Tiểu cảnh hòn non bộ',
    '7-07_san': 'Khu trưng bày tượng đá',
    '8-08_cong': 'Lối dạo khuôn viên',
    '9-09_cong': 'Đường dẫn vào Nghi môn',
    '10-10_cong': 'Cổng Nghi môn',
    '11-11_bentrong': 'Khu vực Trống đại',
    '12-12_bentrong': 'Khu vực Chiêng đồng',
    '13-13_bentrong': 'Ban thờ chính',
    '14-14_bentrong': 'Ban thờ tả hữu',
    '15-15_bentrong': 'Không gian thờ tự và tàn lọng',
    '16-16_bentrong': 'Hương án và đôi lục bình',
    '17-17_bentrong': 'Hàng hiên và cột gỗ lim'
  };
  const legacyMenuLabels = {
    '0-01_bentrong': 'Không gian cột gỗ và bảng công đức',
    '1-01_toancanh': 'Toàn cảnh sân gạch của di tích',
    '2-02_bentrong': 'Lối đi bên khu vực ban thờ',
    '3-03_bentrong': 'Gian thờ phía sau cửa gỗ',
    '4-04_san': 'Sân trước và bậc đá',
    '5-05_san': 'Sân bên hàng cau',
    '6-06_san': 'Sân cạnh bể non bộ',
    '7-07_san': 'Khu vườn tượng đá',
    '8-08_cong': 'Lối đi lát bê tông bên sân',
    '9-09_cong': 'Lối dẫn vào cổng hai mái',
    '10-10_cong': 'Cổng hai mái bên sân gạch',
    '11-11_bentrong': 'Không gian đặt trống hoa văn sao',
    '12-12_bentrong': 'Không gian đặt chiêng',
    '13-13_bentrong': 'Ban thờ trên bệ cao',
    '14-14_bentrong': 'Ban thờ bên vách gỗ',
    '15-15_bentrong': 'Gian thờ có lọng vàng',
    '16-16_bentrong': 'Ban thờ cùng đôi lục bình lam',
    '17-17_bentrong': 'Hiên cột gỗ nhìn ra sân'
  };
  window.SCENE_DISPLAY_NAMES = Object.freeze(menuLabelOverrides);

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
    const nativeLabels = new Map(Array.from(document.querySelectorAll('#sceneList .scene'), link =>
      [link.dataset.id, link.querySelector('.text')]
    ));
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
      const existingDisplayName = window.NARRATION_DATA?.[scene.id]?.title || sceneDisplayNames[scene.id] || scene.name;
      const displayName = menuLabelOverrides[scene.id] || existingDisplayName;
      const nativeLabel = nativeLabels.get(scene.id);
      if (nativeLabel) nativeLabel.textContent = displayName;
      button.dataset.sceneId = scene.id;
      button.disabled = !target?.scene;
      const sourceName = button.querySelector('.tour-menu-scene-name');
      sourceName.textContent = displayName;
      sourceName.hidden = true;
      const menuLabel = document.createElement('span');
      menuLabel.className = 'tour-menu-scene-label';
      menuLabel.textContent = displayName;
      button.insertBefore(menuLabel, button.querySelector('.tour-menu-chevron'));
      button.setAttribute('aria-label', displayName);
      const searchNames = Array.from(new Set([
        displayName,
        legacyMenuLabels[scene.id],
        existingDisplayName,
        scene.name,
        sceneDisplayNames[scene.id]
      ].filter(Boolean).map(normalizeSearch)));
      items.set(scene.id, { row, button, target, searchNames });
      if (scene.id === '1-01_toancanh') {
        fragment.prepend(row);
      } else {
        fragment.append(row);
      }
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
        const matches = item.searchNames.some(searchName => searchName.includes(query));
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
