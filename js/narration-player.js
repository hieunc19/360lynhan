/* Thuyết minh theo cảnh cho Module 4 Controls. */
(() => {
  'use strict';

  const viewer = window.tourViewer;
  const idByScene = new Map((window.tourScenes || []).map(({ scene, data }) => [scene, data.id]));
  const synthesis = window.speechSynthesis;
  const legacySources = window.TOUR_NARRATION_BY_SCENE || {};
  let sceneId = null;
  let current = null;
  let status = 'ready';
  let mode = null;
  let error = '';
  let message = '';
  let autoPlay = true;
  let hasStartedPlayback = false;
  let volume = 1;
  let rate = 1;
  let playback = null;

  function getAudioSource() {
    if (!current) return null;
    const configured = Object.prototype.hasOwnProperty.call(legacySources, sceneId)
      ? legacySources[sceneId]
      : window.TOUR_NARRATION_DEFAULT;
    const source = current.audioSrc || (typeof configured === 'object' ? configured?.src : configured);
    return typeof source === 'string' ? source.trim() || null : null;
  }

  function getState() {
    const audio = playback?.audio;
    const duration = mode === 'tts' ? current?.duration : audio?.duration;
    const knownDuration = Number.isFinite(duration) && duration > 0;
    return {
      sceneId, status, mode, error, message, autoPlay, volume, rate,
      duration: knownDuration ? duration : null,
      currentTime: audio?.currentTime || 0,
      seekable: !!(knownDuration && audio?.seekable.length)
    };
  }

  function notify() {
    window.dispatchEvent(new CustomEvent('tourNarrationChange', { detail: getState() }));
  }

  function setStatus(next, reason = '') {
    status = next;
    error = reason;
    notify();
  }

  function releasePlayback() {
    const previous = playback;
    playback = null;
    if (!previous) return;
    if (previous.audio) {
      previous.audio.pause();
      previous.audio.removeAttribute('src');
      previous.audio.load();
    } else {
      window.clearTimeout(previous.voiceTimer);
      if (previous.utterance) {
        synthesis.cancel();
        if (synthesis.paused) synthesis.resume();
      }
    }
  }

  function fail(reason) {
    releasePlayback();
    setStatus('error', reason);
  }

  function syncScene() {
    const id = idByScene.get(viewer?.scene()) || null;
    if (id === sceneId) return;
    releasePlayback();
    sceneId = id;
    current = (id && window.NARRATION_DATA?.[id]) || null;
    mode = current ? (getAudioSource() ? 'mp3' : 'tts') : null;
    message = '';
    setStatus('ready');
    if (autoPlay && current && status === 'ready' && (hasStartedPlayback || window.navigator?.userActivation?.hasBeenActive)) play();
  }

  function audioFailed(session, reason) {
    if (session !== playback) return;
    if (reason?.name === 'NotAllowedError') {
      fail('Trình duyệt đang chặn phát âm thanh. Hãy nhấn Phát để thử lại.');
      return;
    }
    const wasPaused = status === 'paused';
    releasePlayback();
    message = 'Tệp MP3 không phát được.';
    startSpeech(wasPaused);
  }

  function playAudio(session) {
    const attempt = ++session.attempt;
    setStatus('loading');
    if (session !== playback || status !== 'loading') return;
    try {
      session.audio.play()?.catch((reason) => {
        if (attempt === session.attempt) audioFailed(session, reason);
      });
    } catch (reason) {
      audioFailed(session, reason);
    }
  }

  function startAudio(source) {
    const audio = new Audio();
    const session = { audio, attempt: 0 };
    playback = session;
    mode = 'mp3';
    audio.preload = 'metadata';
    audio.volume = volume;
    audio.playbackRate = rate;
    for (const event of ['loadedmetadata', 'durationchange', 'timeupdate', 'progress', 'seeked']) {
      audio.addEventListener(event, () => {
        if (session === playback) notify();
      });
    }
    audio.addEventListener('playing', () => {
      if (session === playback && !audio.paused && status !== 'playing') setStatus('playing');
    });
    audio.addEventListener('waiting', () => {
      if (session === playback && !audio.paused && status === 'playing') setStatus('loading');
    });
    audio.addEventListener('pause', () => {
      if (session === playback && audio.paused && !audio.ended &&
          (status === 'playing' || status === 'loading')) {
        session.attempt++;
        setStatus('paused');
      }
    });
    audio.addEventListener('ended', () => {
      if (session === playback && audio.ended) setStatus('ended');
    });
    audio.addEventListener('error', () => audioFailed(session, audio.error));
    audio.src = source;
    playAudio(session);
  }

  function pickVoice() {
    const voices = synthesis.getVoices().filter((voice) => voice.localService);
    return voices.find((voice) => /^vi[-_]VN$/i.test(voice.lang)) ||
      voices.find((voice) => /^vi(?:[-_]|$)/i.test(voice.lang));
  }

  function splitScript(script) {
    // Câu ngắn giúp bộ đọc xử lý lời dài và nhận cài đặt mới ở câu kế tiếp.
    const parts = [];
    const sentences = script.match(/[^.!?]+[.!?]*|[.!?]+/g) || [];
    for (const sentence of sentences) {
      let remaining = sentence.trim();
      while (remaining.length > 140) {
        const splitAt = remaining.lastIndexOf(' ', 140);
        if (splitAt <= 0) break;
        parts.push(remaining.slice(0, splitAt));
        remaining = remaining.slice(splitAt + 1).trimStart();
      }
      if (remaining) parts.push(remaining);
    }
    return parts;
  }

  function speakPart(session) {
    if (session !== playback || status === 'paused') return;
    const utterance = new SpeechSynthesisUtterance(session.parts[session.partIndex]);
    session.utterance = utterance;
    session.started = false;
    utterance.lang = session.voice.lang;
    utterance.voice = session.voice;
    utterance.volume = volume;
    utterance.rate = rate;
    const isCurrent = () => session === playback && session.utterance === utterance;
    utterance.onstart = () => {
      if (!isCurrent()) return;
      session.started = true;
      if (status === 'loading') setStatus('playing');
    };
    utterance.onend = () => {
      if (!isCurrent()) return;
      session.utterance = null;
      session.partIndex++;
      if (session.partIndex === session.parts.length) {
        releasePlayback();
        setStatus('ended');
      } else {
        speakPart(session);
      }
    };
    utterance.onerror = (event) => {
      if (!isCurrent()) return;
      fail(event.error === 'not-allowed'
        ? 'Trình duyệt đang chặn giọng đọc. Hãy nhấn Phát để thử lại.'
        : 'Giọng đọc tiếng Việt gặp lỗi. Hãy thử phát lại hoặc mở lời thuyết minh để đọc.');
    };
    try {
      synthesis.speak(utterance);
    } catch {
      fail('Không thể khởi động giọng đọc. Bạn có thể mở lời thuyết minh để đọc.');
    }
  }

  function trySpeechVoice(session) {
    if (session !== playback || status !== 'loading' || session.utterance) return;
    session.voice = pickVoice();
    if (session.voice) {
      window.clearTimeout(session.voiceTimer);
      speakPart(session);
    }
  }

  function loadSpeechVoice(session) {
    setStatus('loading');
    if (session !== playback || status !== 'loading') return;
    trySpeechVoice(session);
    if (session === playback && !session.utterance) {
      session.voiceTimer = window.setTimeout(() => {
        trySpeechVoice(session);
        if (session === playback && status === 'loading' && !session.utterance) {
          fail('Thiết bị chưa có giọng tiếng Việt dùng ngoại tuyến. Hãy thêm giọng tiếng Việt hoặc mở lời thuyết minh để đọc.');
        }
      }, 1800);
    }
  }

  function startSpeech(paused = false) {
    mode = 'tts';
    if (!synthesis || typeof synthesis.getVoices !== 'function' ||
        typeof window.SpeechSynthesisUtterance !== 'function') {
      fail('Trình duyệt này chưa hỗ trợ giọng đọc. Bạn có thể mở lời thuyết minh để đọc.');
      return;
    }
    const parts = splitScript(current.script || '');
    if (!parts.length) {
      fail('Cảnh này chưa có lời thuyết minh.');
      return;
    }
    playback = { parts, partIndex: 0, voice: null, voiceTimer: null, utterance: null, started: false };
    if (paused) setStatus('paused');
    else loadSpeechVoice(playback);
  }

  function replay() {
    releasePlayback();
    message = '';
    if (!current) {
      setStatus('error', 'Cảnh này chưa có lời thuyết minh.');
      return;
    }
    const source = getAudioSource();
    if (source && typeof window.Audio === 'function') startAudio(source);
    else startSpeech();
  }

  function play() {
    if (!current) return;
    hasStartedPlayback = true;
    if (status === 'paused') resume();
    else if (status !== 'playing' && status !== 'loading') replay();
  }

  function pause() {
    const session = playback;
    if (!session || (status !== 'playing' && status !== 'loading')) return;
    if (session.audio) {
      session.attempt++;
      session.audio.pause();
    } else {
      window.clearTimeout(session.voiceTimer);
      if (session.utterance) synthesis.pause();
    }
    if (session === playback && status !== 'paused') setStatus('paused');
  }

  function resume() {
    const session = playback;
    if (!session || status !== 'paused') return;
    if (session.audio) {
      playAudio(session);
    } else if (session.utterance) {
      synthesis.resume();
      if (session === playback) setStatus(session.started ? 'playing' : 'loading');
    } else {
      loadSpeechVoice(session);
    }
  }

  function stop() {
    releasePlayback();
    message = '';
    mode = current ? (getAudioSource() ? 'mp3' : 'tts') : null;
    setStatus('stopped');
  }

  function setAutoPlay(enabled) {
    autoPlay = !!enabled;
    notify();
  }

  function setVolume(value) {
    if (!Number.isFinite(value)) return;
    volume = Math.max(0, Math.min(1, value));
    if (playback?.audio) playback.audio.volume = volume;
    notify();
  }

  function setRate(value) {
    if (!Number.isFinite(value)) return;
    rate = Math.max(0.5, Math.min(2, value));
    if (playback?.audio) playback.audio.playbackRate = rate;
    notify();
  }

  function seek(seconds) {
    const state = getState();
    if (!state.seekable || !Number.isFinite(seconds)) return;
    const time = Math.max(0, Math.min(state.duration, seconds));
    playback.audio.currentTime = time;
    if (status === 'ended' && time < state.duration) setStatus('paused');
    else notify();
  }

  window.tourNarration = Object.freeze({
    play, pause, resume, stop, replay, setAutoPlay, getState, setVolume, setRate, seek,
    getCurrent: () => current,
    isAutoPlay: () => autoPlay
  });

  viewer?.addEventListener('sceneChange', syncScene);
  synthesis?.addEventListener?.('voiceschanged', () => {
    if (playback?.parts) trySpeechVoice(playback);
  });
  window.addEventListener('pagehide', stop);
  syncScene();
})();
