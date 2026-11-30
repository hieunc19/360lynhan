/**
 * ============================================================================
 * MODULE 4: CONTROLS & UTILITY BAR CONTROLLER
 * Phụ trách: NGƯỜI 4 (Nhánh: feature/module-4-controls)
 * Container DOM: #ui-controls
 * ============================================================================
 * API dùng chung từ lõi Marzipano:
 *   - window.tourViewer : Đối tượng Viewer Marzipano
 *   - window.tourScenes : Mảng các cảnh [{ data, scene, view }]
 *   - window.toggleAutorotate() : Bật/tắt tự động xoay
 *   - window.startAutorotate()  : Bật tự động xoay
 *   - window.stopAutorotate()   : Dừng tự động xoay
 * ============================================================================
 */

(function() {
  'use strict';

  // Khởi tạo module khi toàn bộ DOM đã sẵn sàng
  document.addEventListener('DOMContentLoaded', function() {
    var controlsContainer = document.getElementById('ui-controls');
    if (!controlsContainer) return;

    // TODO [Người 4]: Xây dựng logic thanh công cụ (autorotate, fullscreen, audio, zoom) tại đây
  });
})();
