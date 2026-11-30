  /**
 * ============================================================================
 * MODULE 1: HEADER & HOTSPOT CONTROLLER
 * Phụ trách: NGƯỜI 1 (Nhánh: feature/module-1-header-hotspot)
 * Container DOM: #ui-header
 * ============================================================================
 * API dùng chung từ lõi Marzipano:
 *   - window.tourViewer : Đối tượng Viewer Marzipano
 *   - window.tourScenes : Mảng các cảnh hiện tại [{ data, scene, view }]
 *   - window.switchScene(scene) : Hàm chuyển cảnh
 * ============================================================================
 */

(function () {
  'use strict';

  var SITE_TITLE = 'Di tích Lịch sử Văn hóa Lý Nhân';

  // =========================================================================
  // 1. Khởi tạo thanh tiêu đề
  // =========================================================================

  function initHeader() {
    var container = document.getElementById('ui-header');
    if (!container) return;

    // Tạo wrapper có nền mờ
    var wrapper = document.createElement('div');
    wrapper.className = 'header-wrapper';

    // Tên di tích (tĩnh)
    var siteEl = document.createElement('span');
    siteEl.className = 'header-site-title';
    siteEl.textContent = SITE_TITLE;

    // Tên cảnh đang xem (động, cập nhật khi đổi cảnh)
    var sceneEl = document.createElement('span');
    sceneEl.className = 'header-scene-name';
    sceneEl.id = 'header-scene-name-display';
    // Giá trị ban đầu lấy từ titleBar của Marzipano
    var titleBarEl = document.querySelector('#titleBar .sceneName');
    if (titleBarEl) {
      sceneEl.textContent = titleBarEl.textContent || '';
    }

    wrapper.appendChild(siteEl);
    wrapper.appendChild(sceneEl);
    container.appendChild(wrapper);
  }

  // =========================================================================
  // 2. Lắng nghe sự kiện đổi cảnh để cập nhật tên cảnh trong header
  //    Dùng MutationObserver theo dõi #titleBar .sceneName (nguồn tin cậy)
  // =========================================================================

  function initSceneNameObserver() {
    var titleBarEl = document.querySelector('#titleBar .sceneName');
    var headerSceneEl = document.getElementById('header-scene-name-display');
    if (!titleBarEl || !headerSceneEl) return;

    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        var newName = titleBarEl.textContent || '';
        if (headerSceneEl.textContent === newName) return;

        // Fade out → cập nhật → fade in
        headerSceneEl.classList.add('is-changing');
        setTimeout(function () {
          headerSceneEl.textContent = newName;
          headerSceneEl.classList.remove('is-changing');
        }, 200); // khớp với transition opacity 0.25s trong CSS
      });
    });

    observer.observe(titleBarEl, {
      childList: true,
      characterData: true,
      subtree: true
    });
  }

  // =========================================================================
  // 3. Khởi chạy sau khi DOM và lõi Marzipano đã sẵn sàng
  //    index.js chạy đồng bộ trước script này, nên DOM đã có đủ.
  // =========================================================================

  function init() {
    initHeader();
    initSceneNameObserver();
  }

  // Chạy ngay vì script được nhúng cuối body, sau index.js
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
