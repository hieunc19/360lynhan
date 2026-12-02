/**
 * MODULE 4: thanh công cụ điều khiển tour.
 * Kết nối với API Marzipano được index.js đưa lên window.
 */
(function() {
  'use strict';

  function ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  }

  ready(function() {
    var container = document.getElementById('ui-controls');
    if (!container || container.getAttribute('data-controls-ready') === 'true') return;
    container.setAttribute('data-controls-ready', 'true');

    var rotateButton;
    var fullscreenButton;
    var narrationButton;
    var scenesButton;
    var interfaceButton;
    var toolbar;
    var statusElement;
    var statusTimer = null;

    container.innerHTML =
      '<div class="controls-toolbar" role="group" aria-label="Điều khiển tham quan">' +
        '<button class="control-button" id="control-autorotate" type="button" aria-label="Bật tự động xoay" aria-pressed="false" data-tooltip="Bật tự động xoay">' +
          '<svg class="icon-off" viewBox="0 0 24 24" stroke-width="1.6" aria-hidden="true"><path d="M20.2 8.8A8.5 8.5 0 0 0 5.1 6.2L3.5 8"></path><path d="M3.5 4.5V8h3.6"></path><path d="M3.8 15.2a8.5 8.5 0 0 0 15.1 2.6l1.6-1.8"></path><path d="M20.5 19.5V16h-3.6"></path><path d="m10 8 5.5 4-5.5 4z"></path></svg>' +
          '<svg class="icon-on" viewBox="0 0 24 24" stroke-width="1.6" aria-hidden="true"><path d="M20.2 8.8A8.5 8.5 0 0 0 5.1 6.2L3.5 8"></path><path d="M3.5 4.5V8h3.6"></path><path d="M3.8 15.2a8.5 8.5 0 0 0 15.1 2.6l1.6-1.8"></path><path d="M20.5 19.5V16h-3.6"></path><path d="M9 9v6M15 9v6"></path></svg>' +
        '</button>' +
        '<button class="control-button" id="control-fullscreen" type="button" aria-label="Bật toàn màn hình" aria-pressed="false" data-tooltip="Bật toàn màn hình">' +
          '<svg class="icon-off" viewBox="0 0 24 24" stroke-width="1.6" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5"></path></svg>' +
          '<svg class="icon-on" viewBox="0 0 24 24" stroke-width="1.6" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M4 15h5v5M20 15h-5v5"></path></svg>' +
        '</button>' +
        '<button class="control-button" id="control-narration" type="button" aria-label="Mở thuyết minh di sản" aria-expanded="false" aria-controls="tour-narration" data-tooltip="Mở thuyết minh di sản">' +
          '<svg viewBox="0 0 24 24" stroke-width="1.6" aria-hidden="true" focusable="false"><path d="M4 14v-2a8 8 0 0 1 16 0v2"></path><rect x="4" y="12" width="4" height="7" rx="2"></rect><rect x="16" y="12" width="4" height="7" rx="2"></rect></svg>' +
        '</button>' +
        '<button class="control-button" id="control-scenes" type="button" aria-label="Ẩn danh sách cảnh" aria-controls="scene-carousel" aria-pressed="true" data-tooltip="Danh sách cảnh">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="5" width="16" height="14" rx="2"></rect><path d="M8 9h8M8 12h8M8 15h5"></path></svg>' +
        '</button>' +
        '<button class="control-button" id="control-ui-toggle" type="button" aria-label="Ẩn giao diện" aria-pressed="false" data-tooltip="Ẩn giao diện">' +
          '<svg class="icon-off" viewBox="0 0 24 24" stroke-width="1.6" aria-hidden="true"><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6z"></path><circle cx="12" cy="12" r="2.7"></circle><path d="m4 4 16 16"></path></svg>' +
          '<svg class="icon-on" viewBox="0 0 24 24" stroke-width="1.6" aria-hidden="true"><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6z"></path><circle cx="12" cy="12" r="2.7"></circle></svg>' +
        '</button>' +
      '</div>' +
      '<div class="controls-status" role="status" aria-live="polite"></div>';

    toolbar = container.querySelector('.controls-toolbar');
    rotateButton = document.getElementById('control-autorotate');
    fullscreenButton = document.getElementById('control-fullscreen');
    narrationButton = document.getElementById('control-narration');
    scenesButton = document.getElementById('control-scenes');
    interfaceButton = document.getElementById('control-ui-toggle');
    statusElement = container.querySelector('.controls-status');

    var legacyRotateButton = document.getElementById('autorotateToggle');
    setButtonState(
      rotateButton,
      !!(legacyRotateButton && legacyRotateButton.classList.contains('enabled')),
      'Bật tự động xoay',
      'Tắt tự động xoay'
    );

    rotateButton.addEventListener('click', function() {
      if (typeof window.toggleAutorotate !== 'function') {
        showStatus('Điều khiển tự xoay hiện chưa sẵn sàng.');
        return;
      }
      window.toggleAutorotate();
      var enabled = !!(legacyRotateButton && legacyRotateButton.classList.contains('enabled'));
      setButtonState(rotateButton, enabled, 'Bật tự động xoay', 'Tắt tự động xoay');
    });

    setupFullscreen();
    var closeNarration = setupNarration(container, narrationButton, showStatus);
    scenesButton.addEventListener('click', function() {
      window.dispatchEvent(new CustomEvent('toggle-scene-carousel'));
    });
    window.addEventListener('scene-carousel-state', function(event) {
      var isOpen = !!(event.detail && event.detail.open);
      setButtonState(scenesButton, isOpen, 'Hiện danh sách cảnh', 'Ẩn danh sách cảnh');
    });
    interfaceButton.addEventListener('click', toggleInterface);
    updateInterfaceButton();

    function setButtonState(button, enabled, offLabel, onLabel) {
      button.classList.toggle('is-active', enabled);
      button.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      var label = enabled ? (onLabel || offLabel) : offLabel;
      button.setAttribute('aria-label', label);
      button.setAttribute('data-tooltip', label);
    }

    function showStatus(message) {
      if (!statusElement) return;
      if (statusTimer) window.clearTimeout(statusTimer);
      statusElement.textContent = message;
      statusElement.classList.add('is-visible');
      statusTimer = window.setTimeout(function() {
        statusElement.classList.remove('is-visible');
      }, 4200);
    }

    function setupFullscreen() {
      var root = document.documentElement;
      var requestMethod = root.requestFullscreen || root.webkitRequestFullscreen ||
        root.mozRequestFullScreen || root.msRequestFullscreen;
      var exitMethod = document.exitFullscreen || document.webkitExitFullscreen ||
        document.mozCancelFullScreen || document.msExitFullscreen;

      function isFullscreen() {
        return !!(document.fullscreenElement || document.webkitFullscreenElement ||
          document.mozFullScreenElement || document.msFullscreenElement);
      }

      function syncFullscreen() {
        var enabled = isFullscreen();
        setButtonState(fullscreenButton, enabled, 'Bật toàn màn hình', 'Thoát toàn màn hình');
      }

      if (!requestMethod || !exitMethod) {
        fullscreenButton.disabled = true;
        fullscreenButton.setAttribute('aria-disabled', 'true');
        syncFullscreen();
        fullscreenButton.setAttribute('data-tooltip', 'Toàn màn hình không được hỗ trợ');
        return;
      }

      fullscreenButton.addEventListener('click', function() {
        var result;
        try {
          result = isFullscreen() ? exitMethod.call(document) : requestMethod.call(root);
        } catch (error) {
          showStatus('Không thể đổi chế độ toàn màn hình trên trình duyệt này.');
          syncFullscreen();
          return;
        }
        if (result && typeof result.then === 'function') {
          result.then(syncFullscreen, function() {
            syncFullscreen();
            showStatus('Trình duyệt chưa cho phép đổi chế độ toàn màn hình.');
          });
        } else {
          window.setTimeout(syncFullscreen, 0);
        }
      });

      document.addEventListener('fullscreenchange', syncFullscreen);
      document.addEventListener('webkitfullscreenchange', syncFullscreen);
      document.addEventListener('mozfullscreenchange', syncFullscreen);
      document.addEventListener('MSFullscreenChange', syncFullscreen);
      syncFullscreen();
    }

    function toggleInterface() {
      document.body.classList.toggle('controls-ui-hidden');
      updateInterfaceButton();
    }

    function updateInterfaceButton() {
      var hidden = document.body.classList.contains('controls-ui-hidden');
      if (hidden) closeNarration();
      toolbar.classList.toggle('is-minimized', hidden);
      setButtonState(interfaceButton, hidden, 'Ẩn giao diện', 'Hiện giao diện');
    }

  });

  function setupNarration(container, launcher, showStatus) {
    var player = window.tourNarration;
    if (!player) {
      launcher.addEventListener('click', function() {
        showStatus('Thuyết minh hiện chưa sẵn sàng.');
      });
      return function() {};
    }

    container.insertAdjacentHTML('beforeend', `
      <section class="narration-panel" id="tour-narration" lang="vi" aria-labelledby="narration-heading" hidden>
        <header class="narration-header">
          <h2 id="narration-heading">Thuyết minh di sản</h2>
          <button class="narration-close" type="button" aria-label="Thu gọn thuyết minh">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18"/></svg>
          </button>
        </header>

        <h3 class="narration-title"></h3>
        <p class="narration-group"></p>
        <div class="narration-transport" role="group" aria-label="Điều khiển thuyết minh">
          <button class="narration-play" type="button">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path class="narration-play-icon" d="m8 5 12 7-12 7z"/>
              <path class="narration-pause-icon" d="M9 6v12m6-12v12" hidden/>
            </svg>
            <span>Phát</span>
          </button>
          <button class="narration-stop" type="button" aria-label="Dừng">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>
            <span>Dừng</span>
          </button>
          <button class="narration-replay" type="button" aria-label="Phát lại từ đầu">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 11a8 8 0 1 1 2 6M4 6v5h5"/></svg>
            <span>Phát lại</span>
          </button>
        </div>

        <div class="narration-timeline" hidden>
          <input class="narration-seek" type="range" min="0" max="0" step="any" value="0" aria-label="Vị trí phát">
          <span class="narration-time"></span>
        </div>
        <p class="narration-estimate" hidden></p>
        <div class="narration-notice" role="status" aria-atomic="true">
          <p class="narration-status"></p>
          <p class="narration-message" hidden></p>
        </div>

        <div class="narration-settings">
          <label for="narration-volume">Âm lượng</label>
          <input id="narration-volume" type="range" min="0" max="1" step="0.05" value="1">
          <label for="narration-rate">Tốc độ đọc</label>
          <select id="narration-rate">
            <option value="0.5">0,5×</option><option value="0.75">0,75×</option>
            <option value="1" selected>1×</option><option value="1.25">1,25×</option>
            <option value="1.5">1,5×</option><option value="2">2×</option>
          </select>
          <label class="narration-autoplay"><input type="checkbox"> Tự đọc khi chuyển cảnh</label>
        </div>

        <details class="narration-transcript">
          <summary>Lời thuyết minh</summary>
          <p></p>
        </details>
      </section>
    `);

    var panel = container.querySelector('.narration-panel');
    var close = panel.querySelector('.narration-close');
    var title = panel.querySelector('.narration-title');
    var group = panel.querySelector('.narration-group');
    var play = panel.querySelector('.narration-play');
    var playText = play.querySelector('span');
    var playIcon = play.querySelector('.narration-play-icon');
    var pauseIcon = play.querySelector('.narration-pause-icon');
    var stop = panel.querySelector('.narration-stop');
    var replay = panel.querySelector('.narration-replay');
    var timeline = panel.querySelector('.narration-timeline');
    var seek = panel.querySelector('.narration-seek');
    var time = panel.querySelector('.narration-time');
    var estimate = panel.querySelector('.narration-estimate');
    var status = panel.querySelector('.narration-status');
    var message = panel.querySelector('.narration-message');
    var volume = panel.querySelector('#narration-volume');
    var rate = panel.querySelector('#narration-rate');
    var autoplay = panel.querySelector('.narration-autoplay input');
    var script = panel.querySelector('.narration-transcript p');
    var menu = document.getElementById('ui-menu');
    var narrow = window.matchMedia('(max-width: 760px), (max-height: 500px)');
    var stateLabels = {
      ready: 'Sẵn sàng',
      loading: 'Đang tải',
      playing: 'Đang phát',
      paused: 'Tạm dừng',
      ended: 'Đã kết thúc',
      stopped: 'Đã dừng',
      error: 'Không thể phát'
    };

    function setOpen(open, restoreFocus) {
      if (open && narrow.matches && menu && menu.dataset.open === 'true') {
        menu.querySelector('.tour-menu-toggle').click();
      }

      panel.hidden = !open;
      launcher.classList.toggle('is-active', open);
      launcher.setAttribute('aria-expanded', String(open));
      var label = open ? 'Thu gọn thuyết minh' : 'Mở thuyết minh di sản';
      launcher.setAttribute('aria-label', label);
      launcher.setAttribute('data-tooltip', label);
      if (open) close.focus({ preventScroll: true });
      if (!open && restoreFocus) launcher.focus({ preventScroll: true });
    }

    function closeIfMenuOpen() {
      if (panel.hidden || !narrow.matches || menu.dataset.open !== 'true') return;
      if (panel.contains(document.activeElement)) {
        menu.querySelector('.tour-menu-toggle').focus({ preventScroll: true });
      }
      setOpen(false);
    }

    function setText(element, text) {
      if (element.textContent !== text) element.textContent = text;
    }

    function formatTime(seconds) {
      var rounded = Math.floor(seconds || 0);
      var remainder = rounded % 60;
      return Math.floor(rounded / 60) + ':' + (remainder < 10 ? '0' : '') + remainder;
    }

    function render(state) {
      var entry = player.getCurrent();
      var isActive = state.status === 'playing' || state.status === 'loading';
      var isPaused = state.status === 'paused';
      var durationKnown = Number.isFinite(state.duration) && state.duration > 0;
      setText(title, entry ? entry.title : 'Cảnh hiện tại');
      setText(group, entry ? entry.group : '');
      setText(script, entry ? entry.script : 'Chưa có lời thuyết minh cho cảnh này.');
      setText(playText, isActive ? 'Tạm dừng' : isPaused ? 'Tiếp tục' : 'Phát');
      playIcon.toggleAttribute('hidden', isActive);
      pauseIcon.toggleAttribute('hidden', !isActive);
      play.disabled = !entry;
      if (!isActive && !isPaused && document.activeElement === stop) play.focus({ preventScroll: true });
      stop.disabled = !isActive && !isPaused;
      replay.disabled = !entry;
      setText(status, stateLabels[state.status]);
      status.dataset.state = state.status;
      var notice = state.error || state.message || '';
      setText(message, notice);
      message.hidden = !notice;

      timeline.hidden = state.mode !== 'mp3' || !durationKnown;
      if (!timeline.hidden) {
        seek.max = state.duration;
        seek.value = state.currentTime;
        seek.disabled = !state.seekable;
        seek.setAttribute('aria-valuetext', formatTime(state.currentTime));
        setText(time, formatTime(state.currentTime) + ' / ' + formatTime(state.duration));
      }
      estimate.hidden = state.mode !== 'tts' || !durationKnown;
      if (!estimate.hidden) setText(estimate, 'Giọng đọc tiếng Việt · Khoảng ' + formatTime(state.duration));

      volume.value = state.volume;
      volume.setAttribute('aria-valuetext', Math.round(state.volume * 100) + '%');
      var rateValue = String(state.rate);
      if (!Array.from(rate.options).some(function(option) { return option.value === rateValue; })) {
        rate.add(new Option(rateValue.replace('.', ',') + '×', rateValue));
      }
      rate.value = rateValue;
      autoplay.checked = state.autoPlay;
    }

    launcher.addEventListener('click', function() { setOpen(panel.hidden); });
    close.addEventListener('click', function() { setOpen(false, true); });
    panel.addEventListener('keydown', function(event) {
      if (event.key === 'Escape' && !document.body.classList.contains('popup-open')) {
        event.preventDefault();
        setOpen(false, true);
      }
    });

    if (menu && window.MutationObserver) {
      new MutationObserver(closeIfMenuOpen).observe(menu, { attributes: true, attributeFilter: ['data-open'] });
      narrow.addEventListener('change', closeIfMenuOpen);
    }

    play.addEventListener('click', function() {
      var status = player.getState().status;
      if (status === 'playing' || status === 'loading') player.pause();
      else if (status === 'paused') player.resume();
      else player.play();
    });
    stop.addEventListener('click', player.stop);
    replay.addEventListener('click', player.replay);
    volume.addEventListener('input', function() { player.setVolume(Number(volume.value)); });
    rate.addEventListener('change', function() { player.setRate(Number(rate.value)); });
    autoplay.addEventListener('change', function() { player.setAutoPlay(autoplay.checked); });
    seek.addEventListener('input', function() { player.seek(Number(seek.value)); });

    window.addEventListener('tourNarrationChange', function(event) { render(event.detail); });
    render(player.getState());
    return function() { setOpen(false); };
  }
})();
