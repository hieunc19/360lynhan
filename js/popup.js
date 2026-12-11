/**
 * ============================================================================
 * MODULE 3: POPUP & MODAL INFO CONTROLLER
 * Container DOM: #ui-popup
 * ============================================================================
 */

(function() {
  'use strict';

  var validTabs = ['intro', 'map', 'gallery'];
  var popupContainer = null;
  var backdrop = null;
  var pendingTab = null;
  var previousFocus = null;
  var mapZoom = 1;
  var transitionId = 0;
  var lightboxItems = [];
  var lightboxIndex = -1;
  var lightboxReturnFocus = null;

  function getTab(tabName) {
    return validTabs.indexOf(tabName) === -1 ? 'intro' : tabName;
  }

  function setActiveTab(tabName) {
    var tabs = backdrop.querySelectorAll('[role="tab"]');
    var panels = backdrop.querySelectorAll('[role="tabpanel"]');

    Array.prototype.forEach.call(tabs, function(tab) {
      var selected = tab.getAttribute('data-tab') === tabName;
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      tab.tabIndex = selected ? 0 : -1;
    });

    Array.prototype.forEach.call(panels, function(panel) {
      panel.hidden = panel.id !== 'popup-panel-' + tabName;
    });
  }

  function openTourPopup(tabName) {
    var activeTab = getTab(tabName);
    if (!backdrop) {
      pendingTab = activeTab;
      return;
    }

    if (!backdrop.classList.contains('is-open')) {
      previousFocus = document.activeElement;
    }
    setActiveTab(activeTab);
    if (activeTab === 'gallery') loadPublicGallery();
    backdrop.hidden = false;
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('popup-open');
    transitionId += 1;
    window.requestAnimationFrame(function() {
      backdrop.classList.add('is-open');
      backdrop.querySelector('.popup-close').focus();
    });
  }

  function closeLightbox() {
    if (!backdrop) return;
    var lightbox = backdrop.querySelector('.popup-lightbox');
    lightbox.hidden = true;
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.querySelector('.popup-lightbox-image').classList.remove('is-visible');
    lightbox.querySelector('.popup-lightbox-image').removeAttribute('src');
    var dialog = backdrop.querySelector('.popup-dialog');
    dialog.removeAttribute('aria-hidden');
    dialog.removeAttribute('inert');
    lightboxIndex = -1;
    var returnFocus = lightboxReturnFocus;
    lightboxReturnFocus = null;
    if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
  }

  function closeTourPopup() {
    if (!backdrop || backdrop.hidden) return;

    closeLightbox();
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('popup-open');
    transitionId += 1;
    var closeTransitionId = transitionId;

    window.setTimeout(function() {
      if (transitionId === closeTransitionId) {
        backdrop.hidden = true;
      }
    }, 240);

    if (previousFocus && typeof previousFocus.focus === 'function') {
      previousFocus.focus();
    }
  }

  function updateLightboxImage() {
    var lightbox = backdrop.querySelector('.popup-lightbox');
    var image = lightbox.querySelector('.popup-lightbox-image');
    var item = lightboxItems[lightboxIndex];
    image.classList.remove('is-visible');
    image.src = item.getAttribute('data-image');
    image.alt = item.querySelector('img').alt;
    backdrop.querySelector('.popup-lightbox-caption').textContent =
      item.getAttribute('data-caption') +
      (item.getAttribute('data-description') ? ' — ' + item.getAttribute('data-description') : '');
    backdrop.querySelector('.popup-lightbox-counter').textContent =
      (lightboxIndex + 1) + ' / ' + lightboxItems.length;
    void image.offsetWidth;
    image.classList.add('is-visible');
  }

  function showLightbox(galleryItem) {
    var lightbox = backdrop.querySelector('.popup-lightbox');
    var items = backdrop.querySelectorAll('.popup-gallery-item');
    lightboxItems = Array.prototype.slice.call(items);
    lightboxIndex = lightboxItems.indexOf(galleryItem);
    if (lightboxIndex === -1) return;

    lightboxReturnFocus = galleryItem;
    lightbox.hidden = false;
    lightbox.setAttribute('aria-hidden', 'false');
    var dialog = backdrop.querySelector('.popup-dialog');
    dialog.setAttribute('aria-hidden', 'true');
    dialog.setAttribute('inert', '');
    updateLightboxImage();
    lightbox.querySelector('.popup-lightbox-close').focus();
  }

  function navigateLightbox(direction) {
    if (lightboxIndex === -1 || lightboxItems.length === 0) return;
    lightboxIndex = (lightboxIndex + direction + lightboxItems.length) % lightboxItems.length;
    updateLightboxImage();
  }

  function updateMapZoom(nextZoom) {
    var stage = backdrop.querySelector('.popup-map-stage');
    var canvas = backdrop.querySelector('.popup-map-canvas');
    mapZoom = Math.max(0.8, Math.min(2, nextZoom));
    canvas.style.width = Math.min(860, stage.clientWidth) * mapZoom + 'px';
    backdrop.querySelector('.popup-map-zoom-value').textContent =
      Math.round(mapZoom * 100) + '%';
  }

  function initializeSceneJourney() {
    var filterContainer = backdrop.querySelector('.popup-scene-filters');
    var sceneList = backdrop.querySelector('.popup-scene-list');
    var resultStatus = backdrop.querySelector('.popup-scene-filter-status');
    var appScenes = window.APP_DATA && Array.isArray(window.APP_DATA.scenes)
      ? window.APP_DATA.scenes
      : [];
    var introductions = window.SCENE_INTRO_DATA || {};
    var narration = window.NARRATION_DATA || {};
    var sceneById = new Map(appScenes.map(function(scene) { return [scene.id, scene]; }));

    // This order is the visitor's route through the site; source data stays untouched.
    var journeyIds = [
      '1-01_toancanh',
      '8-08_cong',
      '9-09_cong',
      '10-10_cong',
      '4-04_san',
      '5-05_san',
      '6-06_san',
      '7-07_san',
      '0-01_bentrong',
      '2-02_bentrong',
      '11-11_bentrong',
      '12-12_bentrong',
      '17-17_bentrong',
      '3-03_bentrong',
      '13-13_bentrong',
      '14-14_bentrong',
      '15-15_bentrong',
      '16-16_bentrong'
    ];
    var filters = [
      {
        key: 'all',
        label: 'Tất cả',
        group: null,
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="4" width="6" height="6" rx="1"></rect><rect x="14" y="4" width="6" height="6" rx="1"></rect><rect x="4" y="14" width="6" height="6" rx="1"></rect><rect x="14" y="14" width="6" height="6" rx="1"></rect></svg>'
      },
      {
        key: 'overview',
        label: 'Tổng quan',
        group: 'Tổng quan di tích',
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8"></circle><path d="m14.8 9.2-1.7 4-3.9 1.6 1.6-3.9 4-1.7Z"></path></svg>'
      },
      {
        key: 'approach',
        label: 'Cổng và lối đi',
        group: 'Cổng và lối đi',
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 20h16M6 20V9a6 6 0 0 1 12 0v11M9 20v-6a3 3 0 0 1 6 0v6"></path></svg>'
      },
      {
        key: 'courtyard',
        label: 'Không gian sân',
        group: 'Không gian sân',
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="4" width="16" height="16" rx="1"></rect></svg>'
      },
      {
        key: 'interior',
        label: 'Hành lang và nội thất',
        group: 'Hành lang và nội thất',
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 20h14M7 20V5l5-2 5 2v15M9 8h6M9 12h6"></path></svg>'
      },
      {
        key: 'worship',
        label: 'Không gian thờ tự',
        group: 'Không gian thờ tự',
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m3 9 9-6 9 6M5 10h14M7 10v9m5-9v9m5-9v9M4 21h16M9 6h6"></path></svg>'
      }
    ];
    var sceneTargets = new Map();
    var rows = [];
    var entries = [];

    function markPreviewUnavailable(media, image, entry, reason) {
      if (media.dataset.previewStatus === 'blocked') return;
      media.dataset.previewStatus = 'blocked';
      media.classList.add('popup-scene-image-missing');
      image.hidden = true;
      console.warn('Preview BLOCKED for Scene ID ' + entry.id + ': ' + reason);
    }

    journeyIds.forEach(function(id, index) {
      var scene = sceneById.get(id);
      var sceneNarration = narration[id];
      var introduction = introductions[id];
      if (!scene || !sceneNarration || typeof introduction !== 'string' || !introduction.trim()) {
        console.error('Thiếu dữ liệu khám phá cho Scene ID:', id);
        return;
      }
      entries.push({
        id: id,
        scene: scene,
        title: (sceneNarration.title || scene.name).normalize('NFC'),
        group: (sceneNarration.group || '').normalize('NFC'),
        introduction: introduction.normalize('NFC'),
        number: String(index + 1).padStart(2, '0')
      });
    });

    function getFilterCount(filter) {
      return filter.group
        ? entries.filter(function(entry) { return entry.group === filter.group; }).length
        : entries.length;
    }

    filters.forEach(function(filter) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'popup-scene-filter';
      button.dataset.filter = filter.key;
      button.setAttribute('aria-pressed', filter.key === 'all' ? 'true' : 'false');
      button.setAttribute('aria-controls', 'popup-scene-list');
      button.innerHTML = filter.icon;

      var label = document.createElement('span');
      label.className = 'popup-scene-filter-label';
      label.textContent = filter.label;
      var count = document.createElement('span');
      count.className = 'popup-scene-filter-count';
      count.textContent = String(getFilterCount(filter));
      count.setAttribute('aria-label', getFilterCount(filter) + ' cảnh');
      button.append(label, count);
      filterContainer.appendChild(button);
    });

    entries.forEach(function(entry) {
      var target = typeof window.findSceneById === 'function'
        ? window.findSceneById(entry.id)
        : null;
      var canNavigate = Boolean(target && target.scene && typeof window.switchScene === 'function');
      var row = document.createElement(canNavigate ? 'button' : 'article');
      row.className = 'popup-scene-row' + (canNavigate ? '' : ' popup-scene-row-static');
      if (canNavigate) {
        row.type = 'button';
        sceneTargets.set(entry.id, target);
      }
      row.dataset.sceneId = entry.id;

      var media = document.createElement('span');
      media.className = 'popup-scene-image';
      var fallback = document.createElement('span');
      fallback.className = 'popup-scene-image-placeholder';
      fallback.textContent = 'Chưa có ảnh xem trước phù hợp';
      media.appendChild(fallback);

      var image = document.createElement('img');
      image.style.visibility = 'hidden';
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('load', function() {
        var width = image.naturalWidth;
        var height = image.naturalHeight;
        var aspectRatio = width / height;
        if (!width || !height || aspectRatio < 1.25 || aspectRatio > 2.1) {
          markPreviewUnavailable(media, image, entry, 'unsupported preview dimensions ' + width + 'x' + height);
          return;
        }
        media.dataset.previewStatus = 'available';
        fallback.remove();
        image.style.visibility = 'visible';
      });
      image.addEventListener('error', function() {
        markPreviewUnavailable(media, image, entry, 'preview file could not be loaded');
      });
      media.appendChild(image);
      image.src = 'assets/preview/' + encodeURIComponent(entry.id) + '.jpg';

      var content = document.createElement('span');
      content.className = 'popup-scene-content';
      var copy = document.createElement('span');
      copy.className = 'popup-scene-copy';
      var number = document.createElement('span');
      number.className = 'popup-scene-number';
      number.textContent = entry.number;
      var title = document.createElement('span');
      title.className = 'popup-scene-title';
      title.textContent = entry.title;
      var description = document.createElement('span');
      description.className = 'popup-scene-description';
      description.textContent = entry.introduction;
      copy.append(number, title, description);
      content.appendChild(copy);

      if (canNavigate) {
        var arrow = document.createElement('span');
        arrow.className = 'popup-scene-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.innerHTML = '<svg viewBox="0 0 24 24" focusable="false"><path d="M5 12h14m-6-6 6 6-6 6"></path></svg>';
        content.appendChild(arrow);
      }

      row.append(media, content);
      row.dataset.group = entry.group || '';
      sceneList.appendChild(row);
      rows.push({ element: row, group: entry.group });
    });

    function applyFilter(filterKey) {
      var activeFilter = filters.find(function(filter) { return filter.key === filterKey; }) || filters[0];
      Array.prototype.forEach.call(filterContainer.querySelectorAll('.popup-scene-filter'), function(button) {
        button.setAttribute('aria-pressed', button.dataset.filter === activeFilter.key ? 'true' : 'false');
      });

      var visibleCount = 0;
      rows.forEach(function(row) {
        var visible = !activeFilter.group || row.group === activeFilter.group;
        row.element.hidden = !visible;
        if (visible) visibleCount += 1;
      });
      resultStatus.textContent = 'Đang hiển thị ' + visibleCount + ' cảnh';
    }

    filterContainer.addEventListener('click', function(event) {
      var button = event.target.closest('.popup-scene-filter');
      if (button) applyFilter(button.dataset.filter);
    });
    sceneList.addEventListener('click', function(event) {
      var row = event.target.closest('.popup-scene-row[data-scene-id]');
      if (!row || row.disabled || typeof window.switchScene !== 'function') return;
      var target = sceneTargets.get(row.dataset.sceneId);
      if (target) window.switchScene(target);
    });

    applyFilter('all');
  }

  async function loadPublicGallery() {
    if (!backdrop) return;
    var grid = backdrop.querySelector('.popup-gallery-grid');
    var status = backdrop.querySelector('.popup-gallery-status');
    if (!grid || !status) return;

    status.hidden = false;
    status.textContent = 'Đang tải thư viện ảnh…';
    try {
      var response = await fetch('/api/gallery', { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('gallery request failed');
      var images = await response.json();
      if (!Array.isArray(images)) throw new Error('invalid gallery response');

      grid.replaceChildren();
      images.forEach(function(item) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'popup-gallery-item';
        button.dataset.image = item.imageUrl;
        button.dataset.caption = item.name;
        button.dataset.description = item.description || '';

        var image = document.createElement('img');
        image.src = item.imageUrl;
        image.alt = item.name;
        image.loading = 'lazy';

        var title = document.createElement('span');
        title.textContent = item.name;
        var description = document.createElement('small');
        description.textContent = item.description || '';
        button.append(image, title, description);
        grid.append(button);
      });
      status.hidden = images.length > 0;
      status.textContent = images.length ? '' : 'Thư viện ảnh hiện chưa có ảnh đang hiển thị.';
    } catch (error) {
      grid.replaceChildren();
      status.hidden = false;
      status.textContent = 'Không tải được thư viện ảnh. Vui lòng thử lại sau.';
    }
  }

  function initializePopup() {
    popupContainer = document.getElementById('ui-popup');
    if (!popupContainer) return;

    popupContainer.innerHTML = `
      <button class="popup-launcher" type="button" aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="8.5"></circle>
          <path d="M12 11v5M12 8h.01"></path>
        </svg>
        <span>Thông tin di tích</span>
      </button>
      <div class="popup-backdrop" hidden aria-hidden="true">
        <section class="popup-dialog" role="dialog" aria-modal="true"
          aria-labelledby="popup-title" tabindex="-1">
          <header class="popup-header">
            <div class="popup-heading">
              <span class="popup-eyebrow">KHÁM PHÁ DI TÍCH</span>
              <h2 id="popup-title">Không gian văn hóa Lý Nhân</h2>
            </div>
            <button class="popup-close" type="button" aria-label="Đóng cửa sổ">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M6 6l12 12M18 6L6 18"></path>
              </svg>
            </button>
          </header>

          <div class="popup-tabs" role="tablist" aria-label="Nội dung di tích">
            <button id="popup-tab-intro" class="popup-tab" type="button"
              role="tab" data-tab="intro" aria-controls="popup-panel-intro">
              Giới thiệu
            </button>
            <button id="popup-tab-map" class="popup-tab" type="button"
              role="tab" data-tab="map" aria-controls="popup-panel-map">
              Sơ đồ mặt bằng
            </button>
            <button id="popup-tab-gallery" class="popup-tab" type="button"
              role="tab" data-tab="gallery" aria-controls="popup-panel-gallery">
              Thư viện ảnh
            </button>
          </div>

          <div class="popup-content">
            <section id="popup-panel-intro" class="popup-panel"
              role="tabpanel" aria-labelledby="popup-tab-intro">
              <div class="popup-overview">
                <article class="popup-article">
                  <span class="popup-section-label">DI SẢN & KIẾN TRÚC</span>
                  <h3>Gìn giữ dấu ấn qua từng nếp nhà</h3>
                  <p>
                    Không gian tham quan 360° Lý Nhân được giới thiệu qua các góc nhìn toàn cảnh, cổng và lối đi, khoảng sân, dãy hiên, các gian bên trong và khu vực thờ tự. Mỗi khu vực mang đến một góc quan sát riêng, giúp người xem nhận biết bố cục không gian qua những chi tiết kiến trúc và vật thể hiện diện trong hình ảnh.
                  </p>
                  <p>
                    Từ khoảng sân lát gạch đỏ, cổng có nhiều tầng mái đến hàng cột gỗ, cửa gỗ và các gian thờ bên trong, hành trình lần lượt giới thiệu những khu vực đang được tái hiện trong không gian 360°.
                  </p>
                  <p>
                    Thông qua hình ảnh toàn cảnh, thư viện ảnh và các điểm chuyển cảnh, người xem có thể chủ động quan sát từng góc nhìn, nhận biết vị trí các khu vực và tìm hiểu những chi tiết được giới thiệu trong hành trình.
                  </p>
                  <div class="popup-note">
                    <span class="popup-note-rule"></span>
                    <span>Nội dung được biên soạn dựa trên ảnh và dữ liệu hiện có của dự án Virtual Tour 360°.</span>
                  </div>
                </article>
              </div>
              <section class="popup-scene-journey" aria-labelledby="popup-journey-heading">
                <header class="popup-journey-heading">
                  <span class="popup-section-label">HÀNH TRÌNH THAM QUAN</span>
                  <h3 id="popup-journey-heading">Khám phá theo từng khu vực</h3>
                </header>
                <div class="popup-scene-filters" role="group" aria-label="Lọc cảnh theo khu vực"></div>
                <p class="popup-scene-filter-status" role="status" aria-live="polite"></p>
                <div id="popup-scene-list" class="popup-scene-list" role="group" aria-label="Danh sách 18 cảnh theo hành trình tham quan"></div>
              </section>
            </section>

            <section id="popup-panel-map" class="popup-panel popup-map-panel"
              role="tabpanel" aria-labelledby="popup-tab-map" hidden>
              <div class="popup-panel-heading">
                <div>
                  <span class="popup-section-label">KHÔNG GIAN THAM QUAN</span>
                  <h3>Sơ đồ mặt bằng tổng thể</h3>
                </div>
                <div class="popup-map-controls" aria-label="Điều khiển sơ đồ">
                  <button type="button" class="popup-zoom-button"
                    data-zoom="out" aria-label="Thu nhỏ sơ đồ">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12h14"></path>
                    </svg>
                  </button>
                  <span class="popup-map-zoom-value" aria-live="polite">100%</span>
                  <button type="button" class="popup-zoom-button"
                    data-zoom="in" aria-label="Phóng to sơ đồ">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12h14M12 5v14"></path>
                    </svg>
                  </button>
                  <button type="button" class="popup-map-reset">Đặt lại</button>
                </div>
              </div>
              <div class="popup-map-stage">
                <div class="popup-map-canvas">
                  <svg class="popup-site-plan" viewBox="0 0 900 510"
                    role="img" aria-labelledby="site-plan-title site-plan-desc">
                    <title id="site-plan-title">Sơ đồ minh họa khu di tích</title>
                    <desc id="site-plan-desc">
                      Minh họa lối vào, sân trung tâm, nhà tiền tế, chính điện,
                      nhà tả hữu và khuôn viên cây xanh.
                    </desc>
                    <rect class="plan-boundary" x="30" y="28" width="840"
                      height="454" rx="4"></rect>
                    <path class="plan-path" d="M450 482V400M450 322V280"></path>
                    <path class="plan-path plan-path-dashed"
                      d="M450 280V238M450 146V98"></path>
                    <rect class="plan-courtyard" x="275" y="239" width="350"
                      height="82" rx="3"></rect>
                    <rect class="plan-building" x="330" y="158" width="240"
                      height="76" rx="2"></rect>
                    <rect class="plan-building plan-building-main" x="290" y="72"
                      width="320" height="76" rx="2"></rect>
                    <rect class="plan-building plan-building-side" x="112" y="254"
                      width="120" height="54" rx="2"></rect>
                    <rect class="plan-building plan-building-side" x="668" y="254"
                      width="120" height="54" rx="2"></rect>
                    <path class="plan-green" d="M104 120c0-19 15-34 34-34s34 15 34 34v31h-68z"></path>
                    <path class="plan-green" d="M728 120c0-19 15-34 34-34s34 15 34 34v31h-68z"></path>
                    <path class="plan-green" d="M108 374c0-18 14-32 32-32s32 14 32 32v28h-64z"></path>
                    <path class="plan-green" d="M728 374c0-18 14-32 32-32s32 14 32 32v28h-64z"></path>
                    <path class="plan-gate" d="M410 482h80"></path>
                    <text x="450" y="119">CHÍNH ĐIỆN</text>
                    <text x="450" y="202">NHÀ TIỀN TẾ</text>
                    <text x="450" y="284">SÂN TRUNG TÂM</text>
                    <text x="172" y="285">TẢ VU</text>
                    <text x="728" y="285">HỮU VU</text>
                    <text x="450" y="454">LỐI VÀO</text>
                    <text class="plan-caption" x="450" y="514">
                      SƠ ĐỒ MINH HỌA — KHÔNG THEO TỶ LỆ
                    </text>
                  </svg>
                </div>
              </div>
            </section>

            <section id="popup-panel-gallery" class="popup-panel"
              role="tabpanel" aria-labelledby="popup-tab-gallery" hidden>
              <div class="popup-panel-heading popup-gallery-heading">
                <div>
                  <span class="popup-section-label">GÓC NHÌN TƯ LIỆU</span>
                  <h3>Những sắc thái của di tích</h3>
                </div>
                <p>Chọn một khung hình để xem kích thước lớn.</p>
              </div>
              <p class="popup-gallery-status" role="status" aria-live="polite">Đang tải thư viện ảnh…</p>
              <div class="popup-gallery-grid"></div>
            </section>
          </div>

        </section>
        <div class="popup-lightbox" role="dialog" aria-modal="true"
          aria-label="Xem ảnh phóng to" hidden aria-hidden="true">
            <button class="popup-lightbox-close" type="button"
              aria-label="Đóng ảnh">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M6 6l12 12M18 6L6 18"></path>
              </svg>
            </button>
            <button class="popup-lightbox-nav popup-lightbox-prev" type="button"
              aria-label="Ảnh trước">‹</button>
            <figure>
              <img class="popup-lightbox-image" alt="">
              <figcaption class="popup-lightbox-caption"></figcaption>
              <div class="popup-lightbox-counter" aria-live="polite"></div>
            </figure>
            <button class="popup-lightbox-nav popup-lightbox-next" type="button"
              aria-label="Ảnh tiếp theo">›</button>
        </div>
      </div>
    `;

    backdrop = popupContainer.querySelector('.popup-backdrop');
    initializeSceneJourney();

    popupContainer.addEventListener('click', function(event) {
      var target = event.target;
      var tab = target.closest('[role="tab"]');
      var zoomButton = target.closest('[data-zoom]');
      var galleryItem = target.closest('.popup-gallery-item');
      var lightbox = backdrop.querySelector('.popup-lightbox');

      if (target.closest('.popup-launcher')) {
        openTourPopup('intro');
      } else if (target.closest('.popup-lightbox-close')) {
        closeLightbox();
      } else if (target.closest('.popup-lightbox-prev')) {
        navigateLightbox(-1);
      } else if (target.closest('.popup-lightbox-next')) {
        navigateLightbox(1);
      } else if (!lightbox.hidden && target === lightbox) {
        closeLightbox();
      } else if (target === backdrop) {
        closeTourPopup();
      } else if (target.closest('.popup-close')) {
        closeTourPopup();
      } else if (tab) {
        var tabName = tab.getAttribute('data-tab');
        setActiveTab(tabName);
        if (tabName === 'gallery') loadPublicGallery();
      } else if (zoomButton) {
        updateMapZoom(mapZoom + (zoomButton.getAttribute('data-zoom') === 'in' ? 0.2 : -0.2));
      } else if (target.closest('.popup-map-reset')) {
        updateMapZoom(1);
      } else if (galleryItem) {
        showLightbox(galleryItem);
      }
    });

    document.addEventListener('keydown', function(event) {
      if (backdrop.hidden) return;
      var lightbox = backdrop.querySelector('.popup-lightbox');
      if (!lightbox.hidden) {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          closeLightbox();
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          event.stopPropagation();
          navigateLightbox(event.key === 'ArrowLeft' ? -1 : 1);
        }
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        closeTourPopup();
      }
    });

    if (pendingTab) {
      var tabToOpen = pendingTab;
      pendingTab = null;
      openTourPopup(tabToOpen);
    }
  }

  window.openTourPopup = openTourPopup;
  window.addEventListener('open-tour-popup', function(event) {
    var detail = event.detail || {};
    openTourPopup(detail.tab);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializePopup);
  } else {
    initializePopup();
  }
})();
