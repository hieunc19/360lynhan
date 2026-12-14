/**
 * ============================================================================
 * MODULE 1: HEADER & HOTSPOT CONTROLLER
 * Phụ trách: NGƯỜI 1 (Nhánh: feature/module-1-header-hotspot)
 * Container DOM: #ui-header
 * ============================================================================
 * API dùng chung từ lõi Marzipano:
 *   - window.tourViewer : Đối tượng Viewer Marzipano
 *   - window.tourScenes : Mảng các cảnh hiện tại [{ data, scene, view }]
 *   - window.APP_DATA   : Dữ liệu gốc từ data.js
 * ============================================================================
 */

(function () {
  'use strict';

  var SITE_TITLE = 'Di tích Lịch sử Văn hóa Lý Nhân';
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var headerSceneEl = null;
  var fadeTimerId = null;
  var pendingSyncRaf = null;
  var currentRenderedSceneName = '';

  // Trạng thái chuyển động làn sóng cho 2 mũi tên trắng (.chevron-back & .chevron-front)
  var chevronWaveRafId = null;
  var activeChevronHotspots = new WeakSet();
  var prefersReducedMotion =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : { matches: false };

  // =========================================================================
  // 1. TRA CỨU TÊN CẢNH ĐỘNG (ƯU TIÊN NHÃN THEO ID -> APP_DATA -> MENU/DOM -> FALLBACK)
  // =========================================================================

  function getSceneNameFromAppData(sceneId) {
    if (!sceneId) return '';

    var appScenes = window.APP_DATA && Array.isArray(window.APP_DATA.scenes)
      ? window.APP_DATA.scenes
      : null;

    if (appScenes) {
      for (var i = 0; i < appScenes.length; i++) {
        var item = appScenes[i];
        if (item && item.id === sceneId && typeof item.name === 'string') {
          var trimmed = item.name.trim();
          if (trimmed) return trimmed;
        }
      }
    }

    var tourScenes = Array.isArray(window.tourScenes) ? window.tourScenes : null;
    if (tourScenes) {
      for (var j = 0; j < tourScenes.length; j++) {
        var entry = tourScenes[j];
        var data = entry && entry.data;
        if (data && data.id === sceneId && typeof data.name === 'string') {
          var name = data.name.trim();
          if (name) return name;
        }
      }
    }

    return '';
  }

  function getSceneNameFromDom(sceneId) {
    if (!sceneId) return '';

    var menuItems = document.querySelectorAll('#ui-menu [data-scene-id]');
    for (var i = 0; i < menuItems.length; i++) {
      if (menuItems[i].getAttribute('data-scene-id') === sceneId) {
        var nameNode = menuItems[i].querySelector('.tour-menu-scene-name') || menuItems[i];
        var menuText = (nameNode.textContent || '').trim();
        if (menuText) return menuText;
      }
    }

    var nativeItems = document.querySelectorAll('#sceneList .scene[data-id]');
    for (var j = 0; j < nativeItems.length; j++) {
      if (nativeItems[j].getAttribute('data-id') === sceneId) {
        var textNode = nativeItems[j].querySelector('.text') || nativeItems[j];
        var nativeText = (textNode.textContent || '').trim();
        if (nativeText) return nativeText;
      }
    }

    return '';
  }

  function resolveSceneName(sceneId, fallbackText) {
    var displayNames = window.SCENE_DISPLAY_NAMES;
    var displayName = displayNames && displayNames[sceneId];
    if (typeof displayName === 'string' && displayName.trim()) return displayName.trim();

    var fromData = getSceneNameFromAppData(sceneId);
    if (fromData) return fromData;

    var fromDom = getSceneNameFromDom(sceneId);
    if (fromDom) return fromDom;

    if (typeof fallbackText === 'string' && fallbackText.trim()) {
      return fallbackText.trim();
    }

    if (typeof sceneId === 'string' && sceneId.trim()) {
      return sceneId.trim();
    }

    return 'Điểm tham quan';
  }

  function inferSceneIdFromText(labelText) {
    var normalized = (labelText || '').trim();
    if (!normalized) return '';

    var appScenes = window.APP_DATA && Array.isArray(window.APP_DATA.scenes)
      ? window.APP_DATA.scenes
      : [];

    for (var i = 0; i < appScenes.length; i++) {
      var scene = appScenes[i];
      if (!scene) continue;
      if (scene.id === normalized || (typeof scene.name === 'string' && scene.name.trim() === normalized)) {
        return scene.id;
      }
    }

    var menuItems = document.querySelectorAll('#ui-menu [data-scene-id]');
    for (var j = 0; j < menuItems.length; j++) {
      var nameNode = menuItems[j].querySelector('.tour-menu-scene-name') || menuItems[j];
      if ((nameNode.textContent || '').trim() === normalized) {
        return menuItems[j].getAttribute('data-scene-id') || '';
      }
    }

    return '';
  }

  // =========================================================================
  // 2. THANH TIÊU ĐỀ (#ui-header)
  // =========================================================================

  function ensureHeaderStructure() {
    var container = document.getElementById('ui-header');
    if (!container) return null;

    var existingSceneEl = container.querySelector('#header-scene-name-display');
    if (existingSceneEl) {
      return existingSceneEl;
    }

    var wrapper = document.createElement('div');
    wrapper.className = 'header-wrapper';

    var siteEl = document.createElement('span');
    siteEl.className = 'header-site-title';
    siteEl.textContent = SITE_TITLE;

    var sceneEl = document.createElement('span');
    sceneEl.className = 'header-scene-name';
    sceneEl.id = 'header-scene-name-display';
    sceneEl.setAttribute('aria-live', 'polite');

    wrapper.appendChild(siteEl);
    wrapper.appendChild(sceneEl);
    container.appendChild(wrapper);

    return sceneEl;
  }

  function syncHeaderCopyWidth() {
    if (!headerSceneEl || !headerSceneEl.parentNode) return;

    var width = Math.ceil(headerSceneEl.getBoundingClientRect().width);
    if (width > 0) {
      headerSceneEl.parentNode.style.setProperty('--header-scene-line-width', width + 'px');
    }
  }

  function getCurrentSceneId() {
    var viewer = window.tourViewer;
    var scenes = window.tourScenes;

    if (viewer && typeof viewer.scene === 'function' && Array.isArray(scenes)) {
      var activeScene = viewer.scene();
      for (var i = 0; i < scenes.length; i++) {
        if (scenes[i] && scenes[i].scene === activeScene && scenes[i].data) {
          return scenes[i].data.id || '';
        }
      }
    }

    var activeMenuItem = document.querySelector('#ui-menu [aria-current="location"][data-scene-id]');
    if (activeMenuItem) {
      return activeMenuItem.getAttribute('data-scene-id') || '';
    }

    var activeNativeItem = document.querySelector('#sceneList .scene.current[data-id]');
    if (activeNativeItem) {
      return activeNativeItem.getAttribute('data-id') || '';
    }

    return '';
  }

  function syncHeaderTitle() {
    if (!headerSceneEl) {
      headerSceneEl = ensureHeaderStructure();
    }
    if (!headerSceneEl) return;

    var titleBarEl = document.querySelector('#titleBar .sceneName');
    var titleBarText = titleBarEl ? (titleBarEl.textContent || '').trim() : '';
    var sceneId = getCurrentSceneId();
    var nextName = resolveSceneName(sceneId, titleBarText);

    if (!nextName || currentRenderedSceneName === nextName) {
      syncHeaderCopyWidth();
      return;
    }

    if (!currentRenderedSceneName) {
      currentRenderedSceneName = nextName;
      headerSceneEl.textContent = nextName;
      headerSceneEl.classList.remove('is-changing');
      syncHeaderCopyWidth();
      return;
    }

    currentRenderedSceneName = nextName;
    if (fadeTimerId) {
      window.clearTimeout(fadeTimerId);
    }

    headerSceneEl.classList.add('is-changing');
    fadeTimerId = window.setTimeout(function () {
      headerSceneEl.textContent = nextName;
      headerSceneEl.classList.remove('is-changing');
      syncHeaderCopyWidth();
      fadeTimerId = null;
    }, 160);
  }

  // =========================================================================
  // 3. ÁNH XẠ & NÂNG CẤP LINK HOTSPOT (MŨI TÊN CHUYỂN CẢNH + NHÃN TÊN ĐÍCH)
  // =========================================================================

  function findClosestHotspotData(position, candidates, usedIndices) {
    if (!position || !candidates.length) return null;

    var bestIdx = -1;
    var bestDist = Infinity;

    for (var i = 0; i < candidates.length; i++) {
      if (usedIndices[i]) continue;
      var dy = (candidates[i].yaw || 0) - (position.yaw || 0);
      var dp = (candidates[i].pitch || 0) - (position.pitch || 0);
      var dist = dy * dy + dp * dp;
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }

    if (bestIdx !== -1) {
      usedIndices[bestIdx] = true;
      return candidates[bestIdx];
    }

    return null;
  }

  function bindHotspotTargetsFromTourScenes() {
    var scenes = window.tourScenes;
    if (!Array.isArray(scenes)) return [];

    var elements = [];

    for (var i = 0; i < scenes.length; i++) {
      var entry = scenes[i];
      if (!entry || !entry.scene || typeof entry.scene.hotspotContainer !== 'function') continue;

      var container = entry.scene.hotspotContainer();
      if (!container || typeof container.listHotspots !== 'function') continue;

      var allHotspots = container.listHotspots();
      var linkHotspotObjs = [];
      for (var j = 0; j < allHotspots.length; j++) {
        var hotspotObj = allHotspots[j];
        var domEl = hotspotObj && typeof hotspotObj.domElement === 'function'
          ? hotspotObj.domElement()
          : null;
        if (domEl && domEl.classList && domEl.classList.contains('link-hotspot')) {
          linkHotspotObjs.push(hotspotObj);
        }
      }

      var linkDataList = entry.data && Array.isArray(entry.data.linkHotspots)
        ? entry.data.linkHotspots
        : [];
      var exactCountMatch = linkHotspotObjs.length === linkDataList.length;
      var usedIndices = {};

      for (var k = 0; k < linkHotspotObjs.length; k++) {
        var obj = linkHotspotObjs[k];
        var el = obj.domElement();
        var dataItem = exactCountMatch
          ? linkDataList[k]
          : findClosestHotspotData(
              typeof obj.position === 'function' ? obj.position() : null,
              linkDataList,
              usedIndices
            );

        if (dataItem && typeof dataItem.target === 'string' && dataItem.target) {
          el.dataset.targetSceneId = dataItem.target;
          el.dataset.hotspotRotation = String(dataItem.rotation || 0);
        }

        elements.push(el);
      }
    }

    return elements;
  }

  function createChevronElement(rotationRad) {
    var chevronWrapper = document.createElement('span');
    chevronWrapper.className = 'link-hotspot-chevron';
    chevronWrapper.setAttribute('aria-hidden', 'true');

    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'link-hotspot-chevron-svg');
    svg.setAttribute('viewBox', '0 0 64 44');
    svg.setAttribute('fill', 'none');

    if (rotationRad) {
      svg.style.transform = 'rotate(' + rotationRad + 'rad)';
    }

    var backPath = document.createElementNS(SVG_NS, 'path');
    backPath.setAttribute('class', 'chevron-back');
    backPath.setAttribute('d', 'M16 18L32 7L48 18L43.5 21L32 13L20.5 21Z');

    var frontPath = document.createElementNS(SVG_NS, 'path');
    frontPath.setAttribute('class', 'chevron-front');
    frontPath.setAttribute('d', 'M8 34L32 18L56 34L50 38.2L32 26L14 38.2Z');

    svg.appendChild(backPath);
    svg.appendChild(frontPath);
    chevronWrapper.appendChild(svg);

    return chevronWrapper;
  }

  // Chuyển động làn sóng: 2 mũi tên trắng luôn tiến lên và lướt qua/đuổi nhau liên tục
  function applyChevronStaticState(backEl, frontEl) {
    if (backEl) {
      backEl.style.fill = '#ffffff';
      backEl.style.transform = 'translateY(0px) scale(1)';
      backEl.style.opacity = '0.88';
    }
    if (frontEl) {
      frontEl.style.fill = '#ffffff';
      frontEl.style.transform = 'translateY(-3px) scale(1.03)';
      frontEl.style.opacity = '1';
    }
  }

  function updateChevronWaveFrame(now) {
    chevronWaveRafId = null;

    if (prefersReducedMotion.matches) {
      var staticHotspots = document.querySelectorAll('.link-hotspot');
      for (var s = 0; s < staticHotspots.length; s++) {
        applyChevronStaticState(
          staticHotspots[s].querySelector('.chevron-back'),
          staticHotspots[s].querySelector('.chevron-front')
        );
      }
      return;
    }

    if (!document.hidden) {
      var hotspots = document.querySelectorAll('.link-hotspot');
      var period = 1350; // Chu kỳ sóng (ms)

      for (var i = 0; i < hotspots.length; i++) {
        var hotspot = hotspots[i];
        var backEl = hotspot.querySelector('.chevron-back');
        var frontEl = hotspot.querySelector('.chevron-front');
        if (!backEl || !frontEl) continue;

        backEl.style.fill = '#ffffff';
        frontEl.style.fill = '#ffffff';

        if (activeChevronHotspots.has(hotspot)) {
          backEl.style.transform = 'translateY(-2px) scale(1.02)';
          backEl.style.opacity = '0.86';
          frontEl.style.transform = 'translateY(-6px) scale(1.08)';
          frontEl.style.opacity = '1';
          continue;
        }

        // Lệch pha nhẹ giữa các mũi tên để tạo nhịp sóng tự nhiên
        var rawT = (now + i * 160) % period;
        if (rawT < 0) rawT += period;
        var t = rawT / period;

        // Mũi tên trước & mũi tên sau lệch pha để đuổi và đi qua nhau liên tục
        var frontPhase = t;
        var backPhase = (t + 0.45) % 1;

        var frontWave = Math.sin(frontPhase * Math.PI);
        var backWave = Math.sin(backPhase * Math.PI);

        // Trục Y âm = tiến lên trên
        var frontY = 2.5 - frontPhase * 9.5;
        var backY = 5.5 - backPhase * 9.5;

        var frontScale = 0.96 + frontWave * 0.08;
        var backScale = 0.94 + backWave * 0.08;

        var frontOpacity = 0.42 + frontWave * 0.58;
        var backOpacity = 0.38 + backWave * 0.56;

        backEl.style.transform =
          'translateY(' + backY.toFixed(2) + 'px) scale(' + backScale.toFixed(3) + ')';
        backEl.style.opacity = backOpacity.toFixed(2);

        frontEl.style.transform =
          'translateY(' + frontY.toFixed(2) + 'px) scale(' + frontScale.toFixed(3) + ')';
        frontEl.style.opacity = frontOpacity.toFixed(2);
      }
    }

    chevronWaveRafId = window.requestAnimationFrame(updateChevronWaveFrame);
  }

  function startChevronWaveAnimation() {
    if (chevronWaveRafId !== null) return;
    chevronWaveRafId = window.requestAnimationFrame(updateChevronWaveFrame);
  }

  function bindChevronWaveInteractions() {
    document.addEventListener(
      'pointerenter',
      function (event) {
        var hotspot = event.target && event.target.closest
          ? event.target.closest('.link-hotspot')
          : null;
        if (hotspot) activeChevronHotspots.add(hotspot);
      },
      true
    );

    document.addEventListener(
      'pointerleave',
      function (event) {
        var hotspot = event.target && event.target.closest
          ? event.target.closest('.link-hotspot')
          : null;
        if (hotspot) activeChevronHotspots.delete(hotspot);
      },
      true
    );

    document.addEventListener(
      'focusin',
      function (event) {
        var hotspot = event.target && event.target.closest
          ? event.target.closest('.link-hotspot')
          : null;
        if (hotspot) activeChevronHotspots.add(hotspot);
      },
      true
    );

    document.addEventListener(
      'focusout',
      function (event) {
        var hotspot = event.target && event.target.closest
          ? event.target.closest('.link-hotspot')
          : null;
        if (hotspot) activeChevronHotspots.delete(hotspot);
      },
      true
    );

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && chevronWaveRafId === null && !prefersReducedMotion.matches) {
        startChevronWaveAnimation();
      }
    });

    if (typeof prefersReducedMotion.addEventListener === 'function') {
      prefersReducedMotion.addEventListener('change', function () {
        if (prefersReducedMotion.matches && chevronWaveRafId !== null) {
          window.cancelAnimationFrame(chevronWaveRafId);
          chevronWaveRafId = null;
        }
        startChevronWaveAnimation();
      });
    }
  }

  function enhanceAndSyncHotspot(wrapper) {
    if (!wrapper || !wrapper.classList) return;

    var chevronEl = wrapper.querySelector('.link-hotspot-chevron');
    var rotationRad = parseFloat(wrapper.dataset.hotspotRotation || '0') || 0;
    if (!chevronEl) {
      chevronEl = createChevronElement(rotationRad);
      wrapper.insertBefore(chevronEl, wrapper.firstChild);
    }

    var tooltipEl = wrapper.querySelector('.link-hotspot-tooltip');
    if (!tooltipEl) {
      tooltipEl = document.createElement('div');
      tooltipEl.className = 'hotspot-tooltip link-hotspot-tooltip';
      wrapper.appendChild(tooltipEl);
    }

    var existingTextEl = tooltipEl.querySelector('.link-hotspot-tooltip-text');
    var currentRawText = existingTextEl
      ? existingTextEl.textContent
      : tooltipEl.textContent;

    var targetId = wrapper.dataset.targetSceneId || '';
    if (!targetId) {
      targetId = inferSceneIdFromText(currentRawText);
      if (targetId) {
        wrapper.dataset.targetSceneId = targetId;
      }
    }

    var resolvedName = resolveSceneName(targetId, currentRawText);

    if (!existingTextEl) {
      existingTextEl = document.createElement('span');
      existingTextEl.className = 'link-hotspot-tooltip-text';
      tooltipEl.textContent = '';
      tooltipEl.appendChild(existingTextEl);
    }

    if (existingTextEl.textContent !== resolvedName) {
      existingTextEl.textContent = resolvedName;
    }

    if (tooltipEl.getAttribute('title') !== resolvedName) {
      tooltipEl.setAttribute('title', resolvedName);
    }

    if (wrapper.dataset.hotspotBound !== 'true') {
      wrapper.dataset.hotspotBound = 'true';
      wrapper.setAttribute('role', 'button');
      wrapper.setAttribute('tabindex', '0');
      wrapper.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          wrapper.click();
        }
      });
    }

    var ariaLabel = resolvedName ? 'Đi tới ' + resolvedName : 'Chuyển cảnh';
    if (wrapper.getAttribute('aria-label') !== ariaLabel) {
      wrapper.setAttribute('aria-label', ariaLabel);
    }
  }

  function syncLinkHotspots() {
    var seen = [];
    var tourHotspotEls = bindHotspotTargetsFromTourScenes();
    for (var i = 0; i < tourHotspotEls.length; i++) {
      enhanceAndSyncHotspot(tourHotspotEls[i]);
      seen.push(tourHotspotEls[i]);
    }

    var domHotspotEls = document.querySelectorAll('#pano .link-hotspot');
    for (var j = 0; j < domHotspotEls.length; j++) {
      if (seen.indexOf(domHotspotEls[j]) === -1) {
        enhanceAndSyncHotspot(domHotspotEls[j]);
      }
    }
  }

  // =========================================================================
  // 4. ĐỒNG BỘ TỔNG THỂ & THEO DÕI THAY ĐỔI NHẸ NHÀNG
  // =========================================================================

  function syncAll() {
    pendingSyncRaf = null;
    syncHeaderTitle();
    syncLinkHotspots();
  }

  function scheduleSync() {
    if (pendingSyncRaf !== null) return;
    pendingSyncRaf = window.requestAnimationFrame(syncAll);
  }

  function nodeContainsLinkHotspot(node) {
    if (!node || node.nodeType !== 1) return false;
    if (node.classList && node.classList.contains('link-hotspot')) return true;
    return !!(node.querySelector && node.querySelector('.link-hotspot'));
  }

  function setupObservers() {
    if (window.tourViewer && typeof window.tourViewer.addEventListener === 'function') {
      window.tourViewer.addEventListener('sceneChange', scheduleSync);
    }

    if (typeof window.MutationObserver !== 'function') return;

    var titleBarEl = document.querySelector('#titleBar .sceneName');
    if (titleBarEl) {
      new MutationObserver(scheduleSync).observe(titleBarEl, {
        childList: true,
        characterData: true,
        subtree: true
      });
    }

    var menuEl = document.getElementById('ui-menu');
    if (menuEl) {
      new MutationObserver(scheduleSync).observe(menuEl, {
        childList: true,
        subtree: true
      });
    }

    var sceneListEl = document.getElementById('sceneList');
    if (sceneListEl) {
      new MutationObserver(scheduleSync).observe(sceneListEl, {
        childList: true,
        subtree: true
      });
    }

    var panoEl = document.getElementById('pano');
    if (panoEl) {
      new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var added = mutations[i].addedNodes;
          for (var j = 0; j < added.length; j++) {
            if (nodeContainsLinkHotspot(added[j])) {
              scheduleSync();
              return;
            }
          }
        }
      }).observe(panoEl, {
        childList: true,
        subtree: true
      });
    }
  }

  function init() {
    headerSceneEl = ensureHeaderStructure();
    syncAll();
    setupObservers();
    bindChevronWaveInteractions();
    startChevronWaveAnimation();
    window.addEventListener('resize', syncHeaderCopyWidth);
    window.addEventListener('load', scheduleSync, { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();