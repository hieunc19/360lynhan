/**
 * MODULE 4: thanh công cụ điều khiển tour.
 * Kết nối với API Marzipano được index.js đưa lên window.
 * Cấu hình thuyết minh tùy chọn:
 *   window.TOUR_NARRATION_BY_SCENE = { 'scene-id': 'assets/audio/scene-id.mp3' };
 * Nếu cảnh chưa có mục riêng, module dùng TOUR_NARRATION_DEFAULT hoặc tệp dự phòng.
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
    var interfaceButton;
    var toolbar;
    var statusElement;
    var statusTimer = null;
    var narrationEnabled = false;
    var activeAudioSource = '';
    var sceneId = getCurrentSceneId();
    var availability = Object.create(null);
    var narrationMap = window.TOUR_NARRATION_BY_SCENE || {};
    var fallbackNarration = window.TOUR_NARRATION_DEFAULT || 'assets/audio/thuyet-minh.mp3';
    var narrationAudio = new Audio();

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
        '<button class="control-button" id="control-narration" type="button" aria-label="Bật thuyết minh âm thanh" aria-pressed="false" data-tooltip="Bật thuyết minh âm thanh">' +
          '<svg class="icon-off" viewBox="0 0 24 24" stroke-width="1.6" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"></path><path d="m17 9 5 6M22 9l-5 6"></path></svg>' +
          '<svg class="icon-on" viewBox="0 0 24 24" stroke-width="1.6" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4z"></path><path d="M16 9a5 5 0 0 1 0 6M18.5 6.5a9 9 0 0 1 0 11"></path></svg>' +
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
    interfaceButton = document.getElementById('control-ui-toggle');
    statusElement = container.querySelector('.controls-status');

    narrationAudio.preload = 'none';
    narrationAudio.addEventListener('ended', function() {
      narrationEnabled = false;
      activeAudioSource = '';
      setButtonState(narrationButton, false, 'Bật thuyết minh âm thanh');
    });
    narrationAudio.addEventListener('error', function() {
      if (!narrationEnabled) return;
      if (activeAudioSource) availability[activeAudioSource] = false;
      stopNarration();
      showStatus('Không thể phát tệp thuyết minh cho cảnh này.');
    });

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
    narrationButton.addEventListener('click', toggleNarration);
    interfaceButton.addEventListener('click', toggleInterface);
    updateInterfaceButton();
    observeSceneChanges();

    if (sceneId) {
      var initialSource = getNarrationSource(sceneId);
      if (initialSource) probeAudio(initialSource, function() {});
    }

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
      toolbar.classList.toggle('is-minimized', hidden);
      setButtonState(interfaceButton, hidden, 'Ẩn giao diện', 'Hiện giao diện');
    }

    function getCurrentSceneId() {
      var currentScene = document.querySelector('#sceneList .scene.current');
      return currentScene ? currentScene.getAttribute('data-id') : null;
    }

    function getNarrationSource(id) {
      var configured;
      if (Object.prototype.hasOwnProperty.call(narrationMap, id)) {
        configured = narrationMap[id];
        if (configured && typeof configured === 'object') configured = configured.src;
        if (typeof configured !== 'string' || !configured.trim()) return null;
      } else {
        configured = fallbackNarration;
      }
      if (typeof configured !== 'string' || !configured.trim()) return null;
      var link = document.createElement('a');
      link.href = configured;
      return link.href;
    }

    function probeAudio(source, callback) {
      var cached = availability[source];
      if (cached === true || cached === false) {
        callback(cached);
        return;
      }
      if (cached && cached.pending) {
        cached.callbacks.push(callback);
        return;
      }

      var entry = { pending: true, callbacks: [callback] };
      var probeFinished = false;
      availability[source] = entry;
      var finish = function(isAvailable) {
        if (probeFinished) return;
        probeFinished = true;
        availability[source] = !!isAvailable;
        var callbacks = entry.callbacks.slice();
        entry.callbacks.length = 0;
        for (var i = 0; i < callbacks.length; i++) callbacks[i](!!isAvailable);
      };

      // A file:// page cannot make same-origin media requests; report the missing
      // server-side asset quietly instead of letting the browser log a CORS error.
      if (window.location.protocol === 'file:') {
        finish(false);
        return;
      }

      if (typeof window.fetch === 'function') {
        window.fetch(source, { method: 'HEAD', cache: 'no-store' }).then(function(response) {
          if (response.status !== 405 && response.status !== 501) {
            finish(response.ok);
            return;
          }
          // Some static hosts reject HEAD. A one-byte request checks availability
          // without loading the full narration file into memory.
          window.fetch(source, {
            method: 'GET',
            headers: { Range: 'bytes=0-0' },
            cache: 'no-store'
          }).then(function(rangeResponse) {
            if (rangeResponse.body && typeof rangeResponse.body.cancel === 'function') {
              var cancelResult = rangeResponse.body.cancel();
              if (cancelResult && typeof cancelResult.catch === 'function') {
                cancelResult.catch(function() {});
              }
            }
            finish(rangeResponse.ok);
          }, function() {
            finish(false);
          });
        }, function() {
          finish(false);
        });
        return;
      }

      if (window.XMLHttpRequest) {
        try {
          var request = new XMLHttpRequest();
          request.open('HEAD', source, true);
          request.onreadystatechange = function() {
            if (request.readyState !== 4) return;
            if (request.status === 405 || request.status === 501) {
              var rangeRequest = new XMLHttpRequest();
              rangeRequest.open('GET', source, true);
              rangeRequest.setRequestHeader('Range', 'bytes=0-0');
              rangeRequest.onreadystatechange = function() {
                if (rangeRequest.readyState !== 4) return;
                finish(rangeRequest.status >= 200 && rangeRequest.status < 300);
              };
              rangeRequest.onerror = function() { finish(false); };
              rangeRequest.send();
              return;
            }
            finish(request.status >= 200 && request.status < 300);
          };
          request.onerror = function() { finish(false); };
          request.send();
        } catch (error) {
          finish(false);
        }
        return;
      }

      finish(false);
    }

    function toggleNarration() {
      if (narrationEnabled) {
        stopNarration();
        showStatus('Đã tắt thuyết minh âm thanh.');
        return;
      }
      if (!sceneId) {
        showStatus('Chưa xác định được cảnh để phát thuyết minh.');
        return;
      }
      var source = getNarrationSource(sceneId);
      if (!source) {
        showStatus('Cảnh này chưa có tệp thuyết minh.');
        return;
      }

      narrationEnabled = true;
      setButtonState(narrationButton, true, 'Bật thuyết minh âm thanh', 'Tắt thuyết minh âm thanh');
      probeAudio(source, function(isAvailable) {
        if (!narrationEnabled || source !== getNarrationSource(sceneId)) return;
        if (!isAvailable) {
          stopNarration();
          showStatus('Chưa có tệp thuyết minh cho cảnh này.');
          return;
        }
        playNarration(source);
      });
    }

    function playNarration(source) {
      activeAudioSource = source;
      narrationAudio.pause();
      narrationAudio.src = source;
      narrationAudio.load();
      var playResult;
      try {
        playResult = narrationAudio.play();
      } catch (error) {
        handlePlayBlocked();
        return;
      }
      if (playResult && typeof playResult.then === 'function') {
        playResult.then(function() {}, handlePlayBlocked);
      }
    }

    function handlePlayBlocked() {
      if (!narrationEnabled) return;
      stopNarration();
      showStatus('Trình duyệt chưa cho phép phát. Nhấn nút thuyết minh để thử lại.');
    }

    function stopNarration() {
      narrationEnabled = false;
      activeAudioSource = '';
      narrationAudio.pause();
      narrationAudio.removeAttribute('src');
      narrationAudio.load();
      setButtonState(narrationButton, false, 'Bật thuyết minh âm thanh', 'Tắt thuyết minh âm thanh');
    }

    function observeSceneChanges() {
      var sceneList = document.getElementById('sceneList');
      if (!sceneList || !window.MutationObserver) return;
      var observer = new MutationObserver(function() {
        var nextSceneId = getCurrentSceneId();
        if (!nextSceneId || nextSceneId === sceneId) return;
        sceneId = nextSceneId;
        narrationAudio.pause();
        narrationAudio.removeAttribute('src');
        narrationAudio.load();
        activeAudioSource = '';
        var source = getNarrationSource(sceneId);
        if (!source) {
          if (narrationEnabled) {
            stopNarration();
            showStatus('Cảnh này chưa có tệp thuyết minh.');
          }
          return;
        }
        probeAudio(source, function(isAvailable) {
          if (sceneId !== nextSceneId) return;
          if (!isAvailable && narrationEnabled) {
            stopNarration();
            showStatus('Chưa có tệp thuyết minh cho cảnh này.');
          } else if (isAvailable && narrationEnabled) {
            playNarration(source);
          }
        });
      });
      observer.observe(sceneList, { attributes: true, attributeFilter: ['class'], subtree: true });
    }
  });
})();
