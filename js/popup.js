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
    var lightbox = backdrop.querySelector('.popup-lightbox');
    lightbox.hidden = true;
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.querySelector('.popup-lightbox-image').removeAttribute('src');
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

  function showLightbox(imageSrc, imageAlt) {
    var lightbox = backdrop.querySelector('.popup-lightbox');
    var image = lightbox.querySelector('.popup-lightbox-image');
    image.src = imageSrc;
    image.alt = imageAlt;
    lightbox.hidden = false;
    lightbox.setAttribute('aria-hidden', 'false');
    lightbox.querySelector('.popup-lightbox-close').focus();
  }

  function updateMapZoom(nextZoom) {
    var stage = backdrop.querySelector('.popup-map-stage');
    var canvas = backdrop.querySelector('.popup-map-canvas');
    mapZoom = Math.max(0.8, Math.min(2, nextZoom));
    canvas.style.width = Math.min(860, stage.clientWidth) * mapZoom + 'px';
    backdrop.querySelector('.popup-map-zoom-value').textContent =
      Math.round(mapZoom * 100) + '%';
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
              <div class="popup-intro-layout">
                <article class="popup-article">
                  <span class="popup-section-label">DI SẢN & KIẾN TRÚC</span>
                  <h3>Gìn giữ dấu ấn qua từng nếp nhà</h3>
                  <p>
                    Khu di tích Lý Nhân là một không gian văn hóa được bồi đắp
                    qua nhiều thế hệ, nơi cảnh quan, kiến trúc và sinh hoạt
                    cộng đồng cùng tạo nên bản sắc riêng của vùng đất.
                  </p>
                  <p>
                    Từ cổng vào, sân rộng đến những công trình mái ngói và
                    không gian thờ tự, tổng thể được sắp đặt hài hòa với cảnh
                    quan xung quanh. Các chi tiết gỗ, đường nét chạm khắc và
                    tỷ lệ kiến trúc gợi nhắc kỹ nghệ thủ công truyền thống.
                  </p>
                  <p>
                    Hành trình tham quan mở ra cơ hội tìm hiểu lịch sử địa
                    phương, trân trọng giá trị di sản và kết nối với đời sống
                    văn hóa đang tiếp nối hôm nay.
                  </p>
                  <div class="popup-note">
                    <span class="popup-note-rule"></span>
                    <span>Tư liệu giới thiệu khái quát về quần thể di tích.</span>
                  </div>
                </article>
                <figure class="popup-feature-image">
                  <img src="tiles/1-01_toancanh/preview.jpg"
                    alt="Toàn cảnh khu di tích nhìn từ trên cao">
                  <figcaption>
                    <span>01</span>
                    Toàn cảnh không gian di tích
                  </figcaption>
                </figure>
              </div>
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
              <div class="popup-gallery-grid">
                <button class="popup-gallery-item" type="button"
                  data-image="tiles/1-01_toancanh/preview.jpg"
                  data-caption="Toàn cảnh khu di tích">
                  <img src="tiles/1-01_toancanh/preview.jpg"
                    alt="Toàn cảnh khu di tích" loading="lazy">
                  <span>Toàn cảnh khu di tích</span>
                </button>
                <button class="popup-gallery-item" type="button"
                  data-image="tiles/0-01_congvao/preview.jpg"
                  data-caption="Cổng vào khu di tích">
                  <img src="tiles/0-01_congvao/preview.jpg"
                    alt="Cổng vào khu di tích" loading="lazy">
                  <span>Cổng vào</span>
                </button>
                <button class="popup-gallery-item" type="button"
                  data-image="tiles/4-04_san/preview.jpg"
                  data-caption="Không gian sân di tích">
                  <img src="tiles/4-04_san/preview.jpg"
                    alt="Không gian sân di tích" loading="lazy">
                  <span>Không gian sân</span>
                </button>
                <button class="popup-gallery-item" type="button"
                  data-image="tiles/8-08_cong/preview.jpg"
                  data-caption="Chi tiết cổng và kiến trúc">
                  <img src="tiles/8-08_cong/preview.jpg"
                    alt="Chi tiết cổng và kiến trúc" loading="lazy">
                  <span>Nét kiến trúc</span>
                </button>
                <button class="popup-gallery-item" type="button"
                  data-image="tiles/11-11_bentrong/preview.jpg"
                  data-caption="Không gian bên trong di tích">
                  <img src="tiles/11-11_bentrong/preview.jpg"
                    alt="Không gian bên trong di tích" loading="lazy">
                  <span>Không gian bên trong</span>
                </button>
                <button class="popup-gallery-item" type="button"
                  data-image="tiles/7-07_san/preview.jpg"
                  data-caption="Góc nhìn từ sân di tích">
                  <img src="tiles/7-07_san/preview.jpg"
                    alt="Góc nhìn từ sân di tích" loading="lazy">
                  <span>Góc nhìn sân di tích</span>
                </button>
              </div>
            </section>
          </div>

          <div class="popup-lightbox" hidden aria-hidden="true">
            <button class="popup-lightbox-close" type="button"
              aria-label="Đóng ảnh">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M6 6l12 12M18 6L6 18"></path>
              </svg>
            </button>
            <figure>
              <img class="popup-lightbox-image" alt="">
              <figcaption class="popup-lightbox-caption"></figcaption>
            </figure>
          </div>
        </section>
      </div>
    `;

    backdrop = popupContainer.querySelector('.popup-backdrop');

    popupContainer.addEventListener('click', function(event) {
      var target = event.target;
      var tab = target.closest('[role="tab"]');
      var zoomButton = target.closest('[data-zoom]');
      var galleryItem = target.closest('.popup-gallery-item');
      var lightbox = backdrop.querySelector('.popup-lightbox');

      if (target.closest('.popup-launcher')) {
        openTourPopup('intro');
      } else if (target === backdrop) {
        closeTourPopup();
      } else if (target.closest('.popup-close')) {
        closeTourPopup();
      } else if (target.closest('.popup-lightbox-close')) {
        closeLightbox();
      } else if (!lightbox.hidden && target === lightbox) {
        closeLightbox();
      } else if (tab) {
        setActiveTab(tab.getAttribute('data-tab'));
      } else if (zoomButton) {
        updateMapZoom(mapZoom + (zoomButton.getAttribute('data-zoom') === 'in' ? 0.2 : -0.2));
      } else if (target.closest('.popup-map-reset')) {
        updateMapZoom(1);
      } else if (galleryItem) {
        var image = galleryItem.querySelector('img');
        showLightbox(galleryItem.getAttribute('data-image'), image.alt);
        backdrop.querySelector('.popup-lightbox-caption').textContent =
          galleryItem.getAttribute('data-caption');
      }
    });

    document.addEventListener('keydown', function(event) {
      if (backdrop.hidden) return;
      if (event.key === 'Escape') {
        if (!backdrop.querySelector('.popup-lightbox').hidden) {
          closeLightbox();
        } else {
          closeTourPopup();
        }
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
