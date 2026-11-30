/**
 * ============================================================================
 * MODULE 2: MENU & SCENE LIST CONTROLLER
 * Phụ trách: NGƯỜI 2 (Nhánh: feature/module-2-menu)
 * Container DOM: #ui-menu
 * ============================================================================
 * API dùng chung từ lõi Marzipano:
 *   - window.tourViewer : Đối tượng Viewer Marzipano
 *   - window.tourScenes : Mảng các cảnh [{ data, scene, view }]
 *   - window.switchScene(scene) : Hàm chuyển đến cảnh mong muốn
 *   - window.findSceneById(id) : Tìm đối tượng scene theo id
 * ============================================================================
 */

(function() {
  'use strict';

  // Khởi tạo module khi toàn bộ DOM đã sẵn sàng
  document.addEventListener('DOMContentLoaded', function() {
    var menuContainer = document.getElementById('ui-menu');
    if (!menuContainer) return;

    // TODO [Người 2]: Xây dựng logic hiển thị danh sách cảnh, thumbnail menu tại đây
  });
})();
