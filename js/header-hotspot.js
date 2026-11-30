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

(function() {
  'use strict';

  // Khởi tạo module khi toàn bộ DOM đã sẵn sàng
  document.addEventListener('DOMContentLoaded', function() {
    var headerContainer = document.getElementById('ui-header');
    if (!headerContainer) return;

    // TODO [Người 1]: Xây dựng logic render header và quản lý hotspot tại đây
  });
})();
