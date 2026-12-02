(function() {
  'use strict';

  function ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback, { once: true });
    } else {
      callback();
    }
  }

  ready(function() {
    var carousel = document.getElementById('scene-carousel');
    var viewport = carousel && carousel.querySelector('.scene-carousel-viewport');
    var track = carousel && carousel.querySelector('.scene-carousel-track');
    var viewer = window.tourViewer;
    var scenes = Array.isArray(window.tourScenes) ? window.tourScenes : [];
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var sceneById = new Map();
    var cardById = new Map();
    var activeSceneId = null;
    var dragStartX = 0;
    var dragScrollLeft = 0;
    var isDragging = false;
    var hasDragged = false;

    if (!carousel || !viewport || !track || !viewer || !scenes.length) return;

    scenes.forEach(function(scene) {
      if (scene && scene.data && typeof scene.data.id === 'string') {
        sceneById.set(scene.data.id, scene);
      }
    });

    var dataScenes = Array.isArray(window.APP_DATA && window.APP_DATA.scenes)
      ? window.APP_DATA.scenes
      : scenes.map(function(scene) { return scene.data; });
    var dataById = new Map(dataScenes.map(function(data) { return [data.id, data]; }));
    var menuSceneButtons = Array.prototype.slice.call(
      document.querySelectorAll('#tour-menu-scene-list .tour-menu-item[data-scene-id]')
    );
    var orderedScenes = menuSceneButtons.length
      ? menuSceneButtons.map(function(button) {
          var data = dataById.get(button.dataset.sceneId);
          var label = button.querySelector('.tour-menu-scene-name');
          return data ? { data: data, name: label ? label.textContent : data.name } : null;
        }).filter(Boolean)
      : dataScenes.map(function(data) { return { data: data, name: data.name }; });
    var fragment = document.createDocumentFragment();

    orderedScenes.forEach(function(entry) {
      var data = entry.data;
      if (!data || !sceneById.has(data.id) || cardById.has(data.id)) return;

      var card = document.createElement('button');
      card.className = 'scene-carousel-card';
      card.type = 'button';
      card.dataset.sceneId = data.id;
      card.setAttribute('aria-label', entry.name);

      var image = document.createElement('img');
      image.className = 'scene-carousel-image';
      image.src = 'tiles/' + encodeURIComponent(data.id) + '/preview.jpg';
      image.alt = '';
      image.loading = 'lazy';
      image.addEventListener('error', function() {
        image.hidden = true;
        card.classList.add('scene-carousel-card-no-image');
      }, { once: true });

      var name = document.createElement('span');
      name.className = 'scene-carousel-name';
      name.textContent = entry.name;

      card.appendChild(image);
      card.appendChild(name);
      fragment.appendChild(card);
      cardById.set(data.id, card);
    });

    track.appendChild(fragment);

    function setOpen(open) {
      carousel.dataset.open = String(open);
      carousel.setAttribute('aria-hidden', String(!open));
      carousel.toggleAttribute('inert', !open);
      if (open) {
        scrollActiveCard();
      } else if (carousel.contains(document.activeElement)) {
        document.getElementById('control-scenes')?.focus({ preventScroll: true });
      }
      window.dispatchEvent(new CustomEvent('scene-carousel-state', {
        detail: { open: open }
      }));
    }

    function scrollActiveCard() {
      var card = cardById.get(activeSceneId);
      if (!card || carousel.dataset.open !== 'true') return;

      card.scrollIntoView({
        behavior: reducedMotion.matches ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }

    function syncActiveScene() {
      var current = viewer.scene();
      var entry = scenes.find(function(scene) { return scene.scene === current; });
      var nextId = entry && entry.data.id;
      if (!nextId || nextId === activeSceneId) return;

      var previousCard = cardById.get(activeSceneId);
      if (previousCard) {
        previousCard.classList.remove('is-active');
        previousCard.removeAttribute('aria-current');
      }

      activeSceneId = nextId;
      var activeCard = cardById.get(activeSceneId);
      if (activeCard) {
        activeCard.classList.add('is-active');
        activeCard.setAttribute('aria-current', 'location');
        scrollActiveCard();
      }
    }

    function scrollByPage(direction) {
      viewport.scrollBy({
        left: direction * Math.max(viewport.clientWidth * 0.8, 180),
        behavior: reducedMotion.matches ? 'auto' : 'smooth'
      });
    }

    carousel.querySelector('.scene-carousel-previous').addEventListener('click', function() {
      scrollByPage(-1);
    });
    carousel.querySelector('.scene-carousel-next').addEventListener('click', function() {
      scrollByPage(1);
    });
    carousel.querySelector('.scene-carousel-close').addEventListener('click', function() {
      setOpen(false);
    });

    track.addEventListener('click', function(event) {
      var card = event.target.closest('.scene-carousel-card');
      if (!card || hasDragged) {
        hasDragged = false;
        return;
      }

      var scene = sceneById.get(card.dataset.sceneId);
      if (scene && scene.scene !== viewer.scene()) window.switchScene(scene);
    });

    viewport.addEventListener('wheel', function(event) {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      viewport.scrollLeft += event.deltaY;
      event.preventDefault();
    }, { passive: false });

    viewport.addEventListener('pointerdown', function(event) {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      isDragging = true;
      hasDragged = false;
      dragStartX = event.clientX;
      dragScrollLeft = viewport.scrollLeft;
      viewport.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', function(event) {
      if (!isDragging) return;
      var distance = event.clientX - dragStartX;
      if (Math.abs(distance) > 4) hasDragged = true;
      viewport.scrollLeft = dragScrollLeft - distance;
    });

    window.addEventListener('pointerup', function() {
      if (!isDragging) return;
      isDragging = false;
      viewport.classList.remove('is-dragging');
      if (hasDragged) {
        window.setTimeout(function() { hasDragged = false; }, 0);
      }
    });

    window.addEventListener('pointercancel', function() {
      isDragging = false;
      viewport.classList.remove('is-dragging');
    });

    window.addEventListener('toggle-scene-carousel', function() {
      setOpen(carousel.dataset.open !== 'true');
    });
    window.addEventListener('scene-carousel-open', function() {
      setOpen(true);
    });
    window.addEventListener('scene-carousel-close', function() {
      setOpen(false);
    });

    if (typeof viewer.addEventListener === 'function') {
      viewer.addEventListener('sceneChange', syncActiveScene);
    }

    setOpen(carousel.dataset.open === 'true');
    syncActiveScene();
  });
})();
