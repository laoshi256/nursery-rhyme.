/* Rainseed Studio · player runtime (classic script, file:// friendly) */
(function () {
  'use strict';

  function bareError(message) {
    var errorScreen = document.getElementById('errorScreen');
    var errorMessage = document.getElementById('errorMessage');
    var player = document.getElementById('player');
    if (player) player.dataset.mode = 'error';
    if (errorScreen) errorScreen.hidden = false;
    if (errorMessage) errorMessage.textContent = message;
    var reload = document.getElementById('btnErrorReload');
    if (reload) reload.addEventListener('click', function () { window.location.reload(); });
  }

  if (!window.RainseedCore) {
    bareError('必要的运行文件 js/core.js 没有加载。请确认整个文件夹完整，然后双击 index.html。');
    return;
  }

  var Core = window.RainseedCore;
  var SETTINGS_KEY = 'rainseed.player.settings.v1';
  var READ_PREFIX = 'rainseed.player.read.v1.';
  var ENDING_PREFIX = 'rainseed.player.endings.v1.';
  var prefersReducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var manifest = {};
  var previewAssetUrls = [];

  var els = {
    player: document.getElementById('player'),
    stage: document.getElementById('stage'),
    bgLayerA: document.getElementById('bgLayerA'),
    bgLayerB: document.getElementById('bgLayerB'),
    charLayer: document.getElementById('charLayer'),
    charSlotA: document.getElementById('charSlotA'),
    charSlotB: document.getElementById('charSlotB'),
    charVeil: document.getElementById('charVeil'),
    placeCaption: document.getElementById('placeCaption'),
    placeCaptionText: document.getElementById('placeCaptionText'),
    sceneVeil: document.getElementById('sceneVeil'),
    titleScreen: document.getElementById('titleScreen'),
    titleKicker: document.getElementById('titleKicker'),
    titleHeading: document.getElementById('titleHeading'),
    titleTagline: document.getElementById('titleTagline'),
    titleMeta: document.getElementById('titleMeta'),
    btnStart: document.getElementById('btnStart'),
    titleFooter: document.getElementById('titleFooter'),
    hud: document.getElementById('hud'),
    hudStoryTitle: document.getElementById('hudStoryTitle'),
    btnAuto: document.getElementById('btnAuto'),
    btnSkip: document.getElementById('btnSkip'),
    btnHide: document.getElementById('btnHide'),
    btnMute: document.getElementById('btnMute'),
    btnVolume: document.getElementById('btnVolume'),
    previewBadge: document.getElementById('previewBadge'),
    previewBadgeText: document.getElementById('previewBadgeText'),
    audioHint: document.getElementById('audioHint'),
    audioGate: document.getElementById('audioGate'),
    voiceAudio: document.getElementById('voiceAudio'),
    volumePanel: document.getElementById('volumePanel'),
    volumePercent: document.getElementById('volumePercent'),
    volumeRange: document.getElementById('volumeRange'),
    btnPanelMute: document.getElementById('btnPanelMute'),
    bgmNow: document.getElementById('bgmNow'),
    dialogueWrap: document.getElementById('dialogueWrap'),
    dialogueBox: document.getElementById('dialogueBox'),
    nameplate: document.getElementById('nameplate'),
    nameplateText: document.getElementById('nameplateText'),
    expressionTag: document.getElementById('expressionTag'),
    dialogueText: document.getElementById('dialogueText'),
    continueCue: document.getElementById('continueCue'),
    choiceLayer: document.getElementById('choiceLayer'),
    choicePrompt: document.getElementById('choicePrompt'),
    choiceOptions: document.getElementById('choiceOptions'),
    endingLayer: document.getElementById('endingLayer'),
    endingKicker: document.getElementById('endingKicker'),
    endingTitle: document.getElementById('endingTitle'),
    endingText: document.getElementById('endingText'),
    endingCount: document.getElementById('endingCount'),
    btnRestart: document.getElementById('btnRestart'),
    btnToTitle: document.getElementById('btnToTitle'),
    playerToast: document.getElementById('playerToast'),
    hiddenHint: document.getElementById('hiddenHint'),
    errorScreen: document.getElementById('errorScreen'),
    errorMessage: document.getElementById('errorMessage'),
    btnErrorReload: document.getElementById('btnErrorReload')
  };

  var story = null;
  var nodesById = new Map();
  var endings = [];
  var startNodeId = '';
  var storyKey = '';
  var readStorageKey = '';
  var endingStorageKey = '';
  var coverBgId = '';

  var state = {
    storyReady: false,
    started: false,
    mode: 'loading',
    currentNodeId: null,
    token: 0,
    wasRead: false,
    typing: false,
    typeChars: [],
    typePos: 0,
    fullText: '',
    auto: false,
    skip: false,
    uiHidden: false,
    volume: 0.72,
    muted: false,
    audioUnlocked: false,
    readSet: new Set(),
    endingsSeen: new Set(),
    voiceToken: null,
    voicePlaying: false,
    pendingVoice: null,
    activeChar: null,
    activeSlotEl: null,
    charGeneration: 0,
    choiceOptions: [],
    preview: false,
    previewStartId: null,
    previewContext: null,
    bgmId: '',
    activeBgId: null,
    lastHintMove: 0
  };

  var timers = {
    type: 0,
    auto: 0,
    scene: 0,
    caption: 0,
    toast: 0,
    hiddenHint: 0
  };

  var bgFrontKey = 'B';
  var BG_LAYERS = { A: els.bgLayerA, B: els.bgLayerB };
  var bgmTracks = [];
  var bgmTrack = null;
  var voiceSources = [];
  var voiceSourceIndex = 0;
  var voiceHandledErrorIndex = -1;
  var voiceFailureNotified = false;
  var audioContext = null;
  var SILENT_AUDIO_SRC = 'data:audio/wav;base64,UklGRqQHAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YYAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
  var voiceAudio = els.voiceAudio || new Audio();
  voiceAudio.preload = 'auto';
  voiceAudio.setAttribute('preload', 'auto');
  voiceAudio.setAttribute('playsinline', '');
  voiceAudio.setAttribute('webkit-playsinline', '');
  if (els.audioGate) {
    els.audioGate.preload = 'auto';
    els.audioGate.setAttribute('preload', 'auto');
    els.audioGate.setAttribute('playsinline', '');
    els.audioGate.setAttribute('webkit-playsinline', '');
    els.audioGate.src = SILENT_AUDIO_SRC;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function esc(value) {
    return String(value === undefined || value === null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function safeColor(value, fallback) {
    var color = Core.text(value).trim();
    if (/^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%/]+\)|hsla?\([\d\s.,%/a-z-]+\))$/i.test(color)) return color;
    return fallback;
  }

  function uiLabel(key, fallback) {
    if (manifest && manifest.ui && typeof manifest.ui[key] === 'string' && manifest.ui[key].trim()) {
      return manifest.ui[key].trim();
    }
    return fallback;
  }

  function typeLabel(type) {
    var def = Core.TYPE_MAP[type] || Core.TYPE_MAP.event;
    return def.defaultLabel;
  }

  function shortLabel(node) {
    if (!node) return '未命名节点';
    var label = Core.text(node.label).trim() || Core.text(node.endingTitle).trim() || typeLabel(node.type);
    var chars = Array.from(label);
    return chars.length > 24 ? chars.slice(0, 23).join('') + '…' : label;
  }

  function getSessionStartId() {
    if (state.preview && state.previewStartId && nodesById.has(state.previewStartId)) return state.previewStartId;
    return startNodeId;
  }

  function getCoverBgId() {
    var fromManifest = manifest && manifest.project ? Core.text(manifest.project.coverBackgroundId).trim() : '';
    if (fromManifest) return fromManifest;
    if (story) {
      for (var i = 0; i < story.nodes.length; i += 1) {
        var id = Core.text(story.nodes[i].backgroundId).trim();
        if (id) return id;
      }
    }
    return '__fallback_title__';
  }

  /* ---------- progress & settings ---------- */

  function parseArray(raw) {
    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function loadProgress() {
    state.readSet = new Set();
    state.endingsSeen = new Set();
    if (state.preview) return;
    parseArray(Core.readStorage(readStorageKey, '[]')).forEach(function (id) {
      if (typeof id === 'string') state.readSet.add(id);
    });
    parseArray(Core.readStorage(endingStorageKey, '[]')).forEach(function (id) {
      if (typeof id === 'string') state.endingsSeen.add(id);
    });
  }

  function persistRead() {
    if (state.preview) return;
    Core.writeStorage(readStorageKey, JSON.stringify(Array.from(state.readSet)));
  }

  function persistEndings() {
    if (state.preview) return;
    Core.writeStorage(endingStorageKey, JSON.stringify(Array.from(state.endingsSeen)));
  }

  function markRead(id) {
    if (!id || state.readSet.has(id)) return;
    state.readSet.add(id);
    persistRead();
  }

  function markEndingSeen(id) {
    if (!id || state.endingsSeen.has(id)) return;
    state.endingsSeen.add(id);
    persistEndings();
  }

  function loadSettings() {
    var raw = Core.readStorage(SETTINGS_KEY, '');
    if (!raw) return;
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      var volume = Number(parsed.volume);
      if (Number.isFinite(volume)) state.volume = clamp(volume, 0, 1);
      state.muted = !!parsed.muted;
    } catch (error) { /* keep defaults */ }
  }

  function persistSettings() {
    Core.writeStorage(SETTINGS_KEY, JSON.stringify({ volume: state.volume, muted: state.muted }));
  }

  /* ---------- error ---------- */

  function showError(message) {
    state.mode = 'error';
    els.player.dataset.mode = 'error';
    els.player.classList.remove('is-started');
    els.errorMessage.textContent = message;
    els.errorScreen.hidden = false;
    els.btnErrorReload.focus();
  }

  /* ---------- title ---------- */

  function renderTitleUI() {
    if (!story) return;
    var project = manifest && manifest.project ? manifest.project : {};
    els.titleKicker.textContent = Core.text(project.kicker).trim() || '互动叙事 · 短篇';
    els.titleHeading.textContent = Core.text(story.meta.title).trim() || '未命名故事';
    els.titleTagline.textContent = Core.text(story.meta.tagline).trim() ||
      Core.text(story.meta.description).trim() || '一段等待被听见的故事。';
    els.hudStoryTitle.textContent = Core.text(story.meta.title).trim() || '未命名故事';
    els.titleFooter.textContent = Core.text(project.footer).trim() || '本地运行 · 无需联网';

    var stats = Core.storyStats(story);
    var chips = ['约 ' + stats.minutes + ' 分钟'];
    if (stats.choices) chips.push(stats.choices + ' 次抉择');
    if (stats.endings) chips.push(stats.endings + ' 个结局');
    else chips.push(stats.nodes + ' 个节点');
    els.titleMeta.innerHTML = chips.map(function (chip) {
      return '<span class="meta-chip">' + esc(chip) + '</span>';
    }).join('');
    document.title = (Core.text(story.meta.title).trim() || '未命名故事') + ' · Rainseed Studio';
  }

  function refreshPreviewBadge() {
    if (!state.preview || !story) {
      els.previewBadge.hidden = true;
      return;
    }
    var node = nodesById.get(getSessionStartId());
    els.previewBadgeText.textContent = '试玩模式 · 从「' + shortLabel(node) + '」开始';
    els.previewBadge.hidden = false;
  }

  /* ---------- story loading ---------- */

  function computeInheritedContext(startId) {
    var result = { backgroundId: '', bgmId: '', speakerNode: null };
    if (!story || !nodesById.has(startId)) return result;

    var parents = new Map();
    function addParent(targetId, parent) {
      if (!targetId) return;
      if (!parents.has(targetId)) parents.set(targetId, []);
      parents.get(targetId).push(parent);
    }
    story.nodes.forEach(function (node) {
      if (node.type === 'choice') {
        (node.options || []).forEach(function (option) {
          addParent(Core.text(option.target).trim(), node);
        });
      } else if (node.type !== 'ending') {
        addParent(Core.text(node.next && node.next[0]).trim(), node);
      }
    });

    var visited = new Set([startId]);
    var frontier = [startId];
    var backgroundFound = false;
    var bgmFound = false;
    while (frontier.length && !(backgroundFound && bgmFound && result.speakerNode)) {
      var nextFrontier = [];
      for (var i = 0; i < frontier.length; i += 1) {
        var incoming = parents.get(frontier[i]) || [];
        for (var j = 0; j < incoming.length; j += 1) {
          var parent = incoming[j];
          if (visited.has(parent.id)) continue;
          visited.add(parent.id);
          if (!backgroundFound && Core.text(parent.backgroundId).trim()) {
            result.backgroundId = Core.text(parent.backgroundId).trim();
            backgroundFound = true;
          }
          if (!bgmFound && Core.text(parent.bgmId).trim()) {
            var bgmId = Core.text(parent.bgmId).trim();
            result.bgmId = bgmId === '__stop__' ? '' : bgmId;
            bgmFound = true;
          }
          if (!result.speakerNode && (parent.type === 'dialogue' || parent.type === 'direction') && Core.text(parent.speakerId).trim()) {
            result.speakerNode = parent;
          }
          nextFrontier.push(parent.id);
        }
      }
      frontier = nextFrontier;
    }
    return result;
  }

  function loadStory(rawStory, options) {
    options = options || {};
    var normalized = Core.normalizeStory(rawStory);
    if (!normalized.nodes.length) throw new Error('故事里还没有可以播放的节点');

    story = normalized;
    nodesById = new Map();
    endings = [];
    story.nodes.forEach(function (node) {
      nodesById.set(node.id, node);
      if (node.type === 'ending') endings.push(node);
    });
    startNodeId = Core.text(story.meta.startNodeId).trim();
    if (!nodesById.has(startNodeId)) startNodeId = story.nodes[0].id;
    storyKey = Core.hashString(Core.text(story.meta.title) + '|' + story.nodes.map(function (node) { return node.id; }).join(','));
    readStorageKey = READ_PREFIX + storyKey;
    endingStorageKey = ENDING_PREFIX + storyKey;
    coverBgId = getCoverBgId();

    if (options.preview) {
      state.preview = true;
      state.previewStartId = startNodeId;
      state.previewContext = computeInheritedContext(startNodeId);
      state.readSet = new Set();
      state.endingsSeen = new Set();
    } else {
      state.preview = false;
      state.previewStartId = null;
      state.previewContext = null;
      loadProgress();
    }
    state.storyReady = true;
  }

  /* ---------- stage: backgrounds ---------- */

  function hashNumber(value) {
    var parsed = parseInt(Core.hashString(value || 'rainseed'), 36);
    return Number.isFinite(parsed) ? Math.abs(parsed) : 160;
  }

  function setFallbackVars(layer, id) {
    var hue = (hashNumber(id || 'rainseed') % 360 + 360) % 360;
    layer.style.setProperty('--fb-a', 'hsl(' + hue + ' 30% 16%)');
    layer.style.setProperty('--fb-b', 'hsl(' + ((hue + 33) % 360) + ' 30% 28%)');
    layer.style.setProperty('--fb-c', 'hsl(' + ((hue + 78) % 360) + ' 27% 10%)');
  }

  function applyBackground(rawId, options) {
    var id = Core.text(rawId).trim();
    if (!id) return;
    if ((!options || !options.force) && id === state.activeBgId) return;
    state.activeBgId = id;

    var nextKey = bgFrontKey === 'A' ? 'B' : 'A';
    var previousKey = bgFrontKey;
    bgFrontKey = nextKey;
    var nextLayer = BG_LAYERS[nextKey];
    var prevLayer = BG_LAYERS[previousKey];

    setFallbackVars(nextLayer, id);
    nextLayer.innerHTML = '';
    nextLayer.className = 'bg-layer';
    nextLayer.style.zIndex = '2';
    prevLayer.style.zIndex = '1';
    prevLayer.classList.remove('is-active');

    var entry = Core.resolveBackground(manifest, id);
    var src = Core.assetSource(entry);
    if (src) {
      var img = document.createElement('img');
      img.className = 'bg-img';
      img.alt = '';
      img.draggable = false;
      img.decoding = 'async';
      var settled = false;
      var onLoad = function () {
        if (settled) return;
        settled = true;
        nextLayer.classList.add('has-image');
      };
      img.addEventListener('load', onLoad, { once: true });
      img.addEventListener('error', function () {
        if (settled) return;
        settled = true;
        img.remove();
        nextLayer.classList.add('is-fallback');
      }, { once: true });
      nextLayer.appendChild(img);
      img.src = src;
      if (img.complete && img.naturalWidth > 0) onLoad();
    } else {
      nextLayer.classList.add('is-fallback');
    }

    void nextLayer.offsetWidth;
    nextLayer.classList.add('is-active');
    window.setTimeout(function () {
      if (prevLayer !== nextLayer && !prevLayer.classList.contains('is-active')) prevLayer.style.zIndex = '0';
    }, 1750);
  }

  function pulseElement(element, className, duration) {
    var next = String((Number(element.dataset.pulseId) || 0) + 1);
    element.dataset.pulseId = next;
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
    window.setTimeout(function () {
      if (element.dataset.pulseId === next) element.classList.remove(className);
    }, duration);
  }

  function hidePlaceCaption() {
    window.clearTimeout(timers.caption);
    timers.caption = 0;
    els.placeCaption.classList.remove('is-visible');
  }

  function showPlaceCaption(text, token) {
    window.clearTimeout(timers.caption);
    els.placeCaptionText.textContent = text;
    void els.placeCaption.offsetWidth;
    els.placeCaption.classList.add('is-visible');
    timers.caption = window.setTimeout(function () {
      if (token === state.token) els.placeCaption.classList.remove('is-visible');
    }, 2350);
  }

  /* ---------- stage: characters ---------- */

  function clearMediaClasses(slot) {
    slot.classList.remove('is-video', 'is-portrait', 'is-placeholder', 'is-video-ready');
  }

  function pulseCharacterVeil() {
    if (prefersReducedMotion) return;
    pulseElement(els.charVeil, 'is-pulsing', 850);
  }

  function applyCharacterTransform(node) {
    var transform = Core.normalizePortraitTransform(node && node.portraitTransform);
    var layer = els.charLayer;
    layer.style.setProperty('--char-x', transform.xUnit === '%' ? transform.x + 'vw' : transform.x + 'px');
    layer.style.setProperty('--char-y', transform.yUnit === '%' ? transform.y + 'vh' : transform.y + 'px');
    layer.style.setProperty('--char-scale', String(transform.scale));
    layer.style.setProperty('--char-scale-x', String(transform.scaleX));
    layer.style.zIndex = String(transform.zIndex);
  }

  function createCharacterStage(slot) {
    var transform = document.createElement('div');
    transform.className = 'char-transform';
    var paper = document.createElement('div');
    paper.className = 'char-paper';
    var speak = document.createElement('div');
    speak.className = 'char-speak';
    paper.appendChild(speak);
    transform.appendChild(paper);
    slot.appendChild(transform);
    return speak;
  }

  function buildCharacterMedia(slot, spec, generation) {
    function isCurrent() {
      return generation === state.charGeneration;
    }

    var mediaHost = createCharacterStage(slot);

    function addPlaceholder(noteText) {
      if (!isCurrent()) return;
      clearMediaClasses(slot);
      slot.classList.add('is-placeholder');
      mediaHost.innerHTML = '';
      var placeholder = document.createElement('div');
      placeholder.className = 'char-placeholder';
      var orbit = document.createElement('div');
      orbit.className = 'ph-orbit';
      var initial = document.createElement('div');
      initial.className = 'ph-initial';
      initial.textContent = Array.from(Core.text(spec.name).trim())[0] || '？';
      var figure = document.createElement('div');
      figure.className = 'ph-figure';
      var head = document.createElement('span');
      head.className = 'ph-head';
      var body = document.createElement('span');
      body.className = 'ph-body';
      figure.appendChild(head);
      figure.appendChild(body);
      var copy = document.createElement('div');
      copy.className = 'char-ph-copy';
      var kicker = document.createElement('small');
      kicker.textContent = 'VOICE IN THE DARK';
      var name = document.createElement('strong');
      name.textContent = spec.name || spec.speakerId || '未命名声源';
      var note = document.createElement('span');
      note.textContent = noteText || '声音正在发生';
      copy.appendChild(kicker);
      copy.appendChild(name);
      copy.appendChild(note);
      placeholder.appendChild(orbit);
      placeholder.appendChild(initial);
      placeholder.appendChild(figure);
      placeholder.appendChild(copy);
      mediaHost.appendChild(placeholder);
    }

    function addPortrait() {
      if (!isCurrent()) return;
      clearMediaClasses(slot);
      slot.classList.add('is-portrait');
      var img = document.createElement('img');
      img.className = 'char-portrait';
      img.alt = '';
      img.draggable = false;
      img.decoding = 'async';
      img.addEventListener('error', function () {
        if (!isCurrent()) return;
        img.remove();
        addPlaceholder('立绘未能载入 · 占位文本');
      }, { once: true });
      mediaHost.innerHTML = '';
      mediaHost.appendChild(img);
      img.src = spec.portrait;
    }

    function videoFallback() {
      if (!isCurrent()) return;
      mediaHost.innerHTML = '';
      clearMediaClasses(slot);
      if (spec.portrait) addPortrait();
      else addPlaceholder('视频未能载入 · 占位文本');
    }

    if (spec.video) {
      clearMediaClasses(slot);
      slot.classList.add('is-video');
      var video = document.createElement('video');
      video.className = 'char-video';
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.setAttribute('disablepictureinpicture', '');
      video.setAttribute('aria-hidden', 'true');
      var failed = false;
      video.addEventListener('error', function () {
        if (failed) return;
        failed = true;
        videoFallback();
      }, { once: true });
      mediaHost.innerHTML = '';
      mediaHost.appendChild(video);
      video.src = spec.video;
      try {
        var promise = video.play();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(function (error) {
            if (error && error.name === 'NotSupportedError') {
              if (!failed) {
                failed = true;
                videoFallback();
              }
            }
          });
        }
      } catch (error) {
        if (!failed) {
          failed = true;
          videoFallback();
        }
      }
    } else if (spec.portrait) {
      addPortrait();
    } else {
      addPlaceholder();
    }
  }

  function setCharacter(spec) {
    var previousSpec = state.activeChar;
    if (!spec && !previousSpec) return;
    if (spec && previousSpec && spec.key === previousSpec.key) return;

    state.charGeneration += 1;
    var generation = state.charGeneration;
    var oldSlot = state.activeSlotEl;
    var newSlot = spec ? (oldSlot === els.charSlotA ? els.charSlotB : els.charSlotA) : null;

    if (oldSlot) {
      oldSlot.classList.remove('is-active', 'is-speaking');
      oldSlot.setAttribute('aria-hidden', 'true');
      var slotToClear = oldSlot;
      window.setTimeout(function () {
        if (slotToClear !== state.activeSlotEl && slotToClear.dataset.generation !== String(state.charGeneration)) {
          slotToClear.innerHTML = '';
          slotToClear.className = 'char-slot';
          clearMediaClasses(slotToClear);
        }
      }, 840);
    }

    state.activeChar = spec || null;

    if (spec && newSlot) {
      state.activeSlotEl = newSlot;
      newSlot.dataset.generation = String(generation);
      newSlot.dataset.speaker = spec.speakerId;
      newSlot.style.setProperty('--char-color', safeColor(spec.character && spec.character.color, '#a7cfc2'));
      newSlot.style.setProperty('--char-accent', safeColor(spec.character && (spec.character.accent || spec.character.color), '#e8b582'));
      newSlot.className = 'char-slot';
      newSlot.innerHTML = '';
      newSlot.setAttribute('aria-hidden', 'false');
      buildCharacterMedia(newSlot, spec, generation);
      void newSlot.offsetWidth;
      newSlot.classList.add('is-active');
      if (previousSpec) pulseCharacterVeil();
    } else {
      state.activeSlotEl = null;
      applyCharacterTransform(null);
    }
  }

  function updateCharacterForNode(node, token) {
    var speakerId = '';
    if (node && (node.type === 'dialogue' || node.type === 'direction')) speakerId = Core.text(node.speakerId).trim();
    if (!speakerId) {
      applyCharacterTransform(null);
      setCharacter(null);
      return;
    }

    var character = Core.resolveChar(manifest, speakerId) || {};
    var portrait = Core.text(node.portrait).trim() || Core.resolvePortrait(character, node.expression);
    // 纸片人立绘优先；只有节点显式填写视频覆盖，或角色没有立绘时才播放视频。
    var video = Core.text(node.video).trim() || (portrait ? '' : Core.text(character.video).trim());
    var key = speakerId + '|' + video + '|' + portrait;
    var speaking = node.type === 'dialogue' || node.type === 'direction';
    applyCharacterTransform(node);
    if (state.activeChar && state.activeChar.key === key) {
      if (state.activeSlotEl) state.activeSlotEl.classList.toggle('is-speaking', speaking);
      return;
    }

    setCharacter({
      key: key,
      speakerId: speakerId,
      video: video,
      portrait: portrait,
      character: character,
      name: Core.text(character.name).trim() || speakerId
    });
    if (state.activeSlotEl) state.activeSlotEl.classList.toggle('is-speaking', speaking);
  }

  function resumeActiveCharacterVideo() {
    if (!state.activeSlotEl) return;
    var video = state.activeSlotEl.querySelector('video');
    if (!video || !video.paused) return;
    try {
      var promise = video.play();
      if (promise && typeof promise.catch === 'function') promise.catch(function () {});
    } catch (error) { /* stay with the first frame */ }
  }

  /* ---------- audio: BGM ---------- */

  function applyTrackVolume(track) {
    if (!track || !track.audio) return;
    track.audio.volume = clamp(state.volume * (state.muted ? 0 : 1) * track.gain * track.env, 0, 1);
  }

  function applyVoiceVolume() {
    voiceAudio.volume = clamp(state.volume * (state.muted ? 0 : 1), 0, 1);
  }

  function syncAllVolumes() {
    bgmTracks.forEach(applyTrackVolume);
    applyVoiceVolume();
  }

  function removeTrack(track) {
    var index = bgmTracks.indexOf(track);
    if (index >= 0) bgmTracks.splice(index, 1);
  }

  function cancelTrackFade(track) {
    if (track.raf) {
      window.cancelAnimationFrame(track.raf);
      track.raf = 0;
    }
  }

  function fadeTrack(track, targetEnv, duration, onDone) {
    cancelTrackFade(track);
    var fromEnv = track.env;
    var start = window.performance && performance.now ? performance.now() : Date.now();
    if (!duration) {
      track.env = targetEnv;
      applyTrackVolume(track);
      if (onDone) onDone();
      return;
    }
    function tick(now) {
      var elapsed = Math.max(0, now - start);
      var progress = clamp(elapsed / duration, 0, 1);
      var eased = progress * progress * (3 - 2 * progress);
      track.env = fromEnv + (targetEnv - fromEnv) * eased;
      applyTrackVolume(track);
      if (progress < 1) {
        track.raf = window.requestAnimationFrame(tick);
      } else {
        track.raf = 0;
        if (onDone) onDone();
      }
    }
    track.raf = window.requestAnimationFrame(tick);
  }

  function fadeOutTrack(track, duration) {
    if (!track || track.dying) return;
    track.dying = true;
    if (!track.audio) {
      removeTrack(track);
      return;
    }
    fadeTrack(track, 0, duration || 800, function () {
      try {
        track.audio.pause();
        track.audio.removeAttribute('src');
        track.audio.load();
      } catch (error) { /* noop */ }
      removeTrack(track);
    });
  }

  function audioSourceCandidates(source) {
    var src = Core.text(source).trim();
    if (!src) return [];
    var list = [];
    if (!/^(data:|blob:)/i.test(src)) {
      var match = src.match(/^(.*)\.([a-z0-9]+)([?#].*)?$/i);
      if (match && match[2].toLowerCase() === 'mp3') {
        list.push(src);
        list.push(match[1] + '.wav' + (match[3] || ''));
      } else if (match && /^(wav|ogg|m4a|aac|flac|opus)$/i.test(match[2])) {
        list.push(match[1] + '.mp3' + (match[3] || ''));
        list.push(src);
      } else {
        list.push(src);
      }
    } else {
      list.push(src);
    }
    return list.filter(function (item, index, items) { return items.indexOf(item) === index; });
  }

  function handleBgmFailure(track, sourceIndex, error) {
    if (!track || track.dying || sourceIndex !== track.sourceIndex) return;
    if (error && error.name === 'NotAllowedError') {
      state.audioUnlocked = false;
      updateNowPlaying();
      refreshAudioHint();
      return;
    }
    if (track.handledErrorIndex === sourceIndex) return;
    track.handledErrorIndex = sourceIndex;
    if (track.sourceIndex < track.sources.length - 1) {
      track.sourceIndex += 1;
      try {
        track.audio.src = track.sources[track.sourceIndex];
        track.audio.load();
      } catch (loadError) { /* noop */ }
      track.failed = false;
      if (state.audioUnlocked) playBgmTrack(track);
      updateNowPlaying();
      refreshAudioHint();
      return;
    }
    track.failed = true;
    updateNowPlaying();
    refreshAudioHint();
    showToast('配乐加载失败，已继续播放剧情。请检查音频文件，或改用 MP3 格式。', 3600);
  }

  function playBgmTrack(track) {
    if (!track || !track.audio || track.dying) return;
    var attemptIndex = track.sourceIndex;
    try {
      var promise = track.audio.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(function (error) {
          if (error && error.name === 'AbortError') return;
          handleBgmFailure(track, attemptIndex, error);
        });
      }
    } catch (error) {
      handleBgmFailure(track, attemptIndex, error);
    }
  }

  function updateNowPlaying() {
    var label = '暂无配乐';
    if (bgmTrack && bgmTrack.audio) {
      var current = Core.resolveBgm(manifest, bgmTrack.id);
      var displayName = Core.text(current && current.name) || bgmTrack.id;
      if (bgmTrack.failed) label = '配乐加载失败 · ' + displayName;
      else if (!state.audioUnlocked) label = '配乐待播放 · ' + displayName;
      else label = '正在播放 · ' + displayName;
    } else if (state.bgmId === '__stop__') {
      label = '已停止配乐';
    } else if (state.bgmId) {
      var wanted = Core.resolveBgm(manifest, state.bgmId);
      label = wanted ? '配乐暂不可用 · ' + (Core.text(wanted.name) || state.bgmId) : '未找到配乐 · ' + state.bgmId;
    }
    els.bgmNow.textContent = label;
  }

  function refreshAudioHint() {
    var needsAudio = state.started && !state.audioUnlocked &&
      ((bgmTrack && bgmTrack.audio) || (state.voiceToken && voiceAudio.getAttribute('src')));
    els.audioHint.hidden = !needsAudio;
  }

  function startBgm(rawId) {
    var bgmId = Core.text(rawId).trim();
    if (!bgmId) return;
    if (bgmId === '__stop__') {
      stopBgm(800);
      state.bgmId = '__stop__';
      updateNowPlaying();
      return;
    }
    if (bgmTrack && !bgmTrack.dying && bgmTrack.id === bgmId) return;
    if (bgmTrack && !bgmTrack.dying) fadeOutTrack(bgmTrack, 850);

    state.bgmId = bgmId;
    var entry = Core.resolveBgm(manifest, bgmId);
    var src = Core.assetSource(entry);
    if (!src) {
      bgmTrack = null;
      updateNowPlaying();
      refreshAudioHint();
      return;
    }

    var sources = audioSourceCandidates(src);
    if (!sources.length) {
      bgmTrack = null;
      updateNowPlaying();
      refreshAudioHint();
      return;
    }
    var audio = new Audio();
    audio.preload = 'auto';
    audio.setAttribute('preload', 'auto');
    audio.setAttribute('playsinline', '');
    audio.setAttribute('webkit-playsinline', '');
    audio.loop = true;
    audio.volume = 0;
    var gainValue = Number(entry && entry.volume !== undefined ? entry.volume : 0.65);
    if (!Number.isFinite(gainValue)) gainValue = 0.65;
    var track = {
      id: bgmId,
      audio: audio,
      gain: clamp(gainValue, 0, 1),
      env: 0,
      raf: 0,
      dying: false,
      failed: false,
      sources: sources,
      sourceIndex: 0,
      handledErrorIndex: -1,
      label: Core.text(entry && entry.name) || bgmId
    };
    bgmTracks.push(track);
    bgmTrack = track;
    audio.addEventListener('error', function () {
      handleBgmFailure(track, track.sourceIndex, null);
    });
    audio.src = sources[0];
    fadeTrack(track, 1, 1000);
    if (state.audioUnlocked) playBgmTrack(track);
    updateNowPlaying();
    refreshAudioHint();
  }

  function stopBgm(duration) {
    if (bgmTrack) {
      fadeOutTrack(bgmTrack, duration === undefined ? 650 : duration);
      bgmTrack = null;
    }
    state.bgmId = '';
    updateNowPlaying();
    refreshAudioHint();
  }

  /* ---------- audio: voice & unlock ---------- */

  function stopVoice() {
    window.clearTimeout(timers.auto);
    timers.auto = 0;
    state.voiceToken = null;
    state.voicePlaying = false;
    state.pendingVoice = null;
    voiceSources = [];
    voiceSourceIndex = 0;
    voiceHandledErrorIndex = -1;
    voiceFailureNotified = false;
    try {
      voiceAudio.pause();
      voiceAudio.removeAttribute('src');
      voiceAudio.load();
    } catch (error) { /* noop */ }
    refreshAudioHint();
  }

  function handleVoiceFailure(token, sourceIndex, error) {
    if (token !== state.token || token !== state.voiceToken) return;
    if (sourceIndex !== voiceSourceIndex) return;
    if (error && error.name === 'NotAllowedError') {
      state.audioUnlocked = false;
      state.voicePlaying = false;
      state.pendingVoice = { token: token };
      refreshAudioHint();
      return;
    }
    if (voiceHandledErrorIndex === sourceIndex) return;
    voiceHandledErrorIndex = sourceIndex;
    if (voiceSourceIndex < voiceSources.length - 1) {
      voiceSourceIndex += 1;
      try {
        voiceAudio.src = voiceSources[voiceSourceIndex];
        voiceAudio.load();
      } catch (loadError) { /* noop */ }
      state.voicePlaying = false;
      state.pendingVoice = null;
      tryPlayVoice(token);
      return;
    }
    state.voicePlaying = false;
    state.pendingVoice = null;
    if (!voiceFailureNotified) {
      voiceFailureNotified = true;
      showToast('语音加载失败，已跳过该语音。请检查音频文件，或改用 MP3 格式。', 3600);
    }
    refreshAudioHint();
    if (!state.typing && state.mode === 'text') maybeScheduleAdvance();
  }

  function tryPlayVoice(token) {
    if (token !== state.token || token !== state.voiceToken) return;
    state.pendingVoice = { token: token };
    var attemptIndex = voiceSourceIndex;
    var promise;
    try {
      promise = voiceAudio.play();
    } catch (error) {
      handleVoiceFailure(token, attemptIndex, error);
      return;
    }
    if (promise && typeof promise.then === 'function') {
      promise.then(function () {
        if (token === state.token && token === state.voiceToken) {
          state.pendingVoice = null;
          state.voicePlaying = true;
          refreshAudioHint();
        }
      }).catch(function (error) {
        if (error && error.name === 'AbortError') return;
        handleVoiceFailure(token, attemptIndex, error);
      });
    } else {
      state.pendingVoice = null;
      state.voicePlaying = true;
      refreshAudioHint();
    }
  }

  function startVoiceForNode(node, token) {
    state.voiceToken = null;
    state.voicePlaying = false;
    state.pendingVoice = null;
    var character = Core.resolveChar(manifest, node.speakerId) || {};
    var src = Core.text(node.voice).trim() || Core.text(character.voice).trim();
    if (!src) return;
    voiceSources = audioSourceCandidates(src);
    voiceSourceIndex = 0;
    voiceHandledErrorIndex = -1;
    voiceFailureNotified = false;
    if (!voiceSources.length) return;
    state.voiceToken = token;
    voiceAudio.src = voiceSources[0];
    applyVoiceVolume();
    tryPlayVoice(token);
    refreshAudioHint();
  }

  function onVoiceEnded() {
    if (!state.voiceToken) return;
    var token = state.voiceToken;
    state.voicePlaying = false;
    state.pendingVoice = null;
    if (token !== state.token || state.mode !== 'text' || state.typing) return;
    if (state.skip && state.wasRead) {
      maybeScheduleAdvance();
      return;
    }
    if (state.auto) {
      window.clearTimeout(timers.auto);
      timers.auto = window.setTimeout(function () {
        if (token === state.token && state.mode === 'text' && state.auto) advanceStory('auto');
      }, 850);
    }
  }

  voiceAudio.addEventListener('ended', onVoiceEnded);
  voiceAudio.addEventListener('error', function () {
    handleVoiceFailure(state.voiceToken, voiceSourceIndex, null);
  });

  function resumeAudioContextForGesture() {
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    try {
      if (!audioContext) audioContext = new Ctor();
      if (typeof audioContext.resume === 'function') {
        var resumed = audioContext.resume();
        if (resumed && typeof resumed.catch === 'function') resumed.catch(function () {});
      }
    } catch (error) { /* WebAudio is optional; HTMLAudioElement still works. */ }
  }

  function primeAudioGate(wasAlreadyUnlocked) {
    var gate = els.audioGate;
    if (!gate) {
      state.audioUnlocked = true;
      return;
    }
    try { gate.currentTime = 0; } catch (error) { /* noop */ }
    try {
      var promise = gate.play();
      state.audioUnlocked = true;
      if (promise && typeof promise.catch === 'function') {
        promise.catch(function () {
          if (wasAlreadyUnlocked) return;
          if (bgmTrack && bgmTrack.audio && !bgmTrack.audio.paused && !bgmTrack.dying) return;
          if (state.voicePlaying) return;
          state.audioUnlocked = false;
          updateNowPlaying();
          refreshAudioHint();
        });
      }
    } catch (error) {
      state.audioUnlocked = false;
      updateNowPlaying();
      refreshAudioHint();
    }
  }

  function unlockAudio(forceGate) {
    resumeAudioContextForGesture();
    if (state.audioUnlocked && !forceGate) return;
    primeAudioGate(state.audioUnlocked);
    if (!state.audioUnlocked) return;
    if (bgmTrack && bgmTrack.audio && !bgmTrack.dying) {
      playBgmTrack(bgmTrack);
    }
    if (state.pendingVoice && state.pendingVoice.token === state.token) {
      state.pendingVoice = null;
      tryPlayVoice(state.token);
    }
    resumeActiveCharacterVideo();
    updateNowPlaying();
    refreshAudioHint();
  }

  /* ---------- controls ---------- */

  function updateControls() {
    els.btnAuto.classList.toggle('is-active', state.auto);
    els.btnAuto.setAttribute('aria-pressed', state.auto ? 'true' : 'false');
    els.btnSkip.classList.toggle('is-active', state.skip);
    els.btnSkip.setAttribute('aria-pressed', state.skip ? 'true' : 'false');
    els.btnMute.classList.toggle('is-muted', state.muted);
    els.btnMute.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
    els.btnMute.setAttribute('aria-label', state.muted ? '取消静音' : '静音');
    els.btnMute.title = state.muted ? '取消静音 (M)' : '静音 (M)';
    var percent = Math.round(state.volume * 100);
    els.volumeRange.value = String(percent);
    els.volumeRange.style.setProperty('--fill', percent + '%');
    els.volumePercent.textContent = percent + '%';
    els.btnPanelMute.textContent = state.muted ? '取消静音' : '静音';
  }

  function setVolumeFromRange(value) {
    state.volume = clamp(Number(value) / 100, 0, 1);
    syncAllVolumes();
    updateControls();
    persistSettings();
  }

  function toggleMute() {
    state.muted = !state.muted;
    syncAllVolumes();
    updateControls();
    persistSettings();
    showToast(state.muted ? '已静音 · 配乐与语音静音' : '已恢复声音');
  }

  function closeVolumePanel() {
    if (els.volumePanel.hidden) return;
    els.volumePanel.hidden = true;
    els.btnVolume.setAttribute('aria-expanded', 'false');
    els.btnVolume.classList.remove('is-active');
    if (document.activeElement && els.volumePanel.contains(document.activeElement)) {
      try { document.activeElement.blur(); } catch (error) { /* noop */ }
    }
  }

  function toggleVolumePanel() {
    if (els.volumePanel.hidden) {
      updateNowPlaying();
      els.volumePanel.hidden = false;
      els.btnVolume.setAttribute('aria-expanded', 'true');
      els.btnVolume.classList.add('is-active');
    } else {
      closeVolumePanel();
    }
  }

  function showToast(message, duration) {
    window.clearTimeout(timers.toast);
    els.playerToast.textContent = message;
    els.playerToast.classList.add('is-visible');
    timers.toast = window.setTimeout(function () {
      els.playerToast.classList.remove('is-visible');
    }, duration || 2600);
  }

  function flashHiddenHint(duration) {
    if (!state.uiHidden) return;
    window.clearTimeout(timers.hiddenHint);
    els.hiddenHint.classList.add('is-visible');
    timers.hiddenHint = window.setTimeout(function () {
      if (state.uiHidden) els.hiddenHint.classList.remove('is-visible');
    }, duration || 1500);
  }

  function hideUI() {
    if (!state.started || state.uiHidden || state.mode === 'ending' || state.mode === 'error') return;
    state.uiHidden = true;
    closeVolumePanel();
    els.player.classList.add('ui-hidden');
    flashHiddenHint(2200);
  }

  function showUI() {
    if (!state.uiHidden) return;
    state.uiHidden = false;
    els.player.classList.remove('ui-hidden');
    window.clearTimeout(timers.hiddenHint);
    timers.hiddenHint = 0;
    els.hiddenHint.classList.remove('is-visible');
  }

  /* ---------- step timers / mode / overlays ---------- */

  function clearStepTimers() {
    window.clearTimeout(timers.type);
    window.clearTimeout(timers.auto);
    window.clearTimeout(timers.scene);
    timers.type = 0;
    timers.auto = 0;
    timers.scene = 0;
  }

  function setMode(mode) {
    state.mode = mode;
    els.player.dataset.mode = mode;
  }

  function hideChoiceLayer() {
    els.choiceLayer.hidden = true;
    els.choiceOptions.innerHTML = '';
    state.choiceOptions = [];
  }

  function hideEndingLayer() {
    els.endingLayer.hidden = true;
    els.endingLayer.classList.remove('is-fallback');
  }

  function relinquishFocus() {
    var active = document.activeElement;
    if (active && active !== document.body && typeof active.blur === 'function') {
      try { active.blur(); } catch (error) { /* noop */ }
    }
  }

  /* ---------- session lifecycle ---------- */

  function beginSession(startId) {
    if (!state.storyReady) return;
    clearStepTimers();
    hidePlaceCaption();
    closeVolumePanel();
    relinquishFocus();
    if (state.mode === 'title') {
      els.player.classList.remove('is-title');
    }
    els.player.classList.add('is-started');
    els.hiddenHint.classList.remove('is-visible');
    window.clearTimeout(timers.hiddenHint);
    state.uiHidden = false;
    els.player.classList.remove('ui-hidden');
    state.started = true;
    state.auto = false;
    state.skip = false;
    state.typing = false;
    state.fullText = '';
    state.wasRead = false;
    state.token += 1;
    state.mode = 'loading';
    els.player.dataset.mode = 'loading';
    stopVoice();
    hideChoiceLayer();
    hideEndingLayer();
    els.dialogueWrap.classList.add('is-hidden');
    els.dialogueText.textContent = '';
    els.dialogueBox.classList.remove('is-typing');
    els.expressionTag.hidden = true;
    setCharacter(null);

    if (state.preview) {
      stopBgm(260);
      var context = state.previewContext || { backgroundId: '', bgmId: '', speakerNode: null };
      applyBackground(context.backgroundId || coverBgId || '__fallback_title__');
      if (context.bgmId) startBgm(context.bgmId);
      if (context.speakerNode) updateCharacterForNode(context.speakerNode, state.token);
    }

    updateControls();
    refreshPreviewBadge();
    refreshAudioHint();

    if (!startId || !nodesById.has(startId)) {
      showSoftEnding('下一幕还没有准备好', '故事暂时找不到可以开始的节点。');
      return;
    }
    goToNode(startId);
  }

  function restartStory() {
    if (!state.storyReady) return;
    beginSession(getSessionStartId());
  }

  function returnToTitle() {
    clearStepTimers();
    hidePlaceCaption();
    closeVolumePanel();
    window.clearTimeout(timers.toast);
    els.playerToast.classList.remove('is-visible');
    state.token += 1;
    stopVoice();
    stopBgm(650);
    setCharacter(null);
    state.auto = false;
    state.skip = false;
    state.uiHidden = false;
    state.started = false;
    state.typing = false;
    state.fullText = '';
    state.mode = 'title';
    els.player.dataset.mode = 'title';
    els.player.classList.remove('is-started', 'ui-hidden');
    els.player.classList.add('is-title');
    els.hiddenHint.classList.remove('is-visible');
    window.clearTimeout(timers.hiddenHint);
    hideChoiceLayer();
    hideEndingLayer();
    els.dialogueWrap.classList.add('is-hidden');
    els.dialogueText.textContent = '';
    els.dialogueBox.classList.remove('is-typing');
    els.expressionTag.hidden = true;
    updateControls();
    refreshAudioHint();
    applyBackground(coverBgId || '__fallback_title__');
    updateNowPlaying();
    window.setTimeout(function () {
      if (state.mode === 'title' && !state.started) {
        try { els.btnStart.focus({ preventScroll: true }); } catch (error) { /* noop */ }
      }
    }, 120);
  }

  /* ---------- typewriter & auto / skip ---------- */

  function readDelay(node) {
    var length = Array.from(Core.text(node.text)).length;
    return clamp(1350 + length * 68, 1900, 8500);
  }

  function maybeScheduleAdvance() {
    window.clearTimeout(timers.auto);
    timers.auto = 0;
    if (state.mode !== 'text' || state.typing) return;
    var token = state.token;
    var node = nodesById.get(state.currentNodeId);
    if (!node) return;

    if (state.skip && state.wasRead) {
      timers.auto = window.setTimeout(function () {
        if (token === state.token && state.mode === 'text' && state.skip) advanceStory('skip');
      }, 95);
      return;
    }
    if (!state.auto) return;
    if (state.voicePlaying || state.pendingVoice) return;
    timers.auto = window.setTimeout(function () {
      if (token === state.token && state.mode === 'text' && state.auto) advanceStory('auto');
    }, readDelay(node));
  }

  function onTextComplete(token) {
    if (token !== state.token || state.mode !== 'text') return;
    state.typing = false;
    els.dialogueBox.classList.remove('is-typing');
    els.dialogueText.textContent = state.fullText;
    markRead(state.currentNodeId);
    maybeScheduleAdvance();
  }

  function startTypewriter(text, token) {
    window.clearTimeout(timers.type);
    timers.type = 0;
    var chars = Array.from(text);
    state.typeChars = chars;
    state.typePos = 0;
    els.dialogueText.textContent = '';
    els.dialogueText.scrollTop = 0;
    els.dialogueBox.classList.add('is-typing');

    if (!chars.length || prefersReducedMotion || (state.skip && state.wasRead)) {
      els.dialogueText.textContent = text;
      onTextComplete(token);
      return;
    }

    state.typing = true;
    var delayMs = chars.length > 90 ? 15 : 25;
    var jump = chars.length > 80 ? 2 : 1;
    function step() {
      if (token !== state.token || !state.typing) return;
      state.typePos = Math.min(chars.length, state.typePos + jump);
      els.dialogueText.textContent = chars.slice(0, state.typePos).join('');
      if (state.typePos < chars.length) {
        timers.type = window.setTimeout(step, delayMs);
      } else {
        timers.type = 0;
        onTextComplete(token);
      }
    }
    timers.type = window.setTimeout(step, 60);
  }

  function finishTyping(token) {
    if (token !== state.token) return;
    window.clearTimeout(timers.type);
    timers.type = 0;
    state.typePos = state.typeChars.length;
    if (!state.typing) return;
    onTextComplete(token);
  }

  function continueStory() {
    if (state.mode !== 'text') return;
    if (state.typing) {
      finishTyping(state.token);
      return;
    }
    advanceStory('user');
  }

  function advanceStory(reason) {
    if (state.mode !== 'text') return;
    var node = nodesById.get(state.currentNodeId);
    if (!node) return;
    window.clearTimeout(timers.auto);
    timers.auto = 0;
    var nextId = Core.text(node.next && node.next[0]).trim();
    if (nextId) goToNode(nextId);
    else showSoftEnding('故事在这里停了一下', '这一幕还没有连接下一节点。');
  }

  function toggleAuto() {
    if (!state.started || state.mode === 'ending') return;
    state.auto = !state.auto;
    updateControls();
    if (state.auto) {
      if (state.mode === 'text') maybeScheduleAdvance();
      showToast('自动播放已开启' + (state.mode === 'choice' ? ' · 作出选择后会继续' : ''));
    } else {
      window.clearTimeout(timers.auto);
      timers.auto = 0;
      showToast('自动播放已关闭');
    }
  }

  function toggleSkip() {
    if (!state.started || state.mode === 'ending') return;
    state.skip = !state.skip;
    updateControls();
    if (state.skip) {
      if (state.mode === 'text' && state.wasRead) {
        if (state.typing) finishTyping(state.token);
        else maybeScheduleAdvance();
      }
      showToast('跳过已读已开启 · 只会快进读过的内容');
    } else {
      if (state.mode === 'text') maybeScheduleAdvance();
      showToast('跳过已读已关闭');
    }
  }

  /* ---------- node presentation ---------- */

  function goToNode(nodeId) {
    clearStepTimers();
    hidePlaceCaption();
    closeVolumePanel();
    var node = nodesById.get(nodeId);
    if (!node) {
      showSoftEnding('找不到下一幕', '故事在这里暂时停了一下。下一节点的 ID 可能没有接好。');
      return;
    }

    var token = state.token + 1;
    state.token = token;
    state.currentNodeId = nodeId;
    state.wasRead = state.readSet.has(nodeId);
    state.typing = false;
    state.fullText = '';
    state.typeChars = [];
    state.typePos = 0;
    stopVoice();
    hideChoiceLayer();
    hideEndingLayer();
    els.dialogueBox.classList.remove('is-typing');
    els.expressionTag.hidden = true;
    els.dialogueText.textContent = '';
    els.dialogueText.scrollTop = 0;

    if (node.backgroundId) applyBackground(node.backgroundId);
    if (node.bgmId) startBgm(node.bgmId);

    if (node.type === 'scene') enterScene(node, token);
    else if (node.type === 'choice') enterChoice(node, token);
    else if (node.type === 'ending') enterEnding(node, token);
    else enterText(node, token);
  }

  function enterScene(node, token) {
    setMode('scene');
    els.dialogueWrap.classList.add('is-hidden');
    updateCharacterForNode(node, token);
    markRead(node.id);
    if (Core.text(node.label).trim()) showPlaceCaption(Core.text(node.label).trim(), token);
    if (!prefersReducedMotion) pulseElement(els.sceneVeil, 'is-pulsing', 1050);
    var delay = prefersReducedMotion ? 360 : 1120;
    timers.scene = window.setTimeout(function () {
      if (token !== state.token) return;
      var nextId = Core.text(node.next && node.next[0]).trim();
      if (nextId) goToNode(nextId);
      else showSoftEnding('故事停在了舞台上', '这一幕还没有连接到下一节点。');
    }, delay);
  }

  function enterText(node, token) {
    setMode('text');
    els.dialogueWrap.classList.remove('is-hidden');

    if (state.skip && !state.wasRead) {
      state.skip = false;
      updateControls();
      showToast('遇到未读内容 · 已暂停跳过');
    }

    var isEvent = node.type === 'event';
    var isDirection = node.type === 'direction';
    var speakerId = isEvent ? '' : Core.text(node.speakerId).trim();
    var character = speakerId ? (Core.resolveChar(manifest, speakerId) || {}) : null;
    var name;
    var color;
    if (isEvent) {
      name = uiLabel('narratorName', '旁白');
      color = '#d2c5aa';
    } else if (isDirection && !speakerId) {
      name = uiLabel('directionName', '演出手记');
      color = '#c2b195';
    } else if (speakerId) {
      name = character && Core.text(character.name).trim() ? Core.text(character.name).trim() : speakerId;
      color = character ? safeColor(character.color, '#e8b482') : '#e8b482';
    } else {
      name = uiLabel('unknownSpeakerName', '未知声源');
      color = '#d2c5aa';
    }

    els.nameplateText.textContent = name;
    els.nameplate.style.setProperty('--name-color', color);
    els.dialogueBox.classList.toggle('is-narration', isEvent);
    els.dialogueBox.classList.toggle('is-direction', isDirection);
    var expression = Core.text(node.expression).trim();
    els.expressionTag.hidden = !expression;
    els.expressionTag.textContent = expression;

    updateCharacterForNode(node, token);
    var fullText = Core.text(node.text);
    if (!fullText.trim()) {
      if (isEvent) fullText = '（这一幕暂时没有文字。）';
      else if (isDirection) fullText = '（这一条演出手记还是空白的。）';
      else fullText = '（这一句台词还是空白的。）';
    }
    state.fullText = fullText;
    startVoiceForNode(node, token);
    startTypewriter(fullText, token);
  }

  function enterChoice(node, token) {
    setMode('choice');
    window.clearTimeout(timers.auto);
    timers.auto = 0;
    els.dialogueWrap.classList.add('is-hidden');
    hideChoiceLayer();
    if (state.activeSlotEl) state.activeSlotEl.classList.remove('is-speaking');

    var options = Array.isArray(node.options) ? node.options : [];
    if (!options.length) {
      showSoftEnding('故事在这里停了一下', '这个分支还没有可选的下一步。');
      return;
    }

    var prompt = Core.text(node.prompt).trim() || Core.text(node.text).trim() || uiLabel('defaultChoicePrompt', '你要怎么做？');
    els.choicePrompt.textContent = prompt;
    var fragment = document.createDocumentFragment();
    options.forEach(function (option, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'choice-btn';
      button.dataset.choiceIndex = String(index);
      var number = document.createElement('span');
      number.className = 'choice-num';
      number.textContent = String(index + 1).padStart(2, '0');
      var copy = document.createElement('span');
      copy.className = 'choice-copy';
      copy.textContent = Core.text(option.text).trim() || '（未填写选项）';
      var arrow = document.createElement('span');
      arrow.className = 'choice-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';
      button.appendChild(number);
      button.appendChild(copy);
      button.appendChild(arrow);
      button.addEventListener('click', function (event) {
        event.stopPropagation();
        selectChoice(index);
      });
      fragment.appendChild(button);
    });
    els.choiceOptions.appendChild(fragment);
    state.choiceOptions = options;
    els.choiceLayer.hidden = false;
  }

  function selectChoice(index) {
    if (state.mode !== 'choice') return;
    var node = nodesById.get(state.currentNodeId);
    var option = state.choiceOptions[index];
    if (!node || !option) return;
    markRead(node.id);
    var target = Core.text(option.target).trim() || Core.text(node.next && node.next[index]).trim();
    if (target && nodesById.has(target)) {
      goToNode(target);
    } else {
      showToast('这个选项还没有连接到存在的节点');
      showSoftEnding('下一幕还没有接好', '这个选项指向的节点不存在，故事在这里先停一下。');
    }
  }

  function enterEnding(node, token) {
    setMode('ending');
    window.clearTimeout(timers.toast);
    els.playerToast.classList.remove('is-visible');
    state.auto = false;
    state.skip = false;
    updateControls();
    els.dialogueWrap.classList.add('is-hidden');
    hideChoiceLayer();
    setCharacter(null);
    markRead(node.id);
    markEndingSeen(node.id);

    var total = Math.max(1, endings.length);
    var index = endings.findIndex(function (item) { return item.id === node.id; });
    if (index < 0) index = 0;
    els.endingKicker.textContent = 'ENDING ' + String(index + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
    els.endingTitle.textContent = Core.text(node.endingTitle).trim() || '未命名结局';
    els.endingText.textContent = Core.text(node.text).trim() || '（这一页结局留白了，但故事确实走到了这里。）';
    var seenCount = endings.filter(function (item) { return state.endingsSeen.has(item.id); }).length;
    els.endingCount.textContent = '已收录结局 ' + seenCount + ' / ' + total;
    els.endingLayer.classList.remove('is-fallback');
    els.endingLayer.hidden = false;
  }

  function showSoftEnding(title, message) {
    clearStepTimers();
    hidePlaceCaption();
    closeVolumePanel();
    state.token += 1;
    stopVoice();
    state.auto = false;
    state.skip = false;
    state.typing = false;
    els.dialogueWrap.classList.add('is-hidden');
    hideChoiceLayer();
    setCharacter(null);
    setMode('ending');
    updateControls();
    els.endingLayer.classList.add('is-fallback');
    els.endingKicker.textContent = '幕间 · 待续';
    els.endingTitle.textContent = title || '故事停了一下';
    els.endingText.textContent = message || '这一幕还没有连接到下一节点。';
    els.endingCount.textContent = '剧情暂未连接完整';
    els.endingLayer.hidden = false;
  }

  /* ---------- player input ---------- */

  function isInteractiveTarget(target) {
    return !!(target && target.closest && target.closest('button, a, input, textarea, select, [contenteditable], summary'));
  }

  function onPlayerClick(event) {
    if (!state.started) return;
    if (state.uiHidden) {
      showUI();
      return;
    }
    if (!els.volumePanel.hidden &&
        !(event.target.closest && (event.target.closest('.volume-panel') || event.target.closest('#btnVolume')))) {
      closeVolumePanel();
      return;
    }
    if (event.target.closest && event.target.closest('button, a, input, textarea, select, label, .volume-panel, .choice-layer, .ending-layer, .title-screen, .hud-top')) return;
    if (state.mode === 'text') continueStory();
  }

  function onKeyDown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    var key = event.key;
    var lower = key.toLowerCase();
    unlockAudio();

    if (state.mode === 'title' || !state.started) {
      if ((key === ' ' || key === 'Enter') && !isInteractiveTarget(event.target)) {
        event.preventDefault();
        if (state.storyReady) beginSession(getSessionStartId());
      }
      return;
    }

    if (state.uiHidden) {
      if (lower === 'h' || key === 'Escape') {
        event.preventDefault();
        showUI();
      }
      return;
    }

    if (key === 'Escape' && !els.volumePanel.hidden) {
      event.preventDefault();
      closeVolumePanel();
      return;
    }

    var interactive = isInteractiveTarget(event.target);
    if (lower === 'h' && !interactive) {
      event.preventDefault();
      hideUI();
      return;
    }
    if (lower === 'a' && !interactive) {
      event.preventDefault();
      toggleAuto();
      return;
    }
    if (lower === 's' && !interactive) {
      event.preventDefault();
      toggleSkip();
      return;
    }
    if (lower === 'm' && !interactive) {
      event.preventDefault();
      toggleMute();
      return;
    }

    if (state.mode === 'choice' && /^[1-9]$/.test(key) && !interactive) {
      var choiceIndex = Number(key) - 1;
      if (state.choiceOptions[choiceIndex]) {
        event.preventDefault();
        selectChoice(choiceIndex);
      }
      return;
    }

    if ((key === ' ' || key === 'Enter') && !interactive) {
      if (state.mode === 'text') {
        event.preventDefault();
        continueStory();
      } else if (state.mode === 'choice' && key === ' ') {
        event.preventDefault();
      }
    }
  }

  function bindEvents() {
    window.addEventListener('pointerdown', function () { unlockAudio(); }, { passive: true });
    window.addEventListener('touchstart', function () { unlockAudio(); }, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointermove', function () {
      if (!state.uiHidden) return;
      var now = Date.now();
      if (now - state.lastHintMove < 250) return;
      state.lastHintMove = now;
      flashHiddenHint(1400);
    }, { passive: true });

    els.player.addEventListener('click', onPlayerClick);
    els.btnStart.addEventListener('pointerdown', function () { unlockAudio(); }, { passive: true });
    els.btnStart.addEventListener('touchstart', function () { unlockAudio(); }, { passive: true });
    els.btnStart.addEventListener('click', function () {
      unlockAudio(true);
      beginSession(getSessionStartId());
    });

    function controlClick(button, handler) {
      button.addEventListener('click', function (event) {
        event.stopPropagation();
        if (event.detail > 0) {
          try { button.blur(); } catch (error) { /* noop */ }
        }
        handler(event);
      });
    }

    controlClick(els.btnAuto, toggleAuto);
    controlClick(els.btnSkip, toggleSkip);
    controlClick(els.btnHide, hideUI);
    controlClick(els.btnMute, toggleMute);
    controlClick(els.btnVolume, toggleVolumePanel);
    controlClick(els.btnPanelMute, toggleMute);
    controlClick(els.btnRestart, restartStory);
    controlClick(els.btnToTitle, returnToTitle);

    els.volumeRange.addEventListener('input', function () {
      setVolumeFromRange(els.volumeRange.value);
    });
    els.volumeRange.addEventListener('click', function (event) {
      event.stopPropagation();
    });
    els.btnErrorReload.addEventListener('click', function () {
      window.location.reload();
    });

    window.addEventListener('message', function (event) {
      var data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'rainseed:preview-ping') {
        if (event.source && typeof event.source.postMessage === 'function') {
          try {
            event.source.postMessage({ type: 'rainseed:preview-ready' }, '*');
          } catch (error) { /* noop */ }
        }
        return;
      }
      if (data.type === 'rainseed:preview-data' && data.story) {
        try {
          applyPreviewData(data);
        } catch (error) {
          showToast('试玩数据无效，请回到编辑器检查后再试');
        }
        return;
      }
      if (data.type === 'rainseed:preview-transform' && data.nodeId) {
        var transformNode = nodesById.get(Core.text(data.nodeId));
        if (!transformNode) return;
        transformNode.portraitTransform = Core.normalizePortraitTransform(data.transform);
        if (state.currentNodeId === transformNode.id && (transformNode.type === 'dialogue' || transformNode.type === 'direction')) {
          applyCharacterTransform(transformNode);
        }
      }
    });
  }

  /* ---------- editor popup preview: draft manifest + IndexedDB blobs ---------- */

  function revokePreviewAssetUrls() {
    previewAssetUrls.forEach(function (url) {
      try { URL.revokeObjectURL(url); } catch (error) { /* noop */ }
    });
    previewAssetUrls = [];
  }

  function patchPreviewAssetPaths(storyData, manifestData, urlMap) {
    function mapped(path) {
      var key = Core.text(path);
      return Object.prototype.hasOwnProperty.call(urlMap, key) ? urlMap[key] : path;
    }
    var data = manifestData && typeof manifestData === 'object' ? manifestData : {};
    var backgrounds = data.backgrounds && typeof data.backgrounds === 'object' ? data.backgrounds : {};
    Object.keys(backgrounds).forEach(function (id) {
      if (backgrounds[id] && typeof backgrounds[id] === 'object' && backgrounds[id].src) backgrounds[id].src = mapped(backgrounds[id].src);
    });
    var bgms = data.bgm && typeof data.bgm === 'object' ? data.bgm : {};
    Object.keys(bgms).forEach(function (id) {
      if (bgms[id] && typeof bgms[id] === 'object' && bgms[id].src) bgms[id].src = mapped(bgms[id].src);
    });
    var characters = data.characters && typeof data.characters === 'object' ? data.characters : {};
    Object.keys(characters).forEach(function (id) {
      var character = characters[id];
      if (!character || typeof character !== 'object') return;
      ['portrait', 'video', 'voice'].forEach(function (field) {
        if (character[field]) character[field] = mapped(character[field]);
      });
      if (character.portraits && typeof character.portraits === 'object') {
        Object.keys(character.portraits).forEach(function (expression) {
          if (character.portraits[expression]) character.portraits[expression] = mapped(character.portraits[expression]);
        });
      }
    });
    var nodes = storyData && Array.isArray(storyData.nodes) ? storyData.nodes : [];
    nodes.forEach(function (node) {
      ['portrait', 'video', 'voice'].forEach(function (field) {
        if (node[field]) node[field] = mapped(node[field]);
      });
    });
  }

  function applyPreviewData(data) {
    revokePreviewAssetUrls();
    var urlMap = {};
    if (data.assetBlobs && typeof data.assetBlobs === 'object') {
      Object.keys(data.assetBlobs).forEach(function (path) {
        var blob = data.assetBlobs[path];
        if (!blob) return;
        try {
          var url = URL.createObjectURL(blob);
          urlMap[path] = url;
          previewAssetUrls.push(url);
        } catch (error) { /* noop */ }
      });
    }
    var previewManifest = data.manifest && typeof data.manifest === 'object' && !Array.isArray(data.manifest) ? data.manifest : manifest;
    patchPreviewAssetPaths(data.story, previewManifest, urlMap);
    manifest = previewManifest;
    loadStory(data.story, { preview: true });
    renderTitleUI();
    refreshPreviewBadge();
    els.errorScreen.hidden = true;
    els.player.classList.remove('is-title');
    beginSession(getSessionStartId());
    var startNode = nodesById.get(getSessionStartId());
    showToast('试玩已载入 · 从「' + shortLabel(startNode) + '」开始', 3000);
  }

  /* ---------- initialise ---------- */

  function init() {
    manifest = window.RAINSEED_MANIFEST && typeof window.RAINSEED_MANIFEST === 'object' ? window.RAINSEED_MANIFEST : {};
    loadSettings();
    updateControls();
    els.volumeRange.style.setProperty('--fill', Math.round(state.volume * 100) + '%');
    bindEvents();

    if (!window.RAINSEED_STORY) {
      showError('没有找到可播放的剧情数据。请确认 index.html、story.js 和 manifest.js 在同一个文件夹里，然后双击 index.html。');
      return;
    }
    try {
      loadStory(window.RAINSEED_STORY, { preview: false });
    } catch (error) {
      showError('story.js 里的剧情暂时无法读取：' + (error && error.message ? error.message : '格式不正确') + '。');
      return;
    }

    renderTitleUI();
    refreshPreviewBadge();
    coverBgId = getCoverBgId();
    applyBackground(coverBgId, { force: true });
    updateNowPlaying();
    refreshAudioHint();
    state.mode = 'title';
    els.player.dataset.mode = 'title';
    els.player.classList.add('is-title');
    els.player.classList.remove('is-started');
    els.errorScreen.hidden = true;
  }

  init();
})();
