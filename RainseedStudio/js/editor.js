/* Rainseed Studio · visual story editor (classic script, file:// friendly) */
(function () {
  'use strict';

  var Core = window.RainseedCore;
  var DRAFT_KEY = 'rainseed.studio.draft.v1';
  var WORLD_W = 30000;
  var WORLD_H = 20000;
  var MIN_ZOOM = 0.28;
  var MAX_ZOOM = 1.9;
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var manifest = window.RAINSEED_MANIFEST || {};

  var IMAGE_EXTS = ['.png', '.jpg', '.jpeg', '.webp', '.avif', '.svg'];
  var VIDEO_EXTS = ['.webm', '.mp4', '.ogv', '.mov'];
  var AUDIO_EXTS = ['.wav', '.mp3', '.ogg', '.m4a', '.aac', '.flac'];
  var ASSET_DB_NAME = 'rainseed.studio.assets.v1';
  var ASSET_DB_VERSION = 1;
  var ASSET_STORE_NAME = 'assets';
  var cachedAssets = new Map();
  var assetPreviewUrls = new Map();

  var ASSET_KIND_ORDER = ['background', 'video', 'bgm', 'voice'];
  var ASSET_KINDS = {
    background: {
      label: '背景图',
      pickLabel: '背景图',
      prefix: 'bg_',
      folder: 'backgrounds',
      exts: IMAGE_EXTS,
      accept: 'image/svg+xml,image/png,image/jpeg,image/webp,image/avif,.svg,.png,.jpg,.jpeg,.webp,.avif',
      tip: '<strong>背景图</strong>：选择或拖入图片，立即用本地对象 URL 预览。Blob 存入 IndexedDB，规范化路径为 <code>replaceables/backgrounds/&lt;文件名&gt;</code>。'
    },
    video: {
      label: '角色立绘 / 视频',
      pickLabel: '立绘或视频',
      prefix: 'char_',
      folder: 'characters',
      exts: IMAGE_EXTS.concat(VIDEO_EXTS),
      portraitExts: IMAGE_EXTS,
      videoExts: VIDEO_EXTS,
      accept: 'image/png,image/jpeg,image/webp,image/avif,image/svg+xml,video/webm,video/mp4,video/ogg,.png,.jpg,.jpeg,.webp,.avif,.svg,.webm,.mp4,.ogv,.mov',
      defaultColor: '#a8cce8',
      tip: '<strong>角色立绘 / 视频</strong>：图片写入 <code>characters[id].portrait</code>，视频写入 <code>characters[id].video</code>；规范化路径为 <code>replaceables/characters/&lt;角色ID&gt;/&lt;文件名&gt;</code>。'
    },
    bgm: {
      label: 'BGM',
      pickLabel: 'BGM 文件',
      prefix: 'bgm_',
      folder: 'bgm',
      exts: AUDIO_EXTS,
      accept: 'audio/wav,audio/mpeg,audio/ogg,audio/mp4,audio/aac,audio/flac,.wav,.mp3,.ogg,.m4a,.aac,.flac',
      tip: '<strong>BGM</strong>：选择音乐文件，填写资源 ID、显示名和单曲音量。规范化路径为 <code>replaceables/bgm/&lt;文件名&gt;</code>，音量写入 0–1 的 <code>volume</code>。'
    },
    voice: {
      label: '语音',
      pickLabel: '语音文件',
      prefix: 'char_',
      folder: 'voice',
      exts: AUDIO_EXTS,
      accept: 'audio/wav,audio/mpeg,audio/ogg,audio/mp4,audio/aac,audio/flac,.wav,.mp3,.ogg,.m4a,.aac,.flac',
      defaultColor: '#c2d9b6',
      tip: '<strong>语音</strong>：登记为角色的默认 <code>voice</code>；规范化路径为 <code>replaceables/voice/&lt;角色ID&gt;/&lt;文件名&gt;</code>。节点里单独填写的语音路径仍然优先。'
    }
  };

  var assetState = {
    initialized: false,
    kind: 'background',
    drafts: {},
    returnFocus: null,
    db: null,
    dbReady: null,
    dbError: '',
    savingAsset: false,
    exporting: false
  };

  var TYPE_SUBTITLE = {
    scene: '舞台换景 · 转场后自动继续',
    event: '旁白与事件 · 点击或空格继续',
    dialogue: '角色台词 · 配表情、语音与角色画面',
    choice: '玩家选择 · 每个选项通往一个节点',
    ending: '终幕 · 展示结局卡并收束故事线',
    direction: '表演备注 · 配上角色表情与画外音'
  };

  var ICONS = {
    scene: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.2" y="5" width="17.6" height="14" rx="2.2" stroke="currentColor" stroke-width="1.7"/><circle cx="8.1" cy="9.8" r="1.35" fill="currentColor"/><path d="m20.5 15.2-4.7-4.7L5.2 20.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    event: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 3.2 1.9 5.5 5.5 1.9-5.5 1.9-1.9 5.5-1.9-5.5-5.5-1.9 5.5-1.9L12 3.2Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m18.8 16.3.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" fill="currentColor"/></svg>',
    dialogue: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.2 5.4h15.6v10.2H10l-5.8 4.1v-4.1H4.2V5.4Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8 9.4h8M8 12.5h5.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    choice: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="5" cy="12" r="2" stroke="currentColor" stroke-width="1.7"/><circle cx="19" cy="5.8" r="2" stroke="currentColor" stroke-width="1.7"/><circle cx="19" cy="18.2" r="2" stroke="currentColor" stroke-width="1.7"/><path d="M7 11.2c4.8 0 4.3-5.2 10-5.2M7 12.8c4.8 0 4.3 5.2 10 5.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    ending: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.3 21V4.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M6.3 5.2h10.9l-2.1 3.7 2.1 3.7H6.3" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m8.4 17.2.75 1.9 1.9.75-1.9.75-.75 1.9-.75-1.9-1.9-.75 1.9-.75.75-1.9Z" fill="currentColor"/></svg>',
    direction: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 10.2v3.6M8 7v10M12 4.2v15.6M16 8.2v7.6M20 10.6v2.8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M15.5 8.5V6.8a2 2 0 0 0-2-2H6.8a2 2 0 0 0-2 2v6.7a2 2 0 0 0 2 2h1.7" stroke="currentColor" stroke-width="1.6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 7.2h14M9.3 7.2V4.8h5.4v2.4M7 7.2l.8 12.1h8.4L17 7.2M10 10.4v5.6M14 10.4v5.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/><path d="m7.8 12.2 2.8 2.8 5.6-5.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4.2 21 19.5H3L12 4.2Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 9.5v4.8M12 17.1h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };

  var els = {
    storyCrumb: document.getElementById('storyCrumb'),
    savePill: document.getElementById('savePill'),
    saveStatus: document.getElementById('saveStatus'),
    btnSave: document.getElementById('btnSave'),
    btnImport: document.getElementById('btnImport'),
    btnExport: document.getElementById('btnExport'),
    btnPreview: document.getElementById('btnPreview'),
    btnAssets: document.getElementById('btnAssets'),
    btnAssetMenu: document.getElementById('btnAssetMenu'),
    btnExportZip: document.getElementById('btnExportZip'),
    btnPackage: document.getElementById('btnPackage'),
    palette: document.getElementById('palette'),
    statGrid: document.getElementById('statGrid'),
    leftValidation: document.getElementById('leftValidation'),
    viewport: document.getElementById('viewport'),
    world: document.getElementById('world'),
    edgesSvg: document.getElementById('edgesSvg'),
    edgeDefs: document.getElementById('edgeDefs'),
    edgesLayer: document.getElementById('edgesLayer'),
    tempEdge: document.getElementById('tempEdge'),
    nodesLayer: document.getElementById('nodesLayer'),
    addWrap: document.getElementById('addWrap'),
    btnAddMenu: document.getElementById('btnAddMenu'),
    addMenu: document.getElementById('addMenu'),
    btnZoomOut: document.getElementById('btnZoomOut'),
    zoomReadout: document.getElementById('zoomReadout'),
    btnZoomIn: document.getElementById('btnZoomIn'),
    btnFit: document.getElementById('btnFit'),
    btnFocus: document.getElementById('btnFocus'),
    emptyCanvas: document.getElementById('emptyCanvas'),
    btnEmptyAdd: document.getElementById('btnEmptyAdd'),
    inspector: document.getElementById('inspector'),
    inspectorBody: document.getElementById('inspectorBody'),
    inspectorScrim: document.getElementById('inspectorScrim'),
    importFile: document.getElementById('importFile'),
    quickAssetInput: document.getElementById('quickAssetInput'),
    packageModal: document.getElementById('packageModal'),
    assetModal: document.getElementById('assetModal'),
    assetTabs: document.getElementById('assetTabs'),
    assetKindTip: document.getElementById('assetKindTip'),
    assetDropzone: document.getElementById('assetDropzone'),
    btnChooseAsset: document.getElementById('btnChooseAsset'),
    assetFileInput: document.getElementById('assetFileInput'),
    assetFileName: document.getElementById('assetFileName'),
    assetFileNameHint: document.getElementById('assetFileNameHint'),
    assetTargetFolder: document.getElementById('assetTargetFolder'),
    assetFields: document.getElementById('assetFields'),
    assetError: document.getElementById('assetError'),
    assetSuccess: document.getElementById('assetSuccess'),
    btnRegisterAsset: document.getElementById('btnRegisterAsset'),
    assetMapList: document.getElementById('assetMapList'),
    assetSaveBar: document.getElementById('assetSaveBar'),
    assetSaveTitle: document.getElementById('assetSaveTitle'),
    assetSaveNotice: document.getElementById('assetSaveNotice'),
    assetCacheSummary: document.getElementById('assetCacheSummary'),
    toast: document.getElementById('toast')
  };

  var state = {
    story: null,
    selectedId: null,
    nodeById: new Map(),
    cardEls: new Map(),
    zoom: 1,
    panX: 0,
    panY: 0,
    drag: null,
    pan: null,
    connect: null,
    edgeFrame: 0,
    saveTimer: null,
    lastSavedAt: null,
    toastTimer: null,
    previewWin: null,
    previewNodeId: null,
    previewPingTimer: null,
    modalReturnFocus: null
  };

  function esc(value) {
    return String(value === undefined || value === null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function isCompact() {
    return window.matchMedia('(max-width: 900px)').matches;
  }

  function emptyStory() {
    return Core.normalizeStory({
      meta: {
        title: '未命名故事',
        author: '',
        tagline: '',
        description: '',
        startNodeId: ''
      },
      nodes: []
    });
  }

  function buildDraftPayload() {
    return {
      format: 'rainseed.studio.draft',
      version: 1,
      savedAt: new Date().toISOString(),
      story: Core.cleanStory(state.story),
      manifest: JSON.parse(JSON.stringify(manifest || {}))
    };
  }

  function loadDraft() {
    var raw = Core.readStorage(DRAFT_KEY, '');
    if (!raw) return null;
    try {
      var payload = JSON.parse(raw);
      var candidate = payload && payload.story ? payload.story : payload;
      if (!candidate || !Array.isArray(candidate.nodes)) return null;
      return {
        story: Core.normalizeStory(candidate),
        savedAt: payload && payload.savedAt ? payload.savedAt : '',
        manifest: payload && payload.manifest && typeof payload.manifest === 'object' && !Array.isArray(payload.manifest) ? payload.manifest : null
      };
    } catch (error) {
      return null;
    }
  }

  function formatHourMinute(value) {
    var date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime())) return '';
    return String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0');
  }

  function setSaveState(kind, message) {
    els.savePill.dataset.state = kind;
    els.saveStatus.textContent = message;
    els.savePill.title = message;
  }

  function rebuildIndex() {
    state.nodeById = new Map();
    state.story.nodes.forEach(function (node) {
      state.nodeById.set(node.id, node);
    });
  }

  function existingIdMap() {
    var ids = {};
    state.story.nodes.forEach(function (node) {
      ids[node.id] = true;
    });
    return ids;
  }

  function getSelectedNode() {
    return state.selectedId ? state.nodeById.get(state.selectedId) || null : null;
  }

  function nodeTitle(node) {
    if (!node) return '';
    var label = Core.text(node.label).trim();
    if (label) return label;
    if (node.type === 'ending' && Core.text(node.endingTitle).trim()) return node.endingTitle.trim();
    var def = Core.TYPE_MAP[node.type] || Core.TYPE_MAP.event;
    return def.defaultLabel;
  }

  function shortText(value, max) {
    var str = Core.text(value).replace(/\s+/g, ' ').trim();
    if (str.length <= max) return str;
    return str.slice(0, Math.max(1, max - 1)) + '…';
  }

  function characterLabel(id) {
    var entry = Core.resolveChar(manifest, id);
    return entry ? Core.text(entry.name) || id : id;
  }

  function backgroundLabel(id) {
    var entry = Core.resolveBackground(manifest, id);
    return entry ? Core.text(entry.name) || id : id;
  }

  function bgmLabel(id) {
    if (id === '__stop__') return '停止 BGM';
    var entry = Core.resolveBgm(manifest, id);
    return entry ? Core.text(entry.name) || id : id;
  }

  function updateHeaderMeta() {
    var title = Core.text(state.story.meta.title).trim() || '未命名故事';
    els.storyCrumb.textContent = title;
    els.storyCrumb.title = title;
    document.title = title + ' · Rainseed Studio 编辑器';
  }

  function toast(message, isError) {
    window.clearTimeout(state.toastTimer);
    els.toast.textContent = message;
    els.toast.className = 'toast is-visible' + (isError ? ' is-error' : '');
    state.toastTimer = window.setTimeout(function () {
      els.toast.className = 'toast' + (isError ? ' is-error' : '');
    }, isError ? 4600 : 3400);
  }

  /* ---------- draft / export / import ---------- */

  function saveDraft(manual) {
    if (state.saveTimer) {
      window.clearTimeout(state.saveTimer);
      state.saveTimer = null;
    }
    var ok = Core.writeStorage(DRAFT_KEY, JSON.stringify(buildDraftPayload()));
    if (ok) {
      state.lastSavedAt = new Date();
      setSaveState('saved', (manual ? '草稿已保存 · ' : '自动保存 · ') + formatHourMinute(state.lastSavedAt));
      if (manual) toast('草稿已保存到这个浏览器；下次打开编辑器会自动恢复。');
    } else {
      setSaveState('error', '本地存储不可用');
      if (manual) toast('这个浏览器不允许本地存储，草稿无法保存；你仍然可以导出 story.js。', true);
    }
    return ok;
  }

  function saveDraftSoon() {
    if (state.saveTimer) window.clearTimeout(state.saveTimer);
    setSaveState('saving', '正在自动保存…');
    state.saveTimer = window.setTimeout(function () {
      state.saveTimer = null;
      saveDraft(false);
    }, 520);
  }

  function flushDraftOnExit() {
    if (!state.saveTimer) return;
    window.clearTimeout(state.saveTimer);
    state.saveTimer = null;
    Core.writeStorage(DRAFT_KEY, JSON.stringify(buildDraftPayload()));
  }

  function prepareExportStory(startOverride) {
    var copy = Core.cleanStory(state.story);
    copy.meta.updatedAt = new Date().toISOString();
    if (startOverride && copy.nodes.some(function (node) { return node.id === startOverride; })) {
      copy.meta.startNodeId = startOverride;
    }
    return copy;
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1800);
  }

  function exportStory() {
    var story = prepareExportStory();
    var code = [
      '/*',
      ' * Rainseed Studio · story export',
      ' * 由创作编辑器导出；作为全局变量 window.RAINSEED_STORY 供运行端读取。',
      ' * 资源映射仍然保存在同一目录的 manifest.js。',
      ' */',
      'window.RAINSEED_STORY = ' + JSON.stringify(story, null, 2) + ';',
      ''
    ].join('\n');
    downloadBlob(new Blob([code], { type: 'text/javascript;charset=utf-8' }), 'story.js');
    saveDraft(false);
    toast('已导出 story.js。把它放回项目根目录覆盖旧文件，玩家端就会读到新剧情。');
  }

  function parseStoryFileText(sourceText) {
    var source = Core.text(sourceText).replace(/^\uFEFF/, '').trim();
    if (!source) throw new Error('文件是空的');
    var assignment = /(?:window\.)?RAINSEED_STORY\s*=/.exec(source);
    var payload = source;
    if (assignment) {
      payload = source.slice(assignment.index + assignment[0].length).trim();
    } else if (source.charAt(0) !== '{') {
      throw new Error('没有找到 window.RAINSEED_STORY 赋值或 JSON 对象');
    }
    payload = payload.replace(/;\s*$/, '').trim();
    try {
      return JSON.parse(payload);
    } catch (error) {
      throw new Error('不是有效的 story.js 导出格式');
    }
  }

  function readFileText(file) {
    if (file && typeof file.text === 'function') return file.text();
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result)); };
      reader.onerror = function () { reject(new Error('读取文件失败')); };
      reader.readAsText(file);
    });
  }

  function importFromText(sourceText) {
    var raw;
    try {
      raw = parseStoryFileText(sourceText);
      if (!raw || typeof raw !== 'object' || !Array.isArray(raw.nodes)) {
        throw new Error('没有找到 nodes 数组');
      }
      var rawNodes = raw.nodes.filter(function (node) {
        return node && typeof node === 'object' && !Array.isArray(node);
      });
      if (!rawNodes.length) throw new Error('文件里没有可用节点');

      var seen = {};
      var repaired = 0;
      rawNodes.forEach(function (node) {
        var id = Core.text(node.id).trim();
        if (!id || seen[id]) repaired += 1;
        else seen[id] = true;
      });

      var normalized = Core.normalizeStory(raw);
      if (!normalized.nodes.length) throw new Error('文件里没有可用节点');
      if (state.story.nodes.length && !window.confirm('导入会替换当前画布上的剧情。草稿会被新内容覆盖，继续吗？')) {
        return;
      }

      state.story = normalized;
      state.selectedId = null;
      state.zoom = 1;
      rebuildIndex();
      refreshDatalists();
      renderAll();
      syncInspectorDrawer(false);
      window.requestAnimationFrame(fitView);
      saveDraft(false);
      toast('已导入 ' + normalized.nodes.length + ' 个节点' +
        (repaired ? '；已修复 ' + repaired + ' 个缺失或重复的节点 ID' : '') + '。');
    } catch (error) {
      toast('导入失败：' + (error && error.message ? error.message : '无法读取这个文件') +
        '。请选择编辑器导出的 story.js。', true);
    }
  }

  /* ---------- datalists ---------- */

  function datalistOptions(entries, selectedNotNeeded) {
    return entries.map(function (entry) {
      return '<option value="' + esc(entry.value) + '">' + esc(entry.label) + '</option>';
    }).join('');
  }

  function refreshDatalists() {
    var existing = document.getElementById('runtimeDatalists');
    if (existing) existing.remove();
    var wrap = document.createElement('div');
    wrap.id = 'runtimeDatalists';
    wrap.hidden = true;

    var nodeOptions = state.story.nodes.map(function (node) {
      return { value: node.id, label: nodeTitle(node) + ' · ' + (Core.TYPE_MAP[node.type] || Core.TYPE_MAP.event).label };
    });
    var charEntries = manifest && manifest.characters ? manifest.characters : {};
    var bgEntries = manifest && manifest.backgrounds ? manifest.backgrounds : {};
    var bgmEntries = manifest && manifest.bgm ? manifest.bgm : {};
    var characterOptions = Object.keys(charEntries).map(function (id) {
      var entry = charEntries[id] || {};
      return { value: id, label: Core.text(entry.name) || id };
    });
    var backgroundOptions = Object.keys(bgEntries).map(function (id) {
      var entry = bgEntries[id] || {};
      return { value: id, label: Core.text(entry.name) || id };
    });
    var bgmOptions = Object.keys(bgmEntries).map(function (id) {
      var entry = bgmEntries[id] || {};
      return { value: id, label: Core.text(entry.name) || id };
    });
    bgmOptions.push({ value: '__stop__', label: '停止当前 BGM（淡出）' });

    wrap.innerHTML =
      '<datalist id="nodeIdOptions">' + datalistOptions(nodeOptions) + '</datalist>' +
      '<datalist id="characterIdOptions">' + datalistOptions(characterOptions) + '</datalist>' +
      '<datalist id="backgroundIdOptions">' + datalistOptions(backgroundOptions) + '</datalist>' +
      '<datalist id="bgmIdOptions">' + datalistOptions(bgmOptions) + '</datalist>';
    document.body.appendChild(wrap);
  }

  /* ---------- palette & add menu ---------- */

  function paletteItemMarkup(def) {
    return '<button class="palette-item" type="button" data-add-type="' + esc(def.type) + '" style="--type-color:' + esc(def.color) + '" title="添加' + esc(def.label) + '">' +
      '<span class="palette-icon">' + ICONS[def.type] + '</span>' +
      '<span class="palette-copy"><strong>' + esc(def.label) + '</strong><small>' + esc(def.desc) + '</small></span>' +
      '<span class="palette-plus" aria-hidden="true">＋</span>' +
      '</button>';
  }

  function addMenuItemMarkup(def) {
    return '<button class="add-menu-item" type="button" data-add-type="' + esc(def.type) + '" style="--type-color:' + esc(def.color) + '">' +
      '<span class="palette-icon">' + ICONS[def.type] + '</span>' +
      '<span class="add-menu-copy"><strong>' + esc(def.label) + '</strong><small>' + esc(def.desc) + '</small></span>' +
      '<span class="add-menu-plus" aria-hidden="true">＋</span>' +
      '</button>';
  }

  function buildPalette() {
    els.palette.innerHTML = Core.TYPE_LIST.map(paletteItemMarkup).join('');
    els.addMenu.innerHTML = Core.TYPE_LIST.map(addMenuItemMarkup).join('');
  }

  function openAddMenu() {
    els.addMenu.hidden = false;
    els.btnAddMenu.setAttribute('aria-expanded', 'true');
  }

  function closeAddMenu() {
    if (!els.addMenu.hidden) {
      els.addMenu.hidden = true;
      els.btnAddMenu.setAttribute('aria-expanded', 'false');
    }
  }

  function toggleAddMenu() {
    if (els.addMenu.hidden) openAddMenu();
    else closeAddMenu();
  }

  /* ---------- view transform ---------- */

  function applyView() {
    els.world.style.transform = 'translate(' + state.panX + 'px, ' + state.panY + 'px) scale(' + state.zoom + ')';
    els.zoomReadout.textContent = Math.round(state.zoom * 100) + '%';
    var s = (28 * state.zoom).toFixed(2) + 'px ' + (28 * state.zoom).toFixed(2) + 'px, ' +
      (140 * state.zoom).toFixed(2) + 'px ' + (140 * state.zoom).toFixed(2) + 'px';
    var p = state.panX.toFixed(1) + 'px ' + state.panY.toFixed(1) + 'px, ' + state.panX.toFixed(1) + 'px ' + state.panY.toFixed(1) + 'px';
    els.viewport.style.backgroundSize = s;
    els.viewport.style.backgroundPosition = p;
  }

  function zoomAt(factor, anchorX, anchorY) {
    var previous = state.zoom;
    var next = clamp(previous * factor, MIN_ZOOM, MAX_ZOOM);
    if (Math.abs(next - previous) < 0.0001) return;
    var ratio = next / previous;
    state.panX = anchorX - (anchorX - state.panX) * ratio;
    state.panY = anchorY - (anchorY - state.panY) * ratio;
    state.zoom = next;
    applyView();
    if (state.connect) updateConnectHover(state.connect.lastX, state.connect.lastY, true);
  }

  function fitView() {
    var vw = els.viewport.clientWidth;
    var vh = els.viewport.clientHeight;
    if (!vw || !vh) return;
    var nodes = state.story.nodes;
    if (!nodes.length) {
      state.zoom = 1;
      state.panX = vw / 2 - 340;
      state.panY = vh / 2 - 170;
      applyView();
      return;
    }
    var minX = Infinity;
    var minY = Infinity;
    var maxX = -Infinity;
    var maxY = -Infinity;
    nodes.forEach(function (node) {
      var card = state.cardEls.get(node.id);
      var w = card ? card.offsetWidth : 216;
      var h = card ? card.offsetHeight : 170;
      minX = Math.min(minX, node.x);
      minY = Math.min(minY, node.y);
      maxX = Math.max(maxX, node.x + w);
      maxY = Math.max(maxY, node.y + h);
    });
    var boundsW = Math.max(1, maxX - minX);
    var boundsH = Math.max(1, maxY - minY);
    var sidePad = 54;
    var topPad = 66;
    var bottomPad = 76;
    var scale = Math.min((vw - sidePad * 2) / boundsW, (vh - topPad - bottomPad) / boundsH, 0.96);
    scale = clamp(scale, MIN_ZOOM, MAX_ZOOM);
    state.zoom = scale;
    state.panX = sidePad + ((vw - sidePad * 2) - boundsW * scale) / 2 - minX * scale;
    state.panY = topPad + ((vh - topPad - bottomPad) - boundsH * scale) / 2 - minY * scale;
    applyView();
  }

  function centerOnNode(node, minZoom) {
    if (!node) return;
    var vw = els.viewport.clientWidth;
    var vh = els.viewport.clientHeight;
    var card = state.cardEls.get(node.id);
    var w = card ? card.offsetWidth : 216;
    var h = card ? card.offsetHeight : 170;
    state.zoom = clamp(Math.max(state.zoom, minZoom || 0.76), MIN_ZOOM, MAX_ZOOM);
    state.panX = vw / 2 - (node.x + w / 2) * state.zoom;
    state.panY = vh / 2 - (node.y + h / 2) * state.zoom;
    applyView();
  }

  function clientToWorld(clientX, clientY) {
    var rect = els.viewport.getBoundingClientRect();
    return {
      x: (clientX - rect.left - state.panX) / state.zoom,
      y: (clientY - rect.top - state.panY) / state.zoom
    };
  }

  /* ---------- node cards ---------- */

  function tagMarkup(text, extraClass, withDot) {
    return '<span class="node-tag ' + (extraClass || '') + '">' +
      (withDot ? '<span class="node-tag-dot"></span>' : '') + esc(text) + '</span>';
  }

  function nodeCardMarkup(node) {
    var def = Core.TYPE_MAP[node.type] || Core.TYPE_MAP.event;
    var title = nodeTitle(node);
    var preview = '';
    var previewEmpty = false;
    var tags = [];
    var choiceMarkup = '';
    var outputPort = '';
    var backgroundId = Core.text(node.backgroundId).trim();
    var bgmId = Core.text(node.bgmId).trim();

    if (node.type === 'scene') {
      var parts = [];
      if (backgroundId) parts.push('背景 · ' + backgroundLabel(backgroundId));
      if (bgmId === '__stop__') parts.push('停止 BGM');
      else if (bgmId) parts.push('BGM · ' + bgmLabel(bgmId));
      preview = parts.length ? parts.join('\n') : '尚未设置背景与 BGM';
      previewEmpty = !parts.length;
    } else if (node.type === 'event') {
      preview = node.text;
      previewEmpty = !Core.text(node.text).trim();
    } else if (node.type === 'dialogue' || node.type === 'direction') {
      preview = node.text;
      previewEmpty = !Core.text(node.text).trim();
      var speakerId = Core.text(node.speakerId).trim();
      if (speakerId) {
        tags.push(tagMarkup(characterLabel(speakerId), 'is-speaker', true));
      } else {
        tags.push(tagMarkup(node.type === 'direction' ? '演出手记' : '未设角色', 'is-warn', false));
      }
      if (Core.text(node.expression).trim()) tags.push(tagMarkup(Core.text(node.expression).trim(), '', false));
      if (Core.text(node.voice).trim()) tags.push(tagMarkup('♪ 语音', 'is-voice', false));
    } else if (node.type === 'ending') {
      preview = node.text;
      previewEmpty = !Core.text(node.text).trim();
      if (!Core.text(node.endingTitle).trim()) tags.push(tagMarkup('未填写结局标题', 'is-warn', false));
    } else if (node.type === 'choice') {
      preview = node.prompt;
      previewEmpty = !Core.text(node.prompt).trim();
      var options = Array.isArray(node.options) ? node.options : [];
      choiceMarkup = '<div class="node-options">' + options.map(function (option, index) {
        var target = Core.text(option.target).trim();
        var missing = !target || !state.nodeById.has(target);
        var optText = Core.text(option.text).trim() || '（未填写选项）';
        return '<div class="node-option-row' + (missing ? ' is-missing' : '') + '" title="' + esc(missing ? '尚未连接目标节点' : '→ ' + target) + '">' +
          '<span class="node-option-num">' + (index + 1) + '</span>' +
          '<span class="node-option-text">' + esc(optText) + '</span>' +
          '<button class="port port-out" type="button" data-port-index="' + index + '" title="拖到目标节点，连接这个选项" aria-label="拖动连线：选项 ' + (index + 1) + '"></button>' +
          '</div>';
      }).join('') + '</div>';
    }

    if (backgroundId && node.type !== 'scene') tags.push(tagMarkup('舞台 · ' + backgroundLabel(backgroundId), '', false));
    if (bgmId && node.type !== 'scene') tags.push(tagMarkup(bgmId === '__stop__' ? '停止 BGM' : 'BGM · ' + bgmLabel(bgmId), '', false));

    if (node.type !== 'ending' && node.type !== 'choice') {
      var nextTarget = node.next && node.next[0];
      if (!nextTarget) {
        tags.push(tagMarkup('尚未连接下一幕', 'is-warn', false));
      } else if (!state.nodeById.has(nextTarget)) {
        tags.push(tagMarkup('下一节点缺失', 'is-warn', false));
      }
      outputPort = '<button class="port port-out node-main-port" type="button" data-port-main="1" title="拖到另一张卡片，建立连线" aria-label="从节点 ' + esc(node.id) + ' 拖出连线"></button>';
    }

    var previewText = previewEmpty ? defaultEmptyPreview(node) : preview;
    var previewMarkup = '<div class="node-preview' + (previewEmpty ? ' is-empty' : '') + '">' + esc(previewText) + '</div>';
    var tagsMarkup = tags.length ? '<div class="node-tags">' + tags.join('') + '</div>' : '';

    return '<span class="port port-in" aria-hidden="true"></span>' +
      '<div class="node-head">' +
        '<span class="node-icon">' + ICONS[def.type] + '</span>' +
        '<span class="node-kind">' + esc(def.label) + '</span>' +
        '<span class="node-id" title="节点 ID：' + esc(node.id) + '">' + esc(node.id) + '</span>' +
      '</div>' +
      '<div class="node-title">' + esc(title) + '</div>' +
      previewMarkup +
      tagsMarkup +
      choiceMarkup +
      outputPort;
  }

  function defaultEmptyPreview(node) {
    if (node.type === 'event') return '还没有填写事件文字…';
    if (node.type === 'ending') return '还没有填写结局文字…';
    if (node.type === 'direction') return '还没有填写表情或语音备注…';
    if (node.type === 'choice') return '还没有填写分支提问…';
    if (node.type === 'dialogue') return '还没有填写角色台词…';
    return '';
  }

  function renderNodeCard(card, node) {
    var def = Core.TYPE_MAP[node.type] || Core.TYPE_MAP.event;
    card.className = 'node-card type-' + node.type + (state.selectedId === node.id ? ' is-selected' : '');
    card.style.left = node.x + 'px';
    card.style.top = node.y + 'px';
    card.style.setProperty('--type-color', def.color);
    card.dataset.nodeId = node.id;
    card.innerHTML = nodeCardMarkup(node);
  }

  function renderNodes() {
    els.nodesLayer.innerHTML = '';
    state.cardEls = new Map();
    state.story.nodes.forEach(function (node) {
      var card = document.createElement('article');
      card.className = 'node-card type-' + node.type;
      card.dataset.nodeId = node.id;
      card.setAttribute('aria-label', nodeTitle(node) + '，' + (Core.TYPE_MAP[node.type] || Core.TYPE_MAP.event).label + '节点');
      els.nodesLayer.appendChild(card);
      state.cardEls.set(node.id, card);
      renderNodeCard(card, node);
    });
    els.emptyCanvas.hidden = state.story.nodes.length > 0;
  }

  function refreshCard(nodeId) {
    var node = state.nodeById.get(nodeId);
    var card = state.cardEls.get(nodeId);
    if (node && card) renderNodeCard(card, node);
  }

  function refreshAllCards() {
    state.story.nodes.forEach(function (node) {
      refreshCard(node.id);
    });
  }

  function setSelectionClasses() {
    state.cardEls.forEach(function (card, id) {
      card.classList.toggle('is-selected', id === state.selectedId);
    });
  }

  /* ---------- edges ---------- */

  function buildEdgeDefs() {
    els.edgeDefs.innerHTML = Core.TYPE_LIST.map(function (def) {
      return '<marker id="arrow-' + def.type + '" viewBox="0 0 10 10" refX="8.4" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">' +
        '<path d="M 0.5 0.8 L 9.2 5 L 0.5 9.2 Z" fill="' + def.color + '"></path>' +
        '</marker>';
    }).join('');
  }

  function edgePath(fx, fy, tx, ty) {
    var dx = Math.max(48, Math.abs(tx - fx) * 0.42);
    return 'M ' + fx.toFixed(1) + ' ' + fy.toFixed(1) +
      ' C ' + (fx + dx).toFixed(1) + ' ' + fy.toFixed(1) + ', ' +
      (tx - dx).toFixed(1) + ' ' + ty.toFixed(1) + ', ' +
      tx.toFixed(1) + ' ' + ty.toFixed(1);
  }

  function portWorldPoint(card, port, node) {
    var cardRect = card.getBoundingClientRect();
    var portRect = port.getBoundingClientRect();
    return {
      x: node.x + (portRect.left + portRect.width / 2 - cardRect.left) / state.zoom,
      y: node.y + (portRect.top + portRect.height / 2 - cardRect.top) / state.zoom
    };
  }

  function appendEdge(sourceNode, targetNode, optionIndex, port) {
    var sourceCard = state.cardEls.get(sourceNode.id);
    var targetCard = state.cardEls.get(targetNode.id);
    if (!sourceCard || !targetCard || !port) return;
    var def = Core.TYPE_MAP[sourceNode.type] || Core.TYPE_MAP.event;
    var start = portWorldPoint(sourceCard, port, sourceNode);
    var endX = targetNode.x - 2;
    var endY = targetNode.y + (targetCard ? targetCard.offsetHeight : 160) / 2;
    var d = edgePath(start.x, start.y, endX, endY);

    var group = document.createElementNS(SVG_NS, 'g');
    group.setAttribute('class', 'edge-group');
    group.setAttribute('data-edge-from', sourceNode.id);
    group.setAttribute('data-edge-option', String(optionIndex));
    group.setAttribute('data-edge-target', targetNode.id);

    var hit = document.createElementNS(SVG_NS, 'path');
    hit.setAttribute('class', 'edge-hit');
    hit.setAttribute('d', d);
    var title = document.createElementNS(SVG_NS, 'title');
    title.textContent = '点击删除连线：' + nodeTitle(sourceNode) + ' → ' + nodeTitle(targetNode);
    hit.appendChild(title);

    var halo = document.createElementNS(SVG_NS, 'path');
    halo.setAttribute('class', 'edge-halo');
    halo.setAttribute('d', d);

    var line = document.createElementNS(SVG_NS, 'path');
    line.setAttribute('class', 'edge-line');
    line.setAttribute('d', d);
    line.setAttribute('marker-end', 'url(#arrow-' + sourceNode.type + ')');
    line.style.setProperty('--edge-color', def.color);

    group.appendChild(hit);
    group.appendChild(halo);
    group.appendChild(line);
    els.edgesLayer.appendChild(group);
  }

  function renderEdges() {
    els.edgesLayer.innerHTML = '';
    state.story.nodes.forEach(function (node) {
      var sourceCard = state.cardEls.get(node.id);
      if (!sourceCard) return;
      if (node.type === 'choice') {
        (node.options || []).forEach(function (option, index) {
          var targetId = Core.text(option.target).trim();
          var target = targetId ? state.nodeById.get(targetId) : null;
          var port = sourceCard.querySelector('[data-port-index="' + index + '"]');
          if (target && target.id !== node.id) appendEdge(node, target, index, port);
        });
      } else if (node.type !== 'ending') {
        var targetId = node.next && node.next[0];
        var target = targetId ? state.nodeById.get(targetId) : null;
        var port = sourceCard.querySelector('[data-port-main="1"]');
        if (target && target.id !== node.id) appendEdge(node, target, -1, port);
      }
    });
  }

  function scheduleEdgeRender() {
    if (state.edgeFrame) return;
    state.edgeFrame = window.requestAnimationFrame(function () {
      state.edgeFrame = 0;
      renderEdges();
    });
  }

  function deleteEdge(fromId, optionIndex) {
    var node = state.nodeById.get(fromId);
    if (!node) return;
    var targetId = '';
    var targetNode = null;
    if (node.type === 'choice' && optionIndex >= 0) {
      var option = node.options[optionIndex];
      if (!option || !Core.text(option.target).trim()) return;
      targetId = Core.text(option.target).trim();
      targetNode = state.nodeById.get(targetId);
      if (!window.confirm('删除这条连线？\n' + nodeTitle(node) + ' → ' + (targetNode ? nodeTitle(targetNode) : targetId))) return;
      option.target = '';
      Core.syncChoiceNext(node);
    } else {
      targetId = Core.text(node.next && node.next[0]).trim();
      if (!targetId) return;
      targetNode = state.nodeById.get(targetId);
      if (!window.confirm('删除这条连线？\n' + nodeTitle(node) + ' → ' + (targetNode ? nodeTitle(targetNode) : targetId))) return;
      node.next = [];
    }
    refreshCard(node.id);
    renderEdges();
    if (state.selectedId === node.id) renderInspector(true);
    refreshStructureUI();
    saveDraftSoon();
    toast('连线已删除，可以用圆点或属性面板重新连接。');
  }

  /* ---------- inspector: story overview ---------- */

  function mobileCloseMarkup() {
    return '<button class="insp-icon-btn insp-close" type="button" data-action="close-inspector" aria-label="关闭属性面板" title="关闭">' + ICONS.close + '</button>';
  }

  function statsMarkup(stats, overview) {
    var cls = overview ? 'overview-stat' : 'stat';
    if (overview) {
      return '' +
        '<div class="' + cls + '"><strong>' + stats.nodes + '</strong><span>节点</span></div>' +
        '<div class="' + cls + '"><strong>' + stats.choices + '</strong><span>分支</span></div>' +
        '<div class="' + cls + '"><strong>' + stats.endings + '</strong><span>结局</span></div>' +
        '<div class="' + cls + '"><strong>约' + stats.minutes + '分</strong><span>时长</span></div>';
    }
    return '' +
      '<div class="' + cls + '"><strong>' + stats.nodes + '</strong><span>节点</span></div>' +
      '<div class="' + cls + '"><strong>' + stats.choices + '</strong><span>分支</span></div>' +
      '<div class="' + cls + '"><strong>' + stats.endings + '</strong><span>结局</span></div>' +
      '<div class="' + cls + '"><strong>约 ' + stats.minutes + ' 分</strong><span>预计阅读</span></div>';
  }

  function leftValidationMarkup(issues) {
    var errors = issues.filter(function (issue) { return issue.level === 'error'; }).length;
    var warnings = issues.filter(function (issue) { return issue.level === 'warn'; }).length;
    if (errors) {
      return { cls: 'left-validation is-error', html: ICONS.alert + '<span>' + errors + ' 处结构问题待修正' + (warnings ? ' · ' + warnings + ' 处提醒' : '') + '</span>' };
    }
    if (warnings) {
      return { cls: 'left-validation is-warn', html: ICONS.alert + '<span>' + warnings + ' 处提醒 · 仍可从开场试玩</span>' };
    }
    return { cls: 'left-validation', html: ICONS.check + '<span>结构完整，可以试玩</span>' };
  }

  function checksMarkup(issues) {
    if (!issues.length) {
      return '<div class="check-ok">' + ICONS.check + '<span>结构完整，可以从开场一路走到结局。</span></div>';
    }
    return '<div class="check-list">' + issues.map(function (issue) {
      var link = issue.nodeId && state.nodeById.has(issue.nodeId);
      var inner = '<span>' + esc(issue.message) + '</span>' + (link ? '<span class="check-arrow" aria-hidden="true">→</span>' : '');
      if (link) {
        return '<button class="check-item is-' + esc(issue.level) + '" type="button" data-goto-node="' + esc(issue.nodeId) + '">' + inner + '</button>';
      }
      return '<div class="check-item is-' + esc(issue.level) + '">' + inner + '</div>';
    }).join('') + '</div>';
  }

  function storyInspectorMarkup() {
    var meta = state.story.meta;
    var nodes = state.story.nodes;
    var startOptions = nodes.length
      ? nodes.map(function (node) {
          return '<option value="' + esc(node.id) + '"' + (node.id === meta.startNodeId ? ' selected' : '') + '>' +
            esc(nodeTitle(node)) + ' · ' + esc((Core.TYPE_MAP[node.type] || Core.TYPE_MAP.event).label) + '</option>';
        }).join('')
      : '<option value="">还没有节点</option>';
    return '' +
      '<div class="insp-eyebrow">STORY OVERVIEW</div>' +
      '<div class="insp-title-row">' +
        '<div><h2 class="insp-title">故事总览</h2><p class="insp-subtitle">先定下名字与开场，故事就可以出发了。</p></div>' +
        mobileCloseMarkup() +
      '</div>' +
      '<div class="field"><label class="field-label" for="metaTitle">故事标题</label>' +
        '<input id="metaTitle" class="input" data-meta="title" value="' + esc(meta.title) + '" maxlength="70" placeholder="给故事起个名字"></div>' +
      '<div class="field"><label class="field-label" for="metaTagline">一句话钩子 <span>显示在标题页</span></label>' +
        '<input id="metaTagline" class="input" data-meta="tagline" value="' + esc(meta.tagline) + '" maxlength="120" placeholder="用一句话让人想点开始"></div>' +
      '<div class="field"><label class="field-label" for="metaAuthor">作者署名</label>' +
        '<input id="metaAuthor" class="input" data-meta="author" value="' + esc(meta.author) + '" maxlength="60" placeholder="你的名字"></div>' +
      '<div class="field"><label class="field-label" for="metaDescription">故事简介</label>' +
        '<textarea id="metaDescription" class="textarea" data-meta="description" placeholder="这段故事关于什么？">' + esc(meta.description) + '</textarea></div>' +
      '<div class="field"><label class="field-label" for="metaStart">开场节点 <span>玩家从这一枚开始</span></label>' +
        '<select id="metaStart" class="select" data-meta="startNodeId"' + (nodes.length ? '' : ' disabled') + '>' + startOptions + '</select></div>' +
      '<div class="insp-section">' +
        '<div class="insp-section-title"><span>结构一瞥</span><span class="insp-section-note">随编辑实时更新</span></div>' +
        '<div class="overview-stats" id="overviewStats">' + statsMarkup(Core.storyStats(state.story), true) + '</div>' +
        '<div id="inspectorChecks">' + checksMarkup(Core.validateStory(state.story)) + '</div>' +
      '</div>' +
      '<div class="insp-footnote">草稿会自动保存在当前浏览器里。要让朋友玩到最新版本：导出 <strong>story.js</strong> → 覆盖项目根目录的文件 → 双击 <strong>export-playable.bat</strong>。</div>';
  }

  function refreshStructureUI() {
    if (!state.story) return;
    var stats = Core.storyStats(state.story);
    var issues = Core.validateStory(state.story);
    els.statGrid.innerHTML = statsMarkup(stats, false);
    var validation = leftValidationMarkup(issues);
    els.leftValidation.className = validation.cls;
    els.leftValidation.innerHTML = validation.html;
    var overview = document.getElementById('overviewStats');
    if (overview) overview.innerHTML = statsMarkup(stats, true);
    var checks = document.getElementById('inspectorChecks');
    if (checks) checks.innerHTML = checksMarkup(issues);
  }

  /* ---------- inspector: node ---------- */

  function resolvedHintInfo(tone, message) {
    return { tone: tone, message: message };
  }

  function speakerHint(node) {
    var id = Core.text(node.speakerId).trim();
    var fallbackName = node.type === 'direction'
      ? Core.text(manifest.ui && manifest.ui.directionName) || '演出手记'
      : Core.text(manifest.ui && manifest.ui.unknownSpeakerName) || '未知声源';
    if (!id) return resolvedHintInfo('neutral', '留空：运行端使用「' + fallbackName + '」名牌。');
    var character = Core.resolveChar(manifest, id);
    if (!character) {
      return resolvedHintInfo('missing', 'manifest.js 未收录这个角色，运行时使用占位角色。');
    }
    var hasVideo = !!Core.assetSource(character.video);
    var hasPortrait = !!Core.text(character.portrait) ||
      !!(character.portraits && Object.keys(character.portraits).length);
    var bits = [];
    if (hasVideo) bits.push('视频');
    if (hasPortrait) bits.push('立绘');
    return resolvedHintInfo('ok', '角色：' + (Core.text(character.name) || id) + ' · ' + (bits.length ? bits.join(' / ') : '使用占位角色'));
  }

  function backgroundHint(node) {
    var id = Core.text(node.backgroundId).trim();
    if (!id) {
      return resolvedHintInfo('neutral', node.type === 'scene'
        ? '未设置背景：运行端会保留上一张或使用渐变占位。'
        : '留空：沿用上一幕的背景。');
    }
    var entry = Core.resolveBackground(manifest, id);
    if (!entry) return resolvedHintInfo('missing', 'manifest.js 未收录此背景，运行时使用渐变占位。');
    if (!Core.assetSource(entry)) return resolvedHintInfo('missing', '背景条目存在，但还没有填写 src。');
    return resolvedHintInfo('ok', '已映射背景：' + (Core.text(entry.name) || id));
  }

  function bgmHint(node) {
    var id = Core.text(node.bgmId).trim();
    if (!id) {
      return resolvedHintInfo('neutral', node.type === 'scene'
        ? '未设置 BGM：会沿用上一首或保持安静。'
        : '留空：沿用当前 BGM。');
    }
    if (id === '__stop__') return resolvedHintInfo('neutral', '停止当前 BGM（淡出）。');
    var entry = Core.resolveBgm(manifest, id);
    if (!entry) return resolvedHintInfo('missing', 'manifest.js 未收录此 BGM，运行时会安静地跳过。');
    if (!Core.assetSource(entry)) return resolvedHintInfo('missing', 'BGM 条目存在，但还没有填写 src。');
    return resolvedHintInfo('ok', '已映射配乐：' + (Core.text(entry.name) || id) + ' · 循环播放');
  }

  function nextHint(node) {
    var id = Core.text(node.next && node.next[0]).trim();
    if (!id) return resolvedHintInfo('neutral', '还没有连接下一节点。');
    var target = state.nodeById.get(id);
    if (!target) return resolvedHintInfo('missing', '找不到这个节点 ID，连线不会出现在画布上。');
    return resolvedHintInfo('ok', '→ ' + nodeTitle(target) + '（' + target.id + '）');
  }

  function setResolvedHint(element, info) {
    element.className = 'resolved-hint' + (info.tone === 'missing' ? ' is-missing' : info.tone === 'neutral' ? ' is-neutral' : '');
    element.innerHTML = '<span class="resolved-dot"></span><span>' + esc(info.message) + '</span>';
  }

  function updateResolvedHints(node) {
    els.inspectorBody.querySelectorAll('[data-resolve]').forEach(function (element) {
      var kind = element.getAttribute('data-resolve');
      if (kind === 'speaker') setResolvedHint(element, speakerHint(node));
      else if (kind === 'background') setResolvedHint(element, backgroundHint(node));
      else if (kind === 'bgm') setResolvedHint(element, bgmHint(node));
      else if (kind === 'next') setResolvedHint(element, nextHint(node));
    });
  }

  /* ---------- portrait transform: editor controls & live mini stage ---------- */

  function portraitAxisBounds(unit) {
    return unit === '%' ? { min: -100, max: 100 } : { min: -800, max: 800 };
  }

  function previewBackgroundIdForNode(node) {
    if (!node) return '';
    var own = Core.text(node.backgroundId).trim();
    if (own) return own;
    var nodes = state.story && Array.isArray(state.story.nodes) ? state.story.nodes : [];
    var parents = new Map();
    function addParent(targetId, parent) {
      if (!targetId) return;
      if (!parents.has(targetId)) parents.set(targetId, []);
      parents.get(targetId).push(parent);
    }
    nodes.forEach(function (item) {
      if (item.type === 'choice') {
        (item.options || []).forEach(function (option) {
          addParent(Core.text(option && option.target).trim(), item);
        });
      } else if (item.type !== 'ending') {
        addParent(Core.text(item.next && item.next[0]).trim(), item);
      }
    });
    var visited = new Set([node.id]);
    var frontier = [node.id];
    while (frontier.length) {
      var nextFrontier = [];
      for (var i = 0; i < frontier.length; i += 1) {
        var incoming = parents.get(frontier[i]) || [];
        for (var j = 0; j < incoming.length; j += 1) {
          var parent = incoming[j];
          if (visited.has(parent.id)) continue;
          visited.add(parent.id);
          var parentBackground = Core.text(parent.backgroundId).trim();
          if (parentBackground) return parentBackground;
          nextFrontier.push(parent.id);
        }
      }
      frontier = nextFrontier;
    }
    return Core.text(manifest.project && manifest.project.coverBackgroundId).trim();
  }

  function portraitLiveMediaMarkup(node) {
    var speakerId = Core.text(node.speakerId).trim();
    if (!speakerId) {
      return '<div class="portrait-live-placeholder"><strong>尚未选择说话角色</strong><small>填写说话角色后在这里预览立绘</small></div>';
    }
    var character = Core.resolveChar(manifest, speakerId) || {};
    var name = Core.text(character.name).trim() || speakerId;
    var path = Core.text(node.portrait).trim() || Core.resolvePortrait(character, node.expression);
    var url = path ? (assetPreviewInfo(path).url || path) : '';
    if (!url) {
      return '<div class="portrait-live-placeholder"><strong>' + esc(name) + '</strong><small>未找到 normal.png · 占位文本</small></div>';
    }
    return '<img class="portrait-live-img" data-portrait-live-img src="' + esc(url) + '" alt="' + esc(name) + ' · 立绘预览" draggable="false">';
  }

  function portraitLiveStageMarkup(node) {
    var backgroundId = previewBackgroundIdForNode(node);
    var background = backgroundId ? Core.resolveBackground(manifest, backgroundId) : null;
    var backgroundPath = background ? Core.assetSource(background) : '';
    var backgroundUrl = backgroundPath ? (assetPreviewInfo(backgroundPath).url || backgroundPath) : '';
    var speakerId = Core.text(node.speakerId).trim();
    var character = speakerId ? (Core.resolveChar(manifest, speakerId) || {}) : {};
    var name = Core.text(character.name).trim() || speakerId || '未指定角色';
    var lineText = shortText(node.text, 30) || (node.type === 'direction' ? '演出手记' : '对白区域示意');
    return '<div class="portrait-live-stage" data-portrait-live-stage aria-label="立绘变换实时预览">' +
      (backgroundUrl ? '<img class="portrait-live-bg" data-portrait-live-bg src="' + esc(backgroundUrl) + '" alt="" aria-hidden="true">' : '') +
      '<span class="portrait-live-shade" aria-hidden="true"></span>' +
      '<div class="portrait-live-transform" data-portrait-live-transform>' +
        '<div class="portrait-live-paper"><div class="portrait-live-speak" data-portrait-live-media data-portrait-name="' + esc(name) + '">' +
          portraitLiveMediaMarkup(node) +
        '</div></div>' +
      '</div>' +
      '<span class="portrait-live-label">当前节点 · 立绘实时预览</span>' +
      '<div class="portrait-live-dialogue" aria-hidden="true"><span class="portrait-live-name">' + esc(name) + '</span><span class="portrait-live-line">' + esc(lineText) + '</span></div>' +
      '</div>';
  }

  function portraitAxisMarkup(axis, label, value, unit) {
    var bounds = portraitAxisBounds(unit);
    var id = 'portrait' + axis.toUpperCase();
    return '<div class="portrait-axis-field">' +
      '<label class="field-label" for="' + id + '">' + label + '</label>' +
      '<div class="portrait-axis-control">' +
        '<input id="' + id + '" class="input mono portrait-axis-input" type="number" data-portrait-field="' + axis + '" min="' + bounds.min + '" max="' + bounds.max + '" step="1" value="' + esc(value) + '" aria-label="' + label + '（' + unit + '）">' +
        '<select class="select portrait-unit-select" data-portrait-field="' + axis + 'Unit" aria-label="' + label + '单位">' +
          '<option value="px"' + (unit === 'px' ? ' selected' : '') + '>px</option>' +
          '<option value="%"' + (unit === '%' ? ' selected' : '') + '>%</option>' +
        '</select>' +
      '</div>' +
      '</div>';
  }

  function portraitTransformMarkup(node) {
    var transform = Core.normalizePortraitTransform(node.portraitTransform);
    return '<div class="insp-section portrait-transform-section" id="portraitTransformPanel">' +
      '<div class="insp-section-title"><span>立绘变换</span><span class="insp-section-note">独立角色层 · 实时写入</span></div>' +
      portraitLiveStageMarkup(node) +
      '<div class="portrait-axis-grid">' +
        portraitAxisMarkup('x', 'X 坐标', transform.x, transform.xUnit) +
        portraitAxisMarkup('y', 'Y 坐标', transform.y, transform.yUnit) +
      '</div>' +
      '<div class="portrait-range-field">' +
        '<div class="portrait-range-head"><label class="field-label" for="portraitScale">缩放比例 <code>scale</code></label><output class="portrait-range-output" data-portrait-out="scale">' + transform.scale.toFixed(2) + '</output></div>' +
        '<input id="portraitScale" class="portrait-range" type="range" min="0.25" max="4" step="0.01" value="' + transform.scale + '" data-portrait-field="scale">' +
      '</div>' +
      '<label class="portrait-flip-row"><input type="checkbox" data-portrait-field="flip"' + (transform.scaleX === -1 ? ' checked' : '') + '><span>水平翻转 <code>scaleX: -1</code></span></label>' +
      '<div class="portrait-range-field">' +
        '<div class="portrait-range-head"><label class="field-label" for="portraitZIndex">图层深度 <code>z-index</code></label><output class="portrait-range-output" data-portrait-out="zIndex">' + transform.zIndex + '</output></div>' +
        '<input id="portraitZIndex" class="portrait-range" type="range" min="1" max="12" step="1" value="' + transform.zIndex + '" data-portrait-field="zIndex">' +
      '</div>' +
      '<div class="portrait-transform-foot">' +
        '<span class="field-hint">px 为舞台像素，% 为舞台宽 / 高的百分比。图层深度在当前舞台内生效，不会盖住底部对白和 HUD。</span>' +
        '<button class="btn-paper tiny" type="button" data-action="reset-portrait-transform">恢复默认</button>' +
      '</div>' +
      '</div>';
  }

  function updatePortraitLivePreview(node) {
    if (!node) return;
    var panel = document.getElementById('portraitTransformPanel');
    if (!panel) return;
    var stage = panel.querySelector('[data-portrait-live-stage]');
    var layer = panel.querySelector('[data-portrait-live-transform]');
    if (!stage || !layer) return;
    var transform = Core.normalizePortraitTransform(node.portraitTransform);
    var stageWidth = stage.clientWidth || 300;
    var stageHeight = stage.clientHeight || Math.round(stageWidth * 9 / 16) || 170;
    var offsetX = transform.xUnit === '%' ? stageWidth * transform.x / 100 : transform.x;
    var offsetY = transform.yUnit === '%' ? stageHeight * transform.y / 100 : transform.y;
    layer.style.transform = 'translate3d(' + offsetX.toFixed(2) + 'px,' + offsetY.toFixed(2) + 'px,0) scale(' + transform.scale + ') scaleX(' + transform.scaleX + ')';
    layer.style.zIndex = String(transform.zIndex);

    ['x', 'y'].forEach(function (axis) {
      var unit = transform[axis + 'Unit'];
      var bounds = portraitAxisBounds(unit);
      var input = panel.querySelector('[data-portrait-field="' + axis + '"]');
      if (input) {
        input.min = String(bounds.min);
        input.max = String(bounds.max);
        if (document.activeElement !== input) input.value = String(transform[axis]);
      }
      var unitSelect = panel.querySelector('[data-portrait-field="' + axis + 'Unit"]');
      if (unitSelect) unitSelect.value = unit;
    });
    var scaleInput = panel.querySelector('[data-portrait-field="scale"]');
    if (scaleInput && document.activeElement !== scaleInput) scaleInput.value = String(transform.scale);
    var scaleOut = panel.querySelector('[data-portrait-out="scale"]');
    if (scaleOut) scaleOut.textContent = transform.scale.toFixed(2);
    var zInput = panel.querySelector('[data-portrait-field="zIndex"]');
    if (zInput && document.activeElement !== zInput) zInput.value = String(transform.zIndex);
    var zOut = panel.querySelector('[data-portrait-out="zIndex"]');
    if (zOut) zOut.textContent = String(transform.zIndex);
    var flip = panel.querySelector('[data-portrait-field="flip"]');
    if (flip) flip.checked = transform.scaleX === -1;
  }

  function refreshPortraitLiveStage(node) {
    if (!node) return;
    var oldStage = document.querySelector('[data-portrait-live-stage]');
    if (!oldStage) return;
    oldStage.outerHTML = portraitLiveStageMarkup(node);
    updatePortraitLivePreview(node);
  }

  function sendPreviewTransformPatch(node) {
    if (!node || !state.previewWin) return;
    try {
      if (state.previewWin.closed) return;
      state.previewWin.postMessage({
        type: 'rainseed:preview-transform',
        nodeId: node.id,
        transform: Core.normalizePortraitTransform(node.portraitTransform)
      }, '*');
    } catch (error) { /* preview window may have been closed */ }
  }

  function applyPortraitTransformControl(node, el) {
    var field = el.getAttribute('data-portrait-field');
    if (!field) return false;
    var transform = Core.normalizePortraitTransform(node.portraitTransform);
    if (field === 'flip') {
      transform.scaleX = el.checked ? -1 : 1;
    } else if (field === 'xUnit' || field === 'yUnit') {
      var unit = el.value === '%' ? '%' : 'px';
      transform[field] = unit;
      var axis = field.charAt(0);
      var bounds = portraitAxisBounds(unit);
      transform[axis] = clamp(Number(transform[axis]) || 0, bounds.min, bounds.max);
    } else if (field === 'x' || field === 'y' || field === 'scale' || field === 'zIndex') {
      var value = Number(el.value);
      if (!Number.isFinite(value)) return true;
      transform[field] = value;
    } else {
      return false;
    }
    node.portraitTransform = Core.normalizePortraitTransform(transform);
    updatePortraitLivePreview(node);
    sendPreviewTransformPatch(node);
    saveDraftSoon();
    return true;
  }

  function handlePortraitLivePreviewError(event) {
    var target = event && event.target;
    if (!target || !target.matches) return;
    if (target.matches('[data-portrait-live-bg]')) {
      target.remove();
      return;
    }
    if (!target.matches('[data-portrait-live-img]')) return;
    var host = target.closest('[data-portrait-live-media]');
    if (!host) return;
    var name = host.getAttribute('data-portrait-name') || '角色';
    host.innerHTML = '<div class="portrait-live-placeholder"><strong>' + esc(name) + '</strong><small>立绘未能载入 · 占位文本</small></div>';
  }

  function mediaFieldsMarkup(node) {
    var isDirection = node.type === 'direction';
    var textLabel = isDirection ? '表情 / 语音备注文字' : '台词文本';
    var textPlaceholder = isDirection ? '（她把伞往你这边偏了一点。）' : '写下这一句台词…';
    return '' +
      '<div class="field-grid">' +
        '<div class="field"><label class="field-label">说话角色 ID <span>manifest 里的键</span></label>' +
          '<input class="input mono" data-prop="speakerId" list="characterIdOptions" value="' + esc(node.speakerId) + '" placeholder="如 char_a" autocomplete="off">' +
          '<div class="resolved-hint" data-resolve="speaker"></div></div>' +
        '<div class="field"><label class="field-label">表情标识 <span>可对应立绘</span></label>' +
          '<input class="input" data-prop="expression" value="' + esc(node.expression) + '" placeholder="如 侧耳" autocomplete="off"></div>' +
      '</div>' +
      '<div class="field"><label class="field-label">' + textLabel + ' <span data-char-count></span></label>' +
        '<textarea class="textarea tall" data-prop="text" placeholder="' + textPlaceholder + '">' + esc(node.text) + '</textarea></div>' +
      '<div class="insp-section">' +
        '<div class="insp-section-title"><span>表演素材</span><span class="insp-section-note">留空时回退到角色映射</span></div>' +
        '<div class="field"><label class="field-label">语音文件 <span>相对路径 · 可选</span></label>' +
          '<input class="input mono" data-prop="voice" value="' + esc(node.voice) + '" placeholder="replaceables/voice/line_01.ogg" autocomplete="off"></div>' +
        '<div class="field-grid">' +
          '<div class="field"><label class="field-label">立绘覆盖</label>' +
            '<input class="input mono" data-prop="portrait" value="' + esc(node.portrait) + '" placeholder="留空用角色立绘" autocomplete="off"></div>' +
          '<div class="field"><label class="field-label">视频覆盖</label>' +
            '<input class="input mono" data-prop="video" value="' + esc(node.video) + '" placeholder="留空用角色视频" autocomplete="off"></div>' +
        '</div>' +
        '<div class="field-hint">显示顺序：节点视频覆盖（显式填写时）→ 表情立绘 / normal 立绘 → 角色视频（无立绘时）→ 占位角色。节点里填的路径优先于 manifest 映射。</div>' +
      '</div>' +
      portraitTransformMarkup(node);
  }

  function optionRowMarkup(option, index, total) {
    var invalid = !Core.text(option.target).trim() || !state.nodeById.has(Core.text(option.target).trim());
    return '' +
      '<div class="option-row' + (invalid ? ' is-invalid' : '') + '" data-option-row="' + index + '">' +
        '<div class="option-row-head">' +
          '<span class="option-index">OPTION ' + String(index + 1).padStart(2, '0') + '</span>' +
          '<button class="option-remove" type="button" data-action="remove-option" data-option-index="' + index + '" title="删除这个选项" aria-label="删除选项 ' + (index + 1) + '"' + (total <= 1 ? ' disabled' : '') + '>' + ICONS.trash + '</button>' +
        '</div>' +
        '<input class="input" data-option-index="' + index + '" data-option-field="text" value="' + esc(option.text) + '" placeholder="选项文字" maxlength="140" autocomplete="off">' +
        '<div class="option-target-row"><input class="input mono" data-option-index="' + index + '" data-option-field="target" list="nodeIdOptions" value="' + esc(option.target) + '" placeholder="目标节点 ID" autocomplete="off"></div>' +
      '</div>';
  }

  function choiceFieldsMarkup(node) {
    var options = Array.isArray(node.options) ? node.options : [];
    return '' +
      '<div class="field"><label class="field-label">分支提问 <span>显示在选项上方</span></label>' +
        '<textarea class="textarea" data-prop="prompt" placeholder="此刻，你要怎么做？">' + esc(node.prompt) + '</textarea></div>' +
      '<div class="insp-section">' +
        '<div class="insp-section-title"><span>选项 → 目标节点</span><span class="insp-section-note">' + options.length + ' 个选项</span></div>' +
        options.map(function (option, index) {
          return optionRowMarkup(option, index, options.length);
        }).join('') +
        '<button class="btn-paper add-option-btn" type="button" data-action="add-option">＋ 添加选项</button>' +
        '<div class="field-hint">填写目标节点 ID，或把选项右侧的圆点拖到目标卡片。目标会自动同步到节点的 next 数组。</div>' +
      '</div>';
  }

  function stageSectionMarkup(node) {
    return '' +
      '<div class="insp-section">' +
        '<div class="insp-section-title"><span>舞台</span><span class="insp-section-note">' + (node.type === 'scene' ? '本节点负责换景' : '留空则沿用上一幕') + '</span></div>' +
        '<div class="field-grid">' +
          '<div class="field"><label class="field-label">背景 ID</label>' +
            '<input class="input mono" data-prop="backgroundId" list="backgroundIdOptions" value="' + esc(node.backgroundId) + '" placeholder="如 bg_rooftop" autocomplete="off">' +
            '<div class="resolved-hint" data-resolve="background"></div></div>' +
          '<div class="field"><label class="field-label">BGM ID</label>' +
            '<input class="input mono" data-prop="bgmId" list="bgmIdOptions" value="' + esc(node.bgmId) + '" placeholder="如 bgm_rain" autocomplete="off">' +
            '<div class="resolved-hint" data-resolve="bgm"></div></div>' +
        '</div>' +
        '<div class="field-hint">ID 来自 manifest.js 的资源映射。BGM 填 __stop__ 可以淡出当前配乐。</div>' +
      '</div>';
  }

  function nextSectionMarkup(node) {
    if (node.type === 'choice') return '';
    if (node.type === 'ending') {
      return '' +
        '<div class="insp-section">' +
          '<div class="insp-section-title"><span>收束</span><span class="insp-section-note">没有下一节点</span></div>' +
          '<div class="insp-callout">结局节点没有下一节点数组。播放到这里会展示结局卡，并允许玩家重新开始或回到标题。</div>' +
        '</div>';
    }
    var target = Core.text(node.next && node.next[0]);
    return '' +
      '<div class="insp-section">' +
        '<div class="insp-section-title"><span>下一节点</span><span class="insp-section-note">' + (node.type === 'scene' ? '转场完成后自动继续' : '点击或空格后继续') + '</span></div>' +
        '<input class="input mono" data-prop="nextTarget" list="nodeIdOptions" value="' + esc(target) + '" placeholder="填写或拖线连到目标节点 ID" autocomplete="off">' +
        '<div class="resolved-hint" data-resolve="next"></div>' +
        '<div class="field-hint">也可以从卡片右侧的圆点拖一条线到目标卡片。</div>' +
      '</div>';
  }

  function nodeInspectorMarkup(node) {
    var def = Core.TYPE_MAP[node.type] || Core.TYPE_MAP.event;
    var content = '';
    if (node.type === 'scene') {
      content = '<div class="insp-callout">舞台节点不会停留：切好背景与 BGM 后，会在转场结束时自动进入下一节点。</div>';
    } else if (node.type === 'event') {
      content = '<div class="field"><label class="field-label">事件 / 旁白文字 <span data-char-count></span></label>' +
        '<textarea class="textarea tall" data-prop="text" placeholder="用一段旁白或事件推进故事…">' + esc(node.text) + '</textarea></div>';
    } else if (node.type === 'dialogue' || node.type === 'direction') {
      content = mediaFieldsMarkup(node);
    } else if (node.type === 'choice') {
      content = choiceFieldsMarkup(node);
    } else if (node.type === 'ending') {
      content = '' +
        '<div class="field"><label class="field-label">结局标题</label>' +
          '<input class="input" data-prop="endingTitle" value="' + esc(node.endingTitle) + '" placeholder="给这个结局起个名字" maxlength="60" autocomplete="off"></div>' +
        '<div class="field"><label class="field-label">结局文字 <span data-char-count></span></label>' +
          '<textarea class="textarea tall" data-prop="text" placeholder="写下这一幕最后落下的几句话…">' + esc(node.text) + '</textarea></div>';
    }

    return '' +
      '<div class="insp-node-head" style="--type-color:' + esc(def.color) + '">' +
        '<div class="insp-eyebrow">NODE INSPECTOR · ' + esc(def.short) + '</div>' +
        '<div class="insp-title-row">' +
          '<div><h2 class="insp-title">' + esc(def.label) + '</h2><p class="insp-subtitle">' + esc(TYPE_SUBTITLE[node.type] || '') + '</p></div>' +
          mobileCloseMarkup() +
        '</div>' +
        '<div class="insp-id-row">' +
          '<span class="insp-node-id" title="节点 ID：' + esc(node.id) + '">' + esc(node.id) + '</span>' +
          '<button class="btn-paper tiny" type="button" data-action="copy-id">' + ICONS.copy + '<span>复制 ID</span></button>' +
        '</div>' +
      '</div>' +
      '<div class="field"><label class="field-label">节点标题 <span>仅编辑器和节点卡片显示</span></label>' +
        '<input class="input" data-prop="label" value="' + esc(node.label) + '" placeholder="' + esc(def.defaultLabel) + '" maxlength="72" autocomplete="off"></div>' +
      content +
      stageSectionMarkup(node) +
      nextSectionMarkup(node) +
      '<div class="insp-actions">' +
        '<button class="btn-paper" type="button" data-action="duplicate">' + ICONS.copy + '<span>复制节点</span></button>' +
        '<button class="btn-paper" type="button" data-action="preview-node">从这幕试玩</button>' +
        '<button class="btn-paper danger" type="button" data-action="delete">' + ICONS.trash + '<span>删除</span></button>' +
      '</div>';
  }

  function syncCharCounts() {
    els.inspectorBody.querySelectorAll('[data-char-count]').forEach(function (span) {
      var field = span.closest('.field');
      var area = field ? field.querySelector('[data-prop="text"]') : null;
      span.textContent = area ? area.value.length + ' 字' : '';
    });
  }

  function renderInspector(keepScroll) {
    var scrollTop = keepScroll ? els.inspectorBody.scrollTop : 0;
    var node = getSelectedNode();
    els.inspectorBody.innerHTML = node ? nodeInspectorMarkup(node) : storyInspectorMarkup();
    if (node) {
      var nodeHead = els.inspectorBody.querySelector('.insp-node-head');
      if (nodeHead) nodeHead.insertAdjacentHTML('afterend', nodeAssetPreviewMarkup(node));
      updatePortraitLivePreview(node);
    }
    syncCharCounts();
    if (node) updateResolvedHints(node);
    els.inspectorBody.scrollTop = scrollTop;
  }

  function renderAll() {
    refreshDatalists();
    renderNodes();
    renderEdges();
    renderInspector(false);
    refreshStructureUI();
    updateHeaderMeta();
    applyView();
  }

  /* ---------- selection ---------- */

  function syncInspectorDrawer(open) {
    if (!isCompact()) {
      els.inspector.classList.remove('is-open');
      els.inspectorScrim.classList.remove('is-visible');
      els.inspectorScrim.hidden = true;
      return;
    }
    els.inspector.classList.toggle('is-open', !!open);
    if (open) {
      els.inspectorScrim.hidden = false;
      window.requestAnimationFrame(function () {
        els.inspectorScrim.classList.add('is-visible');
      });
    } else {
      els.inspectorScrim.classList.remove('is-visible');
      els.inspectorScrim.hidden = true;
    }
  }

  function closeInspectorDrawer() {
    els.inspector.classList.remove('is-open');
    els.inspectorScrim.classList.remove('is-visible');
    els.inspectorScrim.hidden = true;
  }

  function selectNode(id) {
    if (id && !state.nodeById.has(id)) id = null;
    state.selectedId = id || null;
    setSelectionClasses();
    renderInspector(false);
    syncInspectorDrawer(!!state.selectedId);
  }

  function openOverview() {
    state.selectedId = null;
    setSelectionClasses();
    renderInspector(false);
    syncInspectorDrawer(isCompact());
  }

  /* ---------- node mutations ---------- */

  function findOpenPosition(centerX, centerY) {
    var x = centerX - 108;
    var y = centerY - 80;
    var startX = x;
    var startY = y;
    for (var attempt = 0; attempt < 40; attempt += 1) {
      var collides = state.story.nodes.some(function (node) {
        return Math.abs(node.x - x) < 228 && Math.abs(node.y - y) < 146;
      });
      if (!collides) break;
      x += 32;
      y += 28;
      if (x > WORLD_W - 300) {
        x = startX - 32;
        y = startY + 32;
        startX = x;
        startY = y;
      }
    }
    return {
      x: clamp(Math.round(x / 2) * 2, 20, WORLD_W - 280),
      y: clamp(Math.round(y / 2) * 2, 20, WORLD_H - 240)
    };
  }

  function addNode(type) {
    if (!Core.TYPE_MAP[type]) return;
    var vw = els.viewport.clientWidth;
    var vh = els.viewport.clientHeight;
    var center = clientToWorld(vw / 2, vh / 2);
    var pos = findOpenPosition(center.x, center.y);
    var node = Core.createNode(type, Core.makeId(existingIdMap()), pos.x, pos.y);
    state.story.nodes.push(node);
    if (!state.story.meta.startNodeId) state.story.meta.startNodeId = node.id;
    rebuildIndex();
    state.selectedId = node.id;
    refreshDatalists();
    renderAll();
    syncInspectorDrawer(true);
    saveDraftSoon();
    closeAddMenu();
    closeAddMenu();
    window.setTimeout(function () {
      var labelInput = els.inspectorBody.querySelector('[data-prop="label"]');
      if (labelInput) {
        labelInput.focus();
        labelInput.select();
      }
    }, 40);
  }

  function duplicateNode(id) {
    var source = state.nodeById.get(id);
    if (!source) return;
    var copy = Core.clone(source);
    copy.id = Core.makeId(existingIdMap());
    copy.x = clamp(source.x + 38, 0, WORLD_W - 260);
    copy.y = clamp(source.y + 38, 0, WORLD_H - 220);
    copy.label = Core.text(source.label).trim() ? source.label + ' · 副本' : '副本';
    state.story.nodes.push(copy);
    rebuildIndex();
    state.selectedId = copy.id;
    refreshDatalists();
    renderAll();
    syncInspectorDrawer(true);
    saveDraftSoon();
    toast('已复制节点，新的 ID 是 ' + copy.id + '。');
  }

  function deleteNode(id) {
    var node = state.nodeById.get(id);
    if (!node) return;
    if (!window.confirm('删除节点「' + nodeTitle(node) + '」？\n指向它的连线也会一并移除。')) return;
    state.story.nodes = state.story.nodes.filter(function (item) {
      return item.id !== id;
    });
    state.story.nodes.forEach(function (item) {
      if (item.type === 'choice') {
        (item.options || []).forEach(function (option) {
          if (option.target === id) option.target = '';
        });
        Core.syncChoiceNext(item);
      } else if (item.type !== 'ending' && Array.isArray(item.next)) {
        item.next = item.next.filter(function (target) { return target !== id; });
      }
    });
    if (state.story.meta.startNodeId === id) {
      state.story.meta.startNodeId = state.story.nodes.length ? state.story.nodes[0].id : '';
    }
    if (state.selectedId === id) state.selectedId = null;
    rebuildIndex();
    refreshDatalists();
    renderAll();
    syncInspectorDrawer(false);
    saveDraftSoon();
    toast('节点已删除' + (state.story.nodes.length ? '；相连的线也已移除。' : '，画布现在是空的。'));
  }

  function addOption(node) {
    if (!node || node.type !== 'choice') return;
    node.options.push({ text: '', target: '' });
    Core.syncChoiceNext(node);
    refreshCard(node.id);
    renderInspector(true);
    renderEdges();
    refreshStructureUI();
    saveDraftSoon();
    var rows = els.inspectorBody.querySelectorAll('[data-option-row]');
    var lastRow = rows[rows.length - 1];
    var input = lastRow ? lastRow.querySelector('[data-option-field="text"]') : null;
    if (input) {
      input.focus();
      input.scrollIntoView({ block: 'nearest' });
    }
  }

  function removeOption(node, index) {
    if (!node || node.type !== 'choice' || !node.options[index]) return;
    if (node.options.length <= 1) {
      toast('至少要保留一个选项。');
      return;
    }
    var option = node.options[index];
    if ((Core.text(option.text).trim() || Core.text(option.target).trim()) &&
        !window.confirm('删除这个选项？')) return;
    node.options.splice(index, 1);
    Core.syncChoiceNext(node);
    refreshCard(node.id);
    renderInspector(true);
    renderEdges();
    refreshStructureUI();
    saveDraftSoon();
  }

  /* ---------- property edits ---------- */

  function handleInspectorInput(event) {
    var el = event.target;
    if (!el || !el.dataset) return;
    var body = els.inspectorBody;

    if (el.dataset.meta) {
      if (el.tagName === 'SELECT') return;
      var metaKey = el.dataset.meta;
      state.story.meta[metaKey] = el.value;
      if (metaKey === 'title') updateHeaderMeta();
      refreshStructureUI();
      saveDraftSoon();
      return;
    }

    var node = getSelectedNode();
    if (!node) return;

    if (el.dataset.portraitField) {
      applyPortraitTransformControl(node, el);
      return;
    }

    if (el.dataset.optionField) {
      var optionIndex = Number(el.dataset.optionIndex);
      var option = node.options && node.options[optionIndex];
      if (!option) return;
      var optionField = el.dataset.optionField;
      option[optionField] = el.value;
      if (optionField === 'target') {
        Core.syncChoiceNext(node);
        renderEdges();
        var row = el.closest('.option-row');
        if (row) {
          var targetTrimmed = Core.text(option.target).trim();
          row.classList.toggle('is-invalid', !targetTrimmed || !state.nodeById.has(targetTrimmed));
        }
      }
      refreshCard(node.id);
      refreshStructureUI();
      saveDraftSoon();
      return;
    }

    var prop = el.dataset.prop;
    if (!prop) return;

    if (prop === 'nextTarget') {
      var nextValue = el.value.trim();
      node.next = nextValue ? [nextValue] : [];
      refreshCard(node.id);
      renderEdges();
      updateResolvedHints(node);
      refreshStructureUI();
      saveDraftSoon();
      return;
    }

    node[prop] = el.value;
    if (prop === 'text') syncCharCounts();
    refreshCard(node.id);
    if (prop === 'backgroundId' || prop === 'bgmId' || prop === 'speakerId') {
      updateResolvedHints(node);
    }
    if (prop === 'backgroundId' || prop === 'bgmId' || prop === 'speakerId' || prop === 'expression' ||
        prop === 'voice' || prop === 'portrait' || prop === 'video') {
      updateResolvedHints(node);
    }
    if (prop === 'backgroundId' || prop === 'speakerId' || prop === 'expression' || prop === 'portrait' || prop === 'text') {
      refreshPortraitLiveStage(node);
    }
    refreshStructureUI();
    saveDraftSoon();
  }

  function handleInspectorChange(event) {
    var el = event.target;
    if (!el || !el.dataset) return;
    if (el.dataset.portraitField) {
      var portraitNode = getSelectedNode();
      if (portraitNode) applyPortraitTransformControl(portraitNode, el);
      return;
    }
    if (el.dataset.meta !== 'startNodeId' || el.tagName !== 'SELECT') return;
    state.story.meta.startNodeId = el.value;
    refreshStructureUI();
    saveDraftSoon();
  }

  function copyText(value) {
    var text = Core.text(value);
    var fallback = function () {
      try {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        var ok = document.execCommand('copy');
        area.remove();
        if (!ok) throw new Error('copy rejected');
        toast('已复制：' + shortText(text, 36));
      } catch (error) {
        toast('复制失败，请手动选中节点 ID。', true);
      }
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () {
        toast('已复制：' + shortText(text, 36));
      }, fallback);
    } else {
      fallback();
    }
  }

  function handleInspectorClick(event) {
    var goto = event.target.closest('[data-goto-node]');
    if (goto && !goto.dataset.action) {
      var goId = goto.getAttribute('data-goto-node');
      if (goId && state.nodeById.has(goId)) {
        selectNode(goId);
        centerOnNode(state.nodeById.get(goId), 0.78);
      }
      return;
    }

    var actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;
    var action = actionEl.dataset.action;
    var node = getSelectedNode();

    if (action === 'close-inspector') {
      if (state.selectedId) selectNode(null);
      else closeInspectorDrawer();
      return;
    }
    if (action === 'import-current-asset') {
      openQuickAssetPicker();
      return;
    }
    if (!node) return;
    if (action === 'reset-portrait-transform') {
      if (node.type !== 'dialogue' && node.type !== 'direction') return;
      node.portraitTransform = Core.normalizePortraitTransform(null);
      renderInspector(true);
      sendPreviewTransformPatch(node);
      saveDraftSoon();
      toast('立绘变换已恢复默认。');
      return;
    }
    if (action === 'copy-id') copyText(node.id);
    else if (action === 'duplicate') duplicateNode(node.id);
    else if (action === 'delete') deleteNode(node.id);
    else if (action === 'preview-node') openPreview(node.id);
    else if (action === 'add-option') addOption(node);
    else if (action === 'remove-option') removeOption(node, Number(actionEl.dataset.optionIndex));
  }

  /* ---------- dragging, panning, connecting ---------- */

  function onViewportPointerDown(event) {
    if (event.button !== 0 && event.button !== 1) return;
    if (event.target.closest('.node-card, .canvas-topbar, .zoom-dock, .add-menu, .empty-canvas, .edge-group, button, a, input, textarea, select')) return;
    closeAddMenu();
    state.pan = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPanX: state.panX,
      startPanY: state.panY,
      moved: false
    };
    try {
      els.viewport.setPointerCapture(event.pointerId);
    } catch (error) { /* noop */ }
    els.viewport.classList.add('is-panning');
    if (event.button === 1) event.preventDefault();
  }

  function onNodesPointerDown(event) {
    var card = event.target.closest('.node-card');
    if (!card) return;
    var port = event.target.closest('.port-out');
    var node = state.nodeById.get(card.dataset.nodeId);
    if (!node) return;

    if (port) {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      event.preventDefault();
      event.stopPropagation();
      selectNode(node.id);
      var optionIndex = port.hasAttribute('data-port-index') ? Number(port.dataset.portIndex) : -1;
      var start = portWorldPoint(card, port, node);
      state.connect = {
        pointerId: event.pointerId,
        sourceId: node.id,
        optionIndex: optionIndex,
        startX: start.x,
        startY: start.y,
        port: port,
        targetId: null,
        lastX: start.x,
        lastY: start.y
      };
      card.classList.add('is-connect-source');
      try {
        port.setPointerCapture(event.pointerId);
      } catch (error) { /* noop */ }
      els.viewport.classList.add('is-connecting');
      els.tempEdge.style.display = 'block';
      els.tempEdge.setAttribute('d', edgePath(start.x, start.y, start.x, start.y));
      return;
    }

    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.preventDefault();
    event.stopPropagation();
    selectNode(node.id);
    state.drag = {
      pointerId: event.pointerId,
      id: node.id,
      card: card,
      startX: event.clientX,
      startY: event.clientY,
      nodeX: node.x,
      nodeY: node.y,
      moved: false
    };
    try {
      card.setPointerCapture(event.pointerId);
    } catch (error) { /* noop */ }
  }

  function updateConnectHover(clientX, clientY, onlyTemp) {
    var connection = state.connect;
    if (!connection) return;
    connection.lastX = clientX;
    connection.lastY = clientY;
    var point = clientToWorld(clientX, clientY);
    els.tempEdge.setAttribute('d', edgePath(connection.startX, connection.startY, point.x, point.y));
    if (onlyTemp) return;

    var under = document.elementFromPoint(clientX, clientY);
    var targetCard = under && under.closest ? under.closest('.node-card') : null;
    var newTargetId = targetCard && targetCard.dataset.nodeId !== connection.sourceId ? targetCard.dataset.nodeId : null;
    if (newTargetId && !state.nodeById.has(newTargetId)) newTargetId = null;
    if (newTargetId === connection.targetId) return;

    state.cardEls.forEach(function (card) {
      card.classList.remove('is-connect-target');
    });
    connection.targetId = newTargetId;
    if (targetCard && newTargetId) targetCard.classList.add('is-connect-target');
  }

  function clearConnectState() {
    state.cardEls.forEach(function (card) {
      card.classList.remove('is-connect-source', 'is-connect-target');
    });
    els.tempEdge.style.display = 'none';
    els.tempEdge.setAttribute('d', '');
    els.viewport.classList.remove('is-connecting');
    state.connect = null;
  }

  function applyConnection(sourceId, optionIndex, targetId) {
    var node = state.nodeById.get(sourceId);
    var target = state.nodeById.get(targetId);
    if (!node || !target || node.id === target.id) return;
    var changed = false;
    if (node.type === 'choice') {
      var option = node.options && node.options[optionIndex];
      if (!option) return;
      if (option.target !== target.id) {
        option.target = target.id;
        Core.syncChoiceNext(node);
        changed = true;
      }
    } else if (node.type !== 'ending') {
      if (!node.next || node.next[0] !== target.id) {
        node.next = [target.id];
        changed = true;
      }
    }
    if (!changed) return;
    refreshCard(node.id);
    renderEdges();
    if (state.selectedId === node.id) renderInspector(true);
    refreshStructureUI();
    saveDraftSoon();
    toast('已连接：' + shortText(nodeTitle(node), 18) + ' → ' + shortText(nodeTitle(target), 20));
  }

  function onWindowPointerMove(event) {
    if (state.pan && event.pointerId === state.pan.pointerId) {
      var dx = event.clientX - state.pan.startX;
      var dy = event.clientY - state.pan.startY;
      if (Math.hypot(dx, dy) > 3) state.pan.moved = true;
      state.panX = state.pan.startPanX + dx;
      state.panY = state.pan.startPanY + dy;
      applyView();
    }
    if (state.drag && event.pointerId === state.drag.pointerId) {
      var drag = state.drag;
      var node = state.nodeById.get(drag.id);
      if (!node) return;
      var mx = event.clientX - drag.startX;
      var my = event.clientY - drag.startY;
      if (Math.hypot(mx, my) > 3) drag.moved = true;
      if (drag.moved) {
        drag.card.classList.add('is-dragging');
        var cardW = drag.card.offsetWidth || 216;
        node.x = clamp(Math.round((drag.nodeX + mx / state.zoom) / 2) * 2, 4, WORLD_W - cardW - 8);
        node.y = clamp(Math.round((drag.nodeY + my / state.zoom) / 2) * 2, 4, WORLD_H - 240);
        drag.card.style.left = node.x + 'px';
        drag.card.style.top = node.y + 'px';
        scheduleEdgeRender();
      }
    }
    if (state.connect && event.pointerId === state.connect.pointerId) {
      updateConnectHover(event.clientX, event.clientY, false);
    }
  }

  function onWindowPointerUp(event) {
    if (state.pan && event.pointerId === state.pan.pointerId) {
      var pan = state.pan;
      state.pan = null;
      els.viewport.classList.remove('is-panning');
      if (!pan.moved) selectNode(null);
    }
    if (state.drag && event.pointerId === state.drag.pointerId) {
      var drag = state.drag;
      state.drag = null;
      drag.card.classList.remove('is-dragging');
      if (state.edgeFrame) {
        window.cancelAnimationFrame(state.edgeFrame);
        state.edgeFrame = 0;
      }
      renderEdges();
      if (drag.moved) saveDraftSoon();
    }
    if (state.connect && event.pointerId === state.connect.pointerId) {
      var connection = state.connect;
      var targetId = connection.targetId;
      var sourceId = connection.sourceId;
      var optionIndex = connection.optionIndex;
      clearConnectState();
      if (targetId) applyConnection(sourceId, optionIndex, targetId);
    }
  }

  function onWindowPointerCancel(event) {
    if (state.pan && event.pointerId === state.pan.pointerId) {
      state.pan = null;
      els.viewport.classList.remove('is-panning');
    }
    if (state.drag && event.pointerId === state.drag.pointerId) {
      state.drag.card.classList.remove('is-dragging');
      state.drag = null;
      scheduleEdgeRender();
    }
    if (state.connect && event.pointerId === state.connect.pointerId) {
      clearConnectState();
    }
  }

  /* ---------- preview handshake ---------- */

  function openPreview(nodeId) {
    var startId = nodeId || state.selectedId || state.story.meta.startNodeId || (state.story.nodes[0] && state.story.nodes[0].id);
    if (!startId || !state.nodeById.has(startId)) {
      toast('还没有可预览的节点，先添加一个节点吧。', true);
      return;
    }
    saveDraft(false);
    var previewWindow = window.open('index.html?preview=1', 'rainseed-preview');
    if (!previewWindow) {
      toast('浏览器拦截了试玩窗口。请允许此页面打开弹窗，然后再点一次。', true);
      return;
    }
    state.previewWin = previewWindow;
    state.previewNodeId = startId;
    if (state.previewPingTimer) window.clearInterval(state.previewPingTimer);
    var attempts = 0;
    var ping = function () {
      if (!state.previewWin) return;
      try {
        state.previewWin.postMessage({ type: 'rainseed:preview-ping' }, '*');
      } catch (error) {
        // The window may have been closed; simply stop pinging.
        if (state.previewPingTimer) window.clearInterval(state.previewPingTimer);
        state.previewPingTimer = null;
        return;
      }
      attempts += 1;
      if (attempts > 40 && state.previewPingTimer) {
        window.clearInterval(state.previewPingTimer);
        state.previewPingTimer = null;
      }
    };
    ping();
    state.previewPingTimer = window.setInterval(ping, 250);
    var node = state.nodeById.get(startId);
    toast('正在打开试玩窗口：从「' + shortText(nodeTitle(node), 20) + '」开始。');
  }

  function handlePreviewMessage(event) {
    if (!state.previewWin || event.source !== state.previewWin) return;
    var data = event.data;
    if (!data || data.type !== 'rainseed:preview-ready') return;
    if (state.previewPingTimer) {
      window.clearInterval(state.previewPingTimer);
      state.previewPingTimer = null;
    }
    var startId = state.previewNodeId;
    if (!startId || !state.nodeById.has(startId)) startId = state.story.meta.startNodeId;
    var story = prepareExportStory(startId);
    var previewManifest = JSON.parse(JSON.stringify(manifest || {}));
    var previewAssetBlobs = collectPreviewAssetBlobs();
    try {
      state.previewWin.postMessage({
        type: 'rainseed:preview-data',
        preview: true,
        story: story,
        manifest: previewManifest,
        assetBlobs: previewAssetBlobs
      }, '*');
      if (typeof state.previewWin.focus === 'function') state.previewWin.focus();
    } catch (error) {
      toast('试玩数据发送失败，请再点一次「从当前节点预览/试玩」。', true);
    }
  }

  /* ---------- IndexedDB asset cache, previews & local asset import ---------- */

  function ensureAssetState() {
    if (assetState.initialized) return;
    ASSET_KIND_ORDER.forEach(function (kind) {
      assetState.drafts[kind] = createAssetDraft(kind);
    });
    assetState.initialized = true;
  }

  function createAssetDraft(kind) {
    var draft;
    if (kind === 'background') {
      draft = { file: null, filename: '', id: '', autoId: '', name: '', autoName: '', localUrl: '' };
    } else if (kind === 'bgm') {
      draft = { file: null, filename: '', id: '', autoId: '', name: '', autoName: '', volume: 70, localUrl: '' };
    } else {
      draft = {
        file: null,
        filename: '',
        localUrl: '',
        targetId: '__new__',
        mediaType: 'video',
        newId: '',
        autoNewId: '',
        newName: '',
        autoNewName: '',
        newColor: ASSET_KINDS[kind].defaultColor
      };
      var selected = getSelectedNode();
      var speakerId = selected ? Core.text(selected.speakerId).trim() : '';
      if (speakerId && Object.prototype.hasOwnProperty.call(assetGroup('video'), speakerId)) {
        draft.targetId = speakerId;
      }
    }
    return draft;
  }

  function resetAssetDraft(kind) {
    if (assetState.drafts[kind] && assetState.drafts[kind].localUrl) {
      try { URL.revokeObjectURL(assetState.drafts[kind].localUrl); } catch (error) { /* noop */ }
    }
    assetState.drafts[kind] = createAssetDraft(kind);
  }

  function getAssetDraft(kind) {
    ensureAssetState();
    if (!assetState.drafts[kind]) assetState.drafts[kind] = createAssetDraft(kind);
    return assetState.drafts[kind];
  }

  function assetKindDef(kind) {
    return ASSET_KINDS[kind] || ASSET_KINDS.background;
  }

  function assetGroup(kind) {
    var name = kind === 'background' ? 'backgrounds' : kind === 'bgm' ? 'bgm' : 'characters';
    var group = manifest[name];
    return group && typeof group === 'object' && !Array.isArray(group) ? group : {};
  }

  function ensureAssetGroup(kind) {
    var name = kind === 'background' ? 'backgrounds' : kind === 'bgm' ? 'bgm' : 'characters';
    if (!manifest[name] || typeof manifest[name] !== 'object' || Array.isArray(manifest[name])) {
      manifest[name] = {};
    }
    return manifest[name];
  }

  function stripFileExtension(filename) {
    return Core.text(filename).replace(/\.[^.]+$/, '');
  }

  function assetFileExtension(filename) {
    var match = /\.[^.]+$/.exec(Core.text(filename).toLowerCase());
    return match ? match[0] : '';
  }

  function displayNameFromFile(filename) {
    var stem = stripFileExtension(filename).replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
    return stem || stripFileExtension(filename) || '未命名素材';
  }

  function assetSafeFileName(name) {
    var base = Core.text(name).split(/[\\/]/).pop() || '';
    base = base.replace(/[\u0000-\u001f<>:"|?*#]/g, '_').replace(/^\.+/, '').trim().replace(/[. ]+$/, '');
    return base || 'asset';
  }

  function assetSafePathSegment(value) {
    var segment = Core.text(value).trim().replace(/[^A-Za-z0-9_-]/g, '_').replace(/^_+|_+$/g, '');
    return segment || 'new_character';
  }

  function assetFileNameFromPath(path) {
    var parts = Core.text(path).split('/');
    return parts[parts.length - 1] || Core.text(path) || '未命名素材';
  }

  function assetOwnerIdForDraft(kind, draft) {
    if (kind !== 'video' && kind !== 'voice') return '';
    if (draft.targetId === '__new__') return assetSafePathSegment(Core.text(draft.newId).trim() || 'char_new');
    return assetSafePathSegment(draft.targetId);
  }

  function normalizedAssetDirectory(kind, draft) {
    if (kind === 'background') return 'replaceables/backgrounds/';
    if (kind === 'bgm') return 'replaceables/bgm/';
    if (kind === 'video') return 'replaceables/characters/' + assetOwnerIdForDraft(kind, draft) + '/';
    return 'replaceables/voice/' + assetOwnerIdForDraft(kind, draft) + '/';
  }

  function normalizedAssetPath(kind, ownerId, filename) {
    var safeName = assetSafeFileName(filename);
    if (kind === 'background') return 'replaceables/backgrounds/' + safeName;
    if (kind === 'bgm') return 'replaceables/bgm/' + safeName;
    if (kind === 'video') return 'replaceables/characters/' + assetSafePathSegment(ownerId) + '/' + safeName;
    return 'replaceables/voice/' + assetSafePathSegment(ownerId) + '/' + safeName;
  }

  function assetPathPlaceholder(kind) {
    if (kind === 'background') return 'replaceables/backgrounds/<文件名>';
    if (kind === 'bgm') return 'replaceables/bgm/<文件名>';
    if (kind === 'video') return 'replaceables/characters/<角色ID>/<文件名>';
    return 'replaceables/voice/<角色ID>/<文件名>';
  }

  function assetPathForDraft(kind, draft) {
    if (!draft || !draft.file) return '';
    var ownerId = (kind === 'video' || kind === 'voice') ? assetOwnerIdForDraft(kind, draft) : '';
    return normalizedAssetPath(kind, ownerId, draft.filename || draft.file.name);
  }

  function isSafeRelativeAssetPath(path) {
    path = Core.text(path);
    if (!path || path.indexOf('\\') >= 0 || path.indexOf(':') >= 0 || path.indexOf('..') >= 0) return false;
    if (path.charAt(0) === '/') return false;
    var parts = path.split('/');
    if (parts[0] !== 'replaceables' || parts.length < 3 || parts.length > 4) return false;
    for (var i = 1; i < parts.length; i += 1) {
      if (!parts[i] || parts[i] === '.' || parts[i] === '..') return false;
    }
    return true;
  }

  function assetMediaKind(kind, draft) {
    if (kind === 'background') return 'image';
    if (kind === 'video') return draft && draft.mediaType === 'portrait' ? 'image' : 'video';
    return 'audio';
  }

  function allowedAssetExts(kind, mediaType) {
    var def = assetKindDef(kind);
    if (kind === 'video') return mediaType === 'portrait' ? def.portraitExts : def.videoExts;
    return def.exts;
  }

  function validateAssetFile(kind, file, mediaType) {
    if (!file) return '请先选择一个' + assetKindDef(kind).pickLabel + '文件。';
    var def = assetKindDef(kind);
    var ext = assetFileExtension(assetSafeFileName(file.name));
    var allowed = allowedAssetExts(kind, mediaType);
    if (allowed.indexOf(ext) < 0) {
      if (kind === 'video') {
        return mediaType === 'portrait'
          ? '角色立绘需要图片文件（' + def.portraitExts.join(' / ') + '）。如果选的是视频，请把素材类型切到「角色视频」。'
          : '角色视频需要视频文件（' + def.videoExts.join(' / ') + '）。如果选的是图片，请把素材类型切到「角色立绘」。';
      }
      return '这个文件格式不能登记为' + def.label + '。请选择：' + def.exts.join(' / ') + '。';
    }
    return '';
  }

  function formatFileSize(bytes) {
    var size = Number(bytes) || 0;
    if (size >= 1024 * 1024) return (size / (1024 * 1024)).toFixed(1) + ' MB';
    if (size >= 1024) return Math.max(1, Math.round(size / 1024)) + ' KB';
    return Math.max(0, Math.round(size)) + ' B';
  }

  function isValidAssetId(id) {
    return /^[A-Za-z][A-Za-z0-9_-]{0,47}$/.test(Core.text(id));
  }

  function normalizeAssetColor(value, fallback) {
    var color = Core.text(value).trim();
    return /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : fallback;
  }

  function uniqueAssetId(base, taken) {
    var slug = base || 'asset';
    var id = slug;
    var index = 2;
    while (taken && taken[id]) {
      id = slug + '_' + index;
      index += 1;
    }
    return id;
  }

  function makeAssetId(kind, filename) {
    var def = assetKindDef(kind);
    var slug = stripFileExtension(filename).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    if (kind === 'video' || kind === 'voice') {
      if (slug.indexOf('char_') === 0 && slug.length > 5) slug = slug.slice(5);
      if (!slug) slug = 'asset';
      return uniqueAssetId('char_' + slug.slice(0, 30), assetGroup('video'));
    }
    var prefixSlug = def.prefix.toLowerCase();
    if (slug.indexOf(prefixSlug) === 0 && slug.length > prefixSlug.length) slug = slug.slice(prefixSlug.length);
    if (!slug) slug = 'asset';
    return uniqueAssetId(def.prefix + slug.slice(0, 30), assetGroup(kind));
  }

  function contextAssetIdFor(kind) {
    var node = getSelectedNode();
    if (!node) return '';
    var raw = Core.text(kind === 'background' ? node.backgroundId : kind === 'bgm' ? node.bgmId : '').trim();
    if (!raw) return '';
    var group = assetGroup(kind);
    return Object.prototype.hasOwnProperty.call(group, raw) ? raw : '';
  }

  function fillAssetDraftFromFile(kind, draft, file) {
    draft.filename = assetSafeFileName(file.name);
    var generatedName = displayNameFromFile(draft.filename);
    if (kind === 'video') {
      var ext = assetFileExtension(draft.filename);
      draft.mediaType = ASSET_KINDS.video.portraitExts.indexOf(ext) >= 0 ? 'portrait' : 'video';
    }
    if (kind === 'background' || kind === 'bgm') {
      if (!draft.id || draft.id === draft.autoId) {
        var contextId = contextAssetIdFor(kind);
        if (contextId) {
          var currentEntry = assetGroup(kind)[contextId] && typeof assetGroup(kind)[contextId] === 'object' ? assetGroup(kind)[contextId] : {};
          draft.id = contextId;
          draft.autoId = '';
          draft.name = Core.text(currentEntry.name).trim() || generatedName;
          draft.autoName = '';
        } else {
          draft.autoId = makeAssetId(kind, draft.filename);
          draft.id = draft.autoId;
          if (!draft.name || draft.name === draft.autoName) {
            draft.autoName = generatedName;
            draft.name = generatedName;
          }
        }
      } else if (!draft.name || draft.name === draft.autoName) {
        draft.autoName = generatedName;
        draft.name = generatedName;
      }
    } else if (draft.targetId === '__new__') {
      if (!draft.newId || draft.newId === draft.autoNewId) {
        draft.autoNewId = makeAssetId(kind, draft.filename);
        draft.newId = draft.autoNewId;
      }
      if (!draft.newName || draft.newName === draft.autoNewName) {
        draft.autoNewName = generatedName;
        draft.newName = generatedName;
      }
    }
  }

  function validateNewAssetId(kind, id) {
    id = Core.text(id).trim();
    if (!id) return '请填写资源 ID（例如 ' + (kind === 'bgm' ? 'bgm_night_walk' : kind === 'background' ? 'bg_new_scene' : 'char_c') + '）。';
    if (!isValidAssetId(id)) return 'ID 需以字母开头，只能包含字母、数字、下划线和连字符（最多 48 个字符）。';
    if (kind === 'bgm' && id === '__stop__') return '__stop__ 是停止 BGM 的保留值，不能作为资源 ID。';
    return '';
  }

  function guessAssetImportKind(file) {
    var node = getSelectedNode();
    var ext = assetFileExtension(assetSafeFileName(file.name));
    var mime = Core.text(file.type).toLowerCase();
    var isImage = mime.indexOf('image/') === 0 || IMAGE_EXTS.indexOf(ext) >= 0;
    var isVideo = mime.indexOf('video/') === 0 || VIDEO_EXTS.indexOf(ext) >= 0;
    var isAudio = mime.indexOf('audio/') === 0 || AUDIO_EXTS.indexOf(ext) >= 0;
    var dialogueNode = !!(node && (node.type === 'dialogue' || node.type === 'direction'));
    var hasSpeaker = dialogueNode && !!Core.text(node.speakerId).trim();
    if (isVideo) return { kind: 'video', mediaType: 'video' };
    if (isAudio) return { kind: hasSpeaker ? 'voice' : 'bgm', mediaType: '' };
    if (isImage) return hasSpeaker ? { kind: 'video', mediaType: 'portrait' } : { kind: 'background', mediaType: '' };
    return null;
  }

  /* ---------- IndexedDB ---------- */

  function openAssetDb() {
    if (assetState.db) return Promise.resolve(assetState.db);
    if (assetState.dbReady) return assetState.dbReady;
    assetState.dbReady = new Promise(function (resolve, reject) {
      if (!('indexedDB' in window)) {
        reject(new Error('此浏览器不支持 IndexedDB'));
        return;
      }
      var request;
      try {
        request = window.indexedDB.open(ASSET_DB_NAME, ASSET_DB_VERSION);
      } catch (error) {
        reject(error);
        return;
      }
      request.onupgradeneeded = function () {
        var db = request.result;
        if (!db.objectStoreNames.contains(ASSET_STORE_NAME)) {
          db.createObjectStore(ASSET_STORE_NAME, { keyPath: 'path' });
        }
      };
      request.onsuccess = function () {
        var db = request.result;
        db.onversionchange = function () {
          try { db.close(); } catch (error) { /* noop */ }
          assetState.db = null;
        };
        assetState.db = db;
        assetState.dbError = '';
        resolve(db);
      };
      request.onerror = function () {
        reject(new Error(request.error && request.error.message ? request.error.message : '无法打开 IndexedDB'));
      };
      request.onblocked = function () {
        reject(new Error('IndexedDB 被其它标签页占用'));
      };
    }).catch(function (error) {
      assetState.dbReady = null;
      assetState.db = null;
      assetState.dbError = error && error.message ? error.message : 'IndexedDB 不可用';
      throw error;
    });
    return assetState.dbReady;
  }

  function loadAllCachedAssets() {
    return openAssetDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var transaction;
        try {
          transaction = db.transaction(ASSET_STORE_NAME, 'readonly');
        } catch (error) {
          reject(error);
          return;
        }
        var request = transaction.objectStore(ASSET_STORE_NAME).getAll();
        request.onsuccess = function () { resolve(Array.isArray(request.result) ? request.result : []); };
        request.onerror = function () { reject(request.error || new Error('读取 IndexedDB 失败')); };
      });
    });
  }

  function putCachedAsset(record) {
    return openAssetDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var transaction;
        try {
          transaction = db.transaction(ASSET_STORE_NAME, 'readwrite');
        } catch (error) {
          reject(error);
          return;
        }
        transaction.objectStore(ASSET_STORE_NAME).put(record);
        transaction.oncomplete = function () { resolve(record); };
        transaction.onerror = function () { reject(transaction.error || new Error('IndexedDB 写入失败')); };
        transaction.onabort = function () { reject(transaction.error || new Error('IndexedDB 写入被中止')); };
      });
    });
  }

  function initAssetCache() {
    return loadAllCachedAssets().then(function (records) {
      cachedAssets = new Map();
      records.forEach(function (record) {
        if (record && typeof record.path === 'string' && record.blob) cachedAssets.set(record.path, record);
      });
      assetState.dbError = '';
    }).catch(function (error) {
      assetState.dbError = error && error.message ? error.message : 'IndexedDB 不可用';
    }).then(function () {
      refreshAfterAssetCacheChange();
    });
  }

  function refreshAfterAssetCacheChange() {
    if (state.story && state.selectedId) {
      var active = document.activeElement;
      var editingInspector = !!(active && els.inspectorBody.contains(active) && active.matches && active.matches('input, textarea, select'));
      if (!editingInspector) renderInspector(true);
    }
    if (!els.assetModal.hidden) {
      renderAssetMapList();
      updateAssetStoreStatusUI();
    }
  }

  /* ---------- preview URLs, placeholders & media errors ---------- */

  function urlForCachedPath(path) {
    var record = cachedAssets.get(path);
    if (!record || !record.blob) return '';
    if (assetPreviewUrls.has(path)) return assetPreviewUrls.get(path);
    try {
      var url = URL.createObjectURL(record.blob);
      assetPreviewUrls.set(path, url);
      return url;
    } catch (error) {
      return '';
    }
  }

  function invalidatePreviewUrl(path) {
    if (!assetPreviewUrls.has(path)) return;
    try { URL.revokeObjectURL(assetPreviewUrls.get(path)); } catch (error) { /* noop */ }
    assetPreviewUrls.delete(path);
  }

  function clearAssetObjectUrls() {
    assetPreviewUrls.forEach(function (url) {
      try { URL.revokeObjectURL(url); } catch (error) { /* noop */ }
    });
    assetPreviewUrls.clear();
    ASSET_KIND_ORDER.forEach(function (kind) {
      var draft = assetState.drafts[kind];
      if (draft && draft.localUrl) {
        try { URL.revokeObjectURL(draft.localUrl); } catch (error) { /* noop */ }
        draft.localUrl = '';
      }
    });
  }

  function assetPreviewInfo(path) {
    var record = cachedAssets.get(path);
    var url = urlForCachedPath(path);
    return {
      path: path,
      filename: record && record.name ? record.name : assetFileNameFromPath(path),
      url: url,
      cached: !!url,
      type: record && record.type ? record.type : '',
      size: record && record.size ? record.size : 0
    };
  }

  function assetPlaceholderGlyph(previewKind) {
    if (previewKind === 'video') return '▶';
    if (previewKind === 'audio') return '♪';
    return '图';
  }

  function assetPreviewPlaceholderMarkup(previewKind, filename, note) {
    var kind = previewKind === 'video' ? 'video' : previewKind === 'audio' ? 'audio' : 'image';
    return '<div class="asset-placeholder" data-asset-placeholder data-preview-kind="' + esc(kind) + '" data-file-name="' + esc(filename) + '">' +
      '<span class="asset-placeholder-icon" aria-hidden="true">' + assetPlaceholderGlyph(kind) + '</span>' +
      '<strong>' + esc(filename) + '</strong>' +
      '<small>' + esc(note || '预览不可用') + '</small>' +
      '</div>';
  }

  function assetPreviewHolderMarkup(previewKind, url, filename, options) {
    options = options || {};
    var kind = previewKind === 'video' ? 'video' : previewKind === 'audio' ? 'audio' : 'image';
    if (!url) return assetPreviewPlaceholderMarkup(kind, filename, options.note || '尚未缓存 · 导出时写入打包清单');
    var media;
    if (kind === 'video') {
      media = '<video class="asset-preview-video" src="' + esc(url) + '" muted loop playsinline preload="metadata"' +
        (options.autoplay === false ? '' : ' autoplay') + (options.controls ? ' controls' : '') + '></video>';
    } else if (kind === 'audio') {
      media = '<audio class="asset-preview-audio" src="' + esc(url) + '" controls preload="metadata"></audio>';
    } else {
      media = '<img class="asset-preview-img" src="' + esc(url) + '" alt="' + esc(filename) + '" loading="lazy" decoding="async">';
    }
    return '<div class="asset-media-holder is-' + kind + '" data-asset-preview-holder data-preview-kind="' + kind + '" data-preview-file="' + esc(filename) + '" data-preview-note="' + esc(options.note || '预览不可用') + '">' +
      media + '</div>';
  }

  function handlePreviewMediaError(event) {
    var media = event && event.target;
    if (!media || !media.closest) return;
    var holder = media.closest('[data-asset-preview-holder]');
    if (!holder) return;
    var kind = holder.getAttribute('data-preview-kind') || 'image';
    var filename = holder.getAttribute('data-preview-file') || '未命名素材';
    var note = holder.getAttribute('data-preview-note') || '预览不可用';
    holder.outerHTML = assetPreviewPlaceholderMarkup(kind, filename, note);
  }

  /* ---------- data for the popup player preview ---------- */

  function collectPreviewAssetBlobs() {
    var blobs = {};
    cachedAssets.forEach(function (record, path) {
      if (record && record.blob) blobs[path] = record.blob;
    });
    return blobs;
  }

  /* ---------- inspector / panel previews ---------- */

  function nodePreviewItems(node) {
    var items = [];
    if (!node) return items;
    if (Core.text(node.backgroundId).trim()) {
      var background = Core.resolveBackground(manifest, Core.text(node.backgroundId).trim());
      if (background && Core.assetSource(background)) {
        items.push({ previewKind: 'image', kindLabel: '背景', title: Core.text(background.name) || node.backgroundId, path: Core.assetSource(background) });
      }
    }
    if (node.type === 'dialogue' || node.type === 'direction') {
      var character = Core.resolveChar(manifest, node.speakerId) || {};
      var charName = Core.text(character.name).trim() || node.speakerId || '角色';
      var portrait = Core.text(node.portrait).trim() || Core.resolvePortrait(character, node.expression);
      if (portrait) items.push({ previewKind: 'image', kindLabel: '立绘', title: charName, path: portrait });
      var video = Core.text(node.video).trim() || Core.text(character.video).trim();
      if (video) items.push({ previewKind: 'video', kindLabel: '视频', title: charName, path: video });
      var voice = Core.text(node.voice).trim() || Core.text(character.voice).trim();
      if (voice) items.push({ previewKind: 'audio', kindLabel: '语音', title: charName, path: voice });
    }
    if (Core.text(node.bgmId).trim() && node.bgmId !== '__stop__') {
      var bgm = Core.resolveBgm(manifest, Core.text(node.bgmId).trim());
      if (bgm && Core.assetSource(bgm)) {
        items.push({ previewKind: 'audio', kindLabel: 'BGM', title: Core.text(bgm.name) || node.bgmId, path: Core.assetSource(bgm) });
      }
    }
    return items;
  }

  function nodeAssetPreviewMarkup(node) {
    var items = nodePreviewItems(node);
    var head = '<div class="node-assets-head"><span>当前节点素材预览</span>' +
      '<button type="button" data-action="import-current-asset">＋ 导入素材</button></div>';
    if (!items.length) {
      return '<section class="node-assets" aria-label="当前节点素材预览">' + head +
        '<p class="node-assets-empty-copy">这个节点还没有引用可预览的素材。点击「导入素材」或用顶部导入按钮选择图片 / 视频 / 音频；带映射的素材会显示在这里。</p>' +
        '</section>';
    }
    var tiles = items.map(function (item) {
      var info = assetPreviewInfo(item.path);
      var wide = item.previewKind === 'audio' || item.kindLabel === '背景' ? ' is-wide' : '';
      var badge = info.cached
        ? '<span class="asset-cache-badge is-cached">已缓存</span>'
        : '<span class="asset-cache-badge is-missing">未缓存</span>';
      var note = info.cached ? '预览不可用' : '尚未缓存 · 导出时写入打包清单';
      return '<div class="node-asset-tile is-' + item.previewKind + wide + '" data-preview-path="' + esc(item.path) + '">' +
        '<div class="node-asset-tile-head"><span>' + esc(item.kindLabel) + ' · ' + esc(item.title) + '</span>' + badge + '</div>' +
        '<div class="node-asset-tile-media">' + assetPreviewHolderMarkup(item.previewKind, info.url, info.filename, { note: note, controls: item.previewKind === 'audio', autoplay: item.previewKind === 'video' }) + '</div>' +
        '<code class="node-asset-path" title="' + esc(item.path) + '">' + esc(item.path) + '</code>' +
        '</div>';
    }).join('');
    return '<section class="node-assets" aria-label="当前节点素材预览">' + head +
      '<p class="node-assets-note">来自草稿映射；Blob 缓存在 IndexedDB，刷新后自动恢复预览。</p>' +
      '<div class="node-assets-grid">' + tiles + '</div></section>';
  }

  function allManifestAssetItems() {
    var items = [];
    var backgrounds = assetGroup('background');
    Object.keys(backgrounds).forEach(function (id) {
      var entry = backgrounds[id] && typeof backgrounds[id] === 'object' ? backgrounds[id] : {};
      var path = Core.assetSource(entry);
      if (path) items.push({ previewKind: 'image', groupLabel: '背景', title: Core.text(entry.name) || id, key: id, path: path });
    });
    var characters = assetGroup('video');
    Object.keys(characters).forEach(function (id) {
      var character = characters[id] && typeof characters[id] === 'object' ? characters[id] : {};
      var name = Core.text(character.name).trim() || id;
      var portrait = Core.text(character.portrait).trim();
      if (portrait) items.push({ previewKind: 'image', groupLabel: '立绘', title: name, key: id, path: portrait });
      if (character.portraits && typeof character.portraits === 'object') {
        Object.keys(character.portraits).forEach(function (expression) {
          var expressionPath = Core.text(character.portraits[expression]).trim();
          if (expressionPath) items.push({ previewKind: 'image', groupLabel: '表情立绘', title: name + ' · ' + expression, key: id, path: expressionPath });
        });
      }
      var video = Core.text(character.video).trim();
      if (video) items.push({ previewKind: 'video', groupLabel: '角色视频', title: name, key: id, path: video });
      var voice = Core.text(character.voice).trim();
      if (voice) items.push({ previewKind: 'audio', groupLabel: '语音', title: name, key: id, path: voice });
    });
    var bgms = assetGroup('bgm');
    Object.keys(bgms).forEach(function (id) {
      var entry = bgms[id] && typeof bgms[id] === 'object' ? bgms[id] : {};
      var path = Core.assetSource(entry);
      if (path) items.push({ previewKind: 'audio', groupLabel: 'BGM', title: Core.text(entry.name) || id, key: id, path: path });
    });
    return items;
  }

  function assetMapThumbMarkup(item, info) {
    if (info.cached && item.previewKind === 'image') {
      return '<div class="asset-map-thumb">' + assetPreviewHolderMarkup('image', info.url, info.filename, { note: '预览不可用' }) + '</div>';
    }
    if (info.cached && item.previewKind === 'video') {
      return '<div class="asset-map-thumb">' + assetPreviewHolderMarkup('video', info.url, info.filename, { controls: false, autoplay: false, note: '预览不可用' }) + '</div>';
    }
    if (info.cached && item.previewKind === 'audio') {
      return '<div class="asset-map-thumb"><span class="asset-map-audio-glyph" aria-hidden="true">♪</span></div>';
    }
    return '<div class="asset-map-thumb">' + assetPreviewPlaceholderMarkup(item.previewKind, info.filename, '未缓存') + '</div>';
  }

  function renderAssetMapList() {
    if (!els.assetMapList) return;
    var items = allManifestAssetItems();
    if (!items.length) {
      els.assetMapList.innerHTML = '<div class="asset-map-head">草稿资源映射与缓存 <span>暂无素材映射</span></div>' +
        '<div class="asset-map-empty">登记素材后，这里会显示规范化路径、IndexedDB 缓存状态与预览占位。</div>';
      return;
    }
    var cachedCount = 0;
    var rows = items.map(function (item) {
      var info = assetPreviewInfo(item.path);
      if (info.cached) cachedCount += 1;
      return '<div class="asset-map-item" data-map-path="' + esc(item.path) + '">' +
        assetMapThumbMarkup(item, info) +
        '<div class="asset-map-copy"><strong>' + esc(item.groupLabel) + ' · ' + esc(item.title) + '</strong>' +
        '<small>' + esc(item.key) + ' · ' + esc(item.path) + '</small></div>' +
        (info.cached ? '<span class="asset-cache-badge is-cached">已缓存</span>' : '<span class="asset-cache-badge is-missing">未缓存</span>') +
        '</div>';
    }).join('');
    els.assetMapList.innerHTML = '<div class="asset-map-head">草稿资源映射与缓存 <span>' + items.length + ' 项 · 已缓存 ' + cachedCount + ' 项</span></div>' +
      '<div class="asset-map-items">' + rows + '</div>';
  }

  function updateAssetStoreStatusUI() {
    if (!els.assetSaveBar) return;
    var missing = [];
    try {
      var referenced = collectReferencedAssetPaths(state.story, manifest);
      missing = referenced.filter(function (item) { return !cachedAssets.has(item.path) && item.path.indexOf('replaceables/') === 0; });
    } catch (error) { /* keep empty */ }
    if (assetState.dbError) {
      els.assetSaveTitle.textContent = 'IndexedDB 不可用，素材不会被记住';
      els.assetSaveNotice.textContent = '无法写入素材缓存：' + assetState.dbError + '。请检查浏览器是否允许本地存储；导出可玩包时会把这些素材写入打包清单。';
      els.assetCacheSummary.textContent = '缓存不可用';
      els.assetCacheSummary.classList.add('is-missing');
      els.assetSaveBar.classList.remove('is-saved');
      return;
    }
    els.assetSaveTitle.textContent = '资源映射已自动保存到草稿';
    els.assetSaveNotice.textContent = '素材 Blob 存入 IndexedDB；导出可玩包时自动生成 manifest.js 并打包缓存素材。无需下载 manifest.js。';
    els.assetCacheSummary.textContent = 'IndexedDB 已缓存 ' + cachedAssets.size + ' 个 · 未缓存 ' + missing.length + ' 个';
    els.assetCacheSummary.classList.toggle('is-missing', missing.length > 0);
    els.assetSaveBar.classList.add('is-saved');
  }

  /* ---------- asset modal form ---------- */

  function hideAssetError() {
    els.assetError.hidden = true;
    els.assetError.textContent = '';
  }

  function showAssetError(message) {
    els.assetError.textContent = message;
    els.assetError.hidden = false;
    els.assetSuccess.hidden = true;
    els.assetSuccess.textContent = '';
  }

  function showAssetSuccess(message) {
    els.assetSuccess.textContent = message;
    els.assetSuccess.hidden = false;
    hideAssetError();
  }

  function hideAssetMessages() {
    hideAssetError();
    els.assetSuccess.hidden = true;
    els.assetSuccess.textContent = '';
  }

  function setAssetHint(element, tone, message) {
    if (!element) return;
    element.className = 'resolved-hint' + (tone === 'missing' ? ' is-missing' : tone === 'neutral' ? ' is-neutral' : tone === 'update' ? ' is-update' : '');
    element.innerHTML = '<span class="resolved-dot"></span><span>' + esc(message) + '</span>';
  }

  function assetRegisterLabel(kind, draft) {
    if (kind === 'background' || kind === 'bgm') {
      var id = Core.text(draft.id).trim();
      return id && assetGroup(kind)[id] ? '更新已有条目' : '存入 IndexedDB 并登记到草稿';
    }
    if (draft.targetId === '__new__') return '新建角色并登记';
    return '更新角色并登记';
  }

  function updateAssetTabUI() {
    if (!els.assetTabs) return;
    Array.prototype.forEach.call(els.assetTabs.querySelectorAll('[data-asset-kind]'), function (tab) {
      var active = tab.getAttribute('data-asset-kind') === assetState.kind;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.setAttribute('tabindex', active ? '0' : '-1');
    });
  }

  function assetTargetOptionsMarkup(kind, current, mediaType) {
    var characters = assetGroup('video');
    if (current !== '__new__' && !Object.prototype.hasOwnProperty.call(characters, current)) current = '__new__';
    var html = '<option value="__new__"' + (current === '__new__' ? ' selected' : '') + '>＋ 新建角色条目</option>';
    Object.keys(characters).forEach(function (id) {
      var character = characters[id] && typeof characters[id] === 'object' ? characters[id] : {};
      var name = Core.text(character.name).trim() || id;
      var fieldName = kind === 'video' ? (mediaType === 'portrait' ? 'portrait' : 'video') : 'voice';
      var hasField = !!Core.text(character[fieldName]).trim();
      var suffix = hasField ? (kind === 'video' ? (mediaType === 'portrait' ? ' · 已有立绘' : ' · 已有视频') : ' · 已有语音') : '';
      html += '<option value="' + esc(id) + '"' + (current === id ? ' selected' : '') + '>' + esc(name) + ' · ' + esc(id) + esc(suffix) + '</option>';
    });
    return html;
  }

  function assetDraftPreviewMarkup(kind, draft) {
    if (!draft.file) {
      return '<div class="asset-draft-preview-empty">选择或拖入文件后，这里会立即用 <code>URL.createObjectURL</code> 显示本地预览；不会触发下载。</div>';
    }
    var previewKind = assetMediaKind(kind, draft);
    var filename = draft.filename || assetSafeFileName(draft.file.name);
    return '<div class="asset-draft-preview">' +
      '<div class="asset-draft-preview-head"><span>本地预览 · 对象 URL</span><small>' + esc(filename) + ' · ' + formatFileSize(draft.file.size) + '</small></div>' +
      '<div class="asset-draft-preview-stage is-' + previewKind + '">' +
      assetPreviewHolderMarkup(previewKind, draft.localUrl || '', filename, { controls: true, note: '预览不可用，但仍可存入 IndexedDB 并打包' }) +
      '</div></div>';
  }

  function assetPathMarkup(kind, draft) {
    var path = assetPathForDraft(kind, draft);
    return '<div class="asset-path-preview' + (path ? '' : ' is-empty') + '">' +
      '<span>规范化相对路径（自动生成）</span>' +
      '<code id="assetPathPreview">' + esc(path || assetPathPlaceholder(kind)) + '</code>' +
      '</div>';
  }

  function assetFieldsMarkup(kind) {
    var draft = getAssetDraft(kind);
    var def = assetKindDef(kind);
    var common = assetDraftPreviewMarkup(kind, draft) + assetPathMarkup(kind, draft);

    if (kind === 'background' || kind === 'bgm') {
      var volumeMarkup = '';
      if (kind === 'bgm') {
        volumeMarkup = '<div class="field">' +
          '<label class="field-label" for="assetBgmVolume">单曲音量 <span>写入 manifest 的 0–1 音量</span></label>' +
          '<div class="asset-range-row">' +
            '<input id="assetBgmVolume" class="asset-range" type="range" min="0" max="100" step="1" data-asset-field="volume" value="' + esc(draft.volume) + '">' +
            '<span class="asset-range-value"><span id="assetVolumeValue">' + esc(draft.volume) + '</span><small>/100</small></span>' +
          '</div>' +
          '</div>';
      }
      var idPlaceholder = kind === 'background' ? 'bg_new_scene' : 'bgm_night_walk';
      var namePlaceholder = kind === 'background' ? '例如：雨夜天台 · 新' : '例如：夜行';
      return common +
        '<div class="field-grid">' +
          '<div class="field"><label class="field-label" for="assetResourceId">资源 ID <span>' + (kind === 'background' ? 'manifest.backgrounds' : 'manifest.bgm') + ' 的键</span></label>' +
            '<input id="assetResourceId" class="input mono" data-asset-field="id" value="' + esc(draft.id) + '" placeholder="' + esc(idPlaceholder) + '" autocomplete="off" spellcheck="false"></div>' +
          '<div class="field"><label class="field-label" for="assetResourceName">显示名称 <span>可留空，自动使用文件名</span></label>' +
            '<input id="assetResourceName" class="input" data-asset-field="name" value="' + esc(draft.name) + '" placeholder="' + esc(namePlaceholder) + '" autocomplete="off"></div>' +
        '</div>' +
        '<div id="assetIdHint" class="resolved-hint"></div>' +
        volumeMarkup;
    }

    if (draft.targetId !== '__new__' && !Object.prototype.hasOwnProperty.call(assetGroup('video'), draft.targetId)) {
      draft.targetId = '__new__';
    }
    if (kind === 'video') draft.mediaType = draft.mediaType === 'portrait' ? 'portrait' : 'video';
    var mediaType = draft.mediaType || 'video';
    var targetField = kind === 'video' ? (mediaType === 'portrait' ? 'portrait' : 'video') : 'voice';
    var targetOptions = assetTargetOptionsMarkup(kind, draft.targetId, mediaType);
    var subtypeMarkup = '';
    if (kind === 'video') {
      subtypeMarkup = '<div class="field"><label class="field-label" for="assetCharMediaType">素材类型 <span>选择图片将写入 portrait，视频写入 video</span></label>' +
        '<select id="assetCharMediaType" class="select" data-asset-control="mediaType">' +
          '<option value="video"' + (mediaType === 'video' ? ' selected' : '') + '>角色视频 → characters[id].video</option>' +
          '<option value="portrait"' + (mediaType === 'portrait' ? ' selected' : '') + '>角色立绘 → characters[id].portrait</option>' +
        '</select></div>';
    }
    var targetMarkup;
    if (draft.targetId === '__new__') {
      targetMarkup = '<div class="asset-new-char">' +
        '<div class="asset-new-char-title">新角色条目</div>' +
        '<div class="asset-char-grid">' +
          '<div class="field"><label class="field-label" for="assetNewId">角色 ID</label>' +
            '<input id="assetNewId" class="input mono" data-asset-field="newId" value="' + esc(draft.newId) + '" placeholder="char_new" autocomplete="off" spellcheck="false"></div>' +
          '<div class="field"><label class="field-label" for="assetNewName">显示名称</label>' +
            '<input id="assetNewName" class="input" data-asset-field="newName" value="' + esc(draft.newName) + '" placeholder="例如：新角色" autocomplete="off"></div>' +
          '<div class="field"><label class="field-label" for="assetNewColor">主题色</label>' +
            '<input id="assetNewColor" class="asset-color" type="color" data-asset-field="newColor" value="' + esc(normalizeAssetColor(draft.newColor, def.defaultColor)) + '" aria-label="新角色主题色"></div>' +
        '</div>' +
        '<div id="assetNewCharHint" class="resolved-hint"></div>' +
        '</div>';
    } else {
      var existingChar = manifest.characters && manifest.characters[draft.targetId] && typeof manifest.characters[draft.targetId] === 'object' ? manifest.characters[draft.targetId] : {};
      targetMarkup = '<div class="insp-callout asset-target-note">将更新角色「' + esc(Core.text(existingChar.name).trim() || draft.targetId) + '」的 <code>' + targetField + '</code> 字段；其它立绘、语音或视频映射保持不变。</div>';
    }
    var targetHint = kind === 'video' ? ('写入 characters[id].' + targetField) : '写入 characters[id].voice';
    return common + subtypeMarkup +
      '<div class="field"><label class="field-label" for="assetTargetSelect">登记到哪个角色 <span>' + targetHint + '</span></label>' +
        '<select id="assetTargetSelect" class="select" data-asset-control="targetId">' + targetOptions + '</select></div>' +
      targetMarkup;
  }

  function updateAssetFileBar() {
    var kind = assetState.kind;
    var draft = getAssetDraft(kind);
    els.assetFileName.textContent = draft.file ? draft.filename : '尚未选择文件';
    els.assetFileName.classList.toggle('is-empty', !draft.file);
    els.assetFileNameHint.textContent = draft.file
      ? formatFileSize(draft.file.size) + ' · URL.createObjectURL 本地预览 · 未上传'
      : '文件只在本地浏览器处理，不上传。';
  }

  function updateAssetFormHints() {
    var kind = assetState.kind;
    var draft = getAssetDraft(kind);
    var path = assetPathForDraft(kind, draft);
    var preview = document.getElementById('assetPathPreview');
    if (preview) {
      preview.textContent = path || assetPathPlaceholder(kind);
      var previewRow = preview.closest('.asset-path-preview');
      if (previewRow) previewRow.classList.toggle('is-empty', !path);
    }
    els.assetTargetFolder.textContent = normalizedAssetDirectory(kind, draft);

    if (kind === 'background' || kind === 'bgm') {
      var id = Core.text(draft.id).trim();
      var group = assetGroup(kind);
      var hint;
      if (!id) {
        hint = { tone: 'neutral', message: '填写一个资源 ID；选择文件后会自动生成一个可改的建议值。' };
      } else if (!isValidAssetId(id)) {
        hint = { tone: 'missing', message: 'ID 需以字母开头，只能包含字母、数字、下划线和连字符（最多 48 个字符）。' };
      } else if (kind === 'bgm' && id === '__stop__') {
        hint = { tone: 'missing', message: '__stop__ 是停止 BGM 的保留值，不能作为资源 ID。' };
      } else if (group[id]) {
        hint = { tone: 'update', message: 'ID 已存在：登记会更新已有条目的 name / src' + (kind === 'bgm' ? ' / volume' : '') + '，其它字段保留。' };
      } else {
        hint = { tone: 'ok', message: 'ID 可用，将新增到 manifest.' + (kind === 'background' ? 'backgrounds' : 'bgm') + '。' };
      }
      setAssetHint(document.getElementById('assetIdHint'), hint.tone, hint.message);
    } else if (draft.targetId === '__new__') {
      var newId = Core.text(draft.newId).trim();
      var characters = assetGroup('video');
      var charHint;
      if (!newId) charHint = { tone: 'neutral', message: '填写新角色的 ID（例如 char_c）；选择文件后会自动生成建议值。' };
      else if (!isValidAssetId(newId)) charHint = { tone: 'missing', message: '角色 ID 需以字母开头，只能包含字母、数字、下划线和连字符（最多 48 个字符）。' };
      else if (characters[newId]) charHint = { tone: 'missing', message: '角色 ID 已存在：请选择上方该角色来更新，或换一个 ID。' };
      else charHint = { tone: 'ok', message: '将新建角色条目，并初始化现有的 name / color / accent / portrait / portraits / video / voice 字段。' };
      setAssetHint(document.getElementById('assetNewCharHint'), charHint.tone, charHint.message);
    }

    els.btnRegisterAsset.textContent = assetRegisterLabel(kind, draft);
  }

  function renderAssetFields() {
    ensureAssetState();
    var kind = assetState.kind;
    var def = assetKindDef(kind);
    var draft = getAssetDraft(kind);
    if (kind === 'video' || kind === 'voice') {
      if (draft.targetId !== '__new__' && !Object.prototype.hasOwnProperty.call(assetGroup('video'), draft.targetId)) {
        draft.targetId = '__new__';
      }
    }
    updateAssetTabUI();
    els.assetKindTip.innerHTML = def.tip;
    els.btnChooseAsset.textContent = '选择' + def.pickLabel + '…';
    els.assetFileInput.accept = def.accept;
    els.assetFileInput.value = '';
    updateAssetFileBar();
    els.assetFields.innerHTML = assetFieldsMarkup(kind);
    updateAssetFormHints();
  }

  /* ---------- import handlers ---------- */

  function openQuickAssetPicker() {
    ensureAssetState();
    if (els.quickAssetInput) {
      els.quickAssetInput.value = '';
      els.quickAssetInput.click();
    }
  }

  function handleQuickAssetInputChange() {
    var file = els.quickAssetInput.files && els.quickAssetInput.files[0];
    els.quickAssetInput.value = '';
    if (!file) return;
    beginQuickAssetImport(file);
  }

  function beginQuickAssetImport(file) {
    ensureAssetState();
    var guess = guessAssetImportKind(file);
    if (!guess) {
      toast('只支持导入图片、视频或音频文件。', true);
      return;
    }
    assetState.kind = guess.kind;
    resetAssetDraft(guess.kind);
    var draft = getAssetDraft(guess.kind);
    if (guess.kind === 'video') draft.mediaType = guess.mediaType || 'video';
    var error = validateAssetFile(guess.kind, file, draft.mediaType);
    if (error) {
      openAssetModal(guess.kind);
      showAssetError(error);
      return;
    }
    draft.file = file;
    draft.filename = assetSafeFileName(file.name);
    draft.localUrl = URL.createObjectURL(file);
    fillAssetDraftFromFile(guess.kind, draft, file);
    openAssetModal(guess.kind);
    showAssetSuccess('已用 URL.createObjectURL 载入本地预览。确认路径后点击「存入 IndexedDB 并登记到草稿」，不会触发下载。');
    focusAssetIdentityField();
  }

  function focusAssetIdentityField() {
    window.setTimeout(function () {
      if (els.assetModal.hidden) return;
      var field = els.assetFields.querySelector('[data-asset-field="id"], [data-asset-field="newId"]');
      if (field) {
        field.focus();
        try { field.select(); } catch (error) { /* noop */ }
      }
    }, 30);
  }

  function handleAssetFileChange() {
    var kind = assetState.kind;
    var file = els.assetFileInput.files && els.assetFileInput.files[0];
    els.assetFileInput.value = '';
    if (!file) return;
    var draft = getAssetDraft(kind);
    var mediaType = kind === 'video' ? draft.mediaType || 'video' : '';
    if (kind === 'video') {
      var ext = assetFileExtension(assetSafeFileName(file.name));
      mediaType = ASSET_KINDS.video.portraitExts.indexOf(ext) >= 0 ? 'portrait' : 'video';
    }
    var error = validateAssetFile(kind, file, mediaType);
    if (error) {
      showAssetError(error);
      return;
    }
    if (draft.localUrl) {
      try { URL.revokeObjectURL(draft.localUrl); } catch (revokeError) { /* noop */ }
    }
    draft.file = file;
    draft.filename = assetSafeFileName(file.name);
    draft.localUrl = URL.createObjectURL(file);
    draft.copiedPath = '';
    if (kind === 'video') draft.mediaType = mediaType;
    fillAssetDraftFromFile(kind, draft, file);
    hideAssetMessages();
    renderAssetFields();
    focusAssetIdentityField();
  }

  function handleAssetFieldInput(event) {
    var el = event.target.closest('[data-asset-field]');
    if (!el) return;
    var draft = getAssetDraft(assetState.kind);
    var field = el.dataset.assetField;
    if (field === 'volume') {
      draft.volume = clamp(Math.round(Number(el.value) || 0), 0, 100);
      var valueEl = document.getElementById('assetVolumeValue');
      if (valueEl) valueEl.textContent = String(draft.volume);
    } else {
      draft[field] = el.value;
    }
    hideAssetError();
    updateAssetFormHints();
  }

  function handleAssetFieldChange(event) {
    var el = event.target.closest('[data-asset-control]');
    if (!el) return;
    var kind = assetState.kind;
    var draft = getAssetDraft(kind);
    var control = el.getAttribute('data-asset-control');
    if (control === 'targetId') {
      draft.targetId = el.value;
      hideAssetMessages();
      renderAssetFields();
      return;
    }
    if (control === 'mediaType' && kind === 'video') {
      draft.mediaType = el.value === 'portrait' ? 'portrait' : 'video';
      hideAssetMessages();
      renderAssetFields();
      if (draft.file) {
        var error = validateAssetFile('video', draft.file, draft.mediaType);
        if (error) showAssetError(error);
      }
    }
  }

  function assetDragHasFiles(event) {
    var transfer = event.dataTransfer;
    if (!transfer) return false;
    if (transfer.types) {
      for (var i = 0; i < transfer.types.length; i += 1) {
        if (transfer.types[i] === 'Files') return true;
      }
    }
    return !!(transfer.files && transfer.files.length);
  }

  function onAssetDragEnter(event) {
    if (!assetDragHasFiles(event)) return;
    event.preventDefault();
    els.assetDropzone.classList.add('is-dragover');
  }

  function onAssetDragOver(event) {
    if (!assetDragHasFiles(event)) return;
    event.preventDefault();
    try { event.dataTransfer.dropEffect = 'copy'; } catch (error) { /* noop */ }
    els.assetDropzone.classList.add('is-dragover');
  }

  function onAssetDragLeave(event) {
    if (!els.assetDropzone.contains(event.relatedTarget)) els.assetDropzone.classList.remove('is-dragover');
  }

  function onAssetDrop(event) {
    if (!assetDragHasFiles(event)) return;
    event.preventDefault();
    els.assetDropzone.classList.remove('is-dragover');
    var files = event.dataTransfer.files;
    if (!files || !files.length) return;
    var file = files[0];
    beginQuickAssetImport(file);
    if (files.length > 1) {
      showAssetSuccess('一次登记一个文件：已载入第一个「' + assetSafeFileName(file.name) + '」的本地预览；其余文件请逐个导入。');
    }
  }

  /* ---------- register asset in IndexedDB & draft mapping ---------- */

  function applyManifestChange() {
    window.RAINSEED_MANIFEST = manifest;
    refreshDatalists();
    refreshAllCards();
    if (getSelectedNode()) renderInspector(true);
    if (!els.assetModal.hidden) {
      renderAssetMapList();
      updateAssetStoreStatusUI();
    }
  }

  function ensureAssetNotSaving() {
    if (assetState.savingAsset) return false;
    return true;
  }

  async function registerAsset() {
    ensureAssetState();
    if (!ensureAssetNotSaving()) return;
    var kind = assetState.kind;
    var def = assetKindDef(kind);
    var draft = getAssetDraft(kind);
    var mediaType = kind === 'video' ? (draft.mediaType === 'portrait' ? 'portrait' : 'video') : '';
    hideAssetError();

    if (!draft.file) {
      showAssetError('请先选择或拖入一个' + def.pickLabel + '文件，再进行登记。');
      return;
    }
    var fileError = validateAssetFile(kind, draft.file, mediaType);
    if (fileError) {
      showAssetError(fileError);
      return;
    }

    var filename = assetSafeFileName(draft.filename || draft.file.name);
    var id = '';
    var name = '';
    var ownerId = '';
    var action = '';
    var newCharColor = '';

    if (kind === 'background' || kind === 'bgm') {
      id = Core.text(draft.id).trim();
      var idError = validateNewAssetId(kind, id);
      if (idError) {
        showAssetError(idError);
        return;
      }
      name = Core.text(draft.name).trim() || displayNameFromFile(filename);
    } else if (kind === 'video' || kind === 'voice') {
      var targetId = Core.text(draft.targetId) || '__new__';
      if (targetId === '__new__') {
        id = Core.text(draft.newId).trim();
        var charIdError = validateNewAssetId('character', id);
        if (charIdError) {
          showAssetError(charIdError);
          return;
        }
        if (assetGroup('video')[id]) {
          showAssetError('角色 ID 已存在：请在上方选择该角色来更新，或换一个角色 ID。');
          return;
        }
        name = Core.text(draft.newName).trim() || displayNameFromFile(filename);
        newCharColor = normalizeAssetColor(draft.newColor, def.defaultColor);
      } else {
        var existingChar = assetGroup('video')[targetId];
        if (!existingChar || typeof existingChar !== 'object' || Array.isArray(existingChar)) {
          showAssetError('找不到目标角色「' + targetId + '」。请切换「登记到哪个角色」。');
          return;
        }
        id = targetId;
        name = Core.text(existingChar.name).trim() || targetId;
      }
      ownerId = id;
    }

    var path = normalizedAssetPath(kind, ownerId, filename);
    if (!isSafeRelativeAssetPath(path)) {
      showAssetError('生成的路径不是安全的相对路径，已阻止登记。请检查文件名和角色 ID。');
      return;
    }

    assetState.savingAsset = true;
    els.btnRegisterAsset.disabled = true;
    els.btnRegisterAsset.textContent = '正在写入 IndexedDB…';
    try {
      var record = {
        path: path,
        name: filename,
        type: draft.file.type || '',
        size: draft.file.size || 0,
        blob: draft.file.slice(0, draft.file.size, draft.file.type || ''),
        kind: kind,
        ownerId: ownerId,
        label: name,
        updatedAt: Date.now()
      };
      await putCachedAsset(record);

      if (kind === 'background' || kind === 'bgm') {
        var group = ensureAssetGroup(kind);
        action = group[id] ? '更新' : '新增';
        var existing = group[id] && typeof group[id] === 'object' && !Array.isArray(group[id]) ? group[id] : {};
        if (kind === 'background') {
          group[id] = Object.assign({}, existing, { name: name, src: path });
        } else {
          var volume = clamp(Math.round(Number(draft.volume)), 0, 100);
          if (!Number.isFinite(volume)) volume = 70;
          group[id] = Object.assign({}, existing, { name: name, src: path, volume: volume / 100 });
        }
      } else if (kind === 'video') {
        var characters = ensureAssetGroup('video');
        if (draft.targetId === '__new__') {
          characters[id] = {
            name: name,
            color: newCharColor,
            accent: newCharColor,
            portrait: '',
            portraits: {},
            video: '',
            voice: ''
          };
          action = '新增';
        } else {
          action = '更新';
        }
        characters[id][mediaType] = path;
      } else {
        var voiceCharacters = ensureAssetGroup('video');
        if (draft.targetId === '__new__') {
          voiceCharacters[id] = {
            name: name,
            color: newCharColor,
            accent: newCharColor,
            portrait: '',
            portraits: {},
            video: '',
            voice: path
          };
          action = '新增';
        } else {
          voiceCharacters[id].voice = path;
          action = '更新';
        }
      }

      cachedAssets.set(path, record);
      invalidatePreviewUrl(path);
      window.RAINSEED_MANIFEST = manifest;
      resetAssetDraft(kind);
      applyManifestChange();
      saveDraft(false);
      renderAssetFields();
      renderAssetMapList();
      updateAssetStoreStatusUI();
      showAssetSuccess('已存入 IndexedDB 并' + (action === '更新' ? '更新' : '写入') + '草稿映射：' + path + '。无需下载；点击「导出可玩包.zip」时会自动生成 manifest.js 并打包。');
      if (els.btnChooseAsset) els.btnChooseAsset.focus();
    } catch (error) {
      showAssetError('写入 IndexedDB 失败：' + (error && error.message ? error.message : '未知错误') + '。素材未登记；请检查浏览器是否允许本地存储。');
    } finally {
      assetState.savingAsset = false;
      if (els.btnRegisterAsset) {
        els.btnRegisterAsset.disabled = false;
        updateAssetFormHints();
      }
    }
  }

  /* ---------- manifest snapshot, asset collection & zip export ---------- */

  function buildManifestCode() {
    var copy = JSON.parse(JSON.stringify(manifest || {}));
    if (!copy.format) copy.format = 'rainseed.manifest';
    if (!copy.version) copy.version = 1;
    if (!copy.project || typeof copy.project !== 'object' || Array.isArray(copy.project)) {
      copy.project = {
        title: 'Rainseed Studio',
        kicker: '互动叙事 · 短篇',
        coverBackgroundId: 'bg_title',
        footer: '本地运行 · 无需联网'
      };
    }
    if (!copy.ui || typeof copy.ui !== 'object' || Array.isArray(copy.ui)) {
      copy.ui = {
        narratorName: '旁白',
        directionName: '演出手记',
        unknownSpeakerName: '未知声源',
        defaultChoicePrompt: '你要怎么做？'
      };
    }
    ['characters', 'backgrounds', 'bgm'].forEach(function (name) {
      if (!copy[name] || typeof copy[name] !== 'object' || Array.isArray(copy[name])) copy[name] = {};
    });
    var code = [
      '/*',
      ' * Rainseed Studio · resource mapping',
      ' * 由创作编辑器为可玩包自动生成；路径均为相对路径。',
      ' */',
      'window.RAINSEED_MANIFEST = ' + JSON.stringify(copy, null, 2) + ';',
      ''
    ].join('\n');
    return { code: code, data: copy };
  }

  function buildStoryCode(storyData) {
    return [
      '/*',
      ' * Rainseed Studio · story export',
      ' * 由创作编辑器为可玩包自动生成。',
      ' */',
      'window.RAINSEED_STORY = ' + JSON.stringify(storyData, null, 2) + ';',
      ''
    ].join('\n');
  }

  function addReferencedAsset(map, rawPath, role) {
    var path = Core.text(rawPath).trim();
    if (!path || path.indexOf('replaceables/') !== 0) return;
    var item = map.get(path);
    if (!item) {
      item = { path: path, roles: [] };
      map.set(path, item);
    }
    if (role && item.roles.indexOf(role) < 0) item.roles.push(role);
  }

  function collectReferencedAssetPaths(storyData, manifestData) {
    var map = new Map();
    var m = manifestData || manifest || {};
    var backgrounds = m.backgrounds && typeof m.backgrounds === 'object' ? m.backgrounds : {};
    Object.keys(backgrounds).forEach(function (id) {
      var entry = backgrounds[id] && typeof backgrounds[id] === 'object' ? backgrounds[id] : {};
      addReferencedAsset(map, Core.assetSource(entry), '背景 · ' + id + (entry.name ? ' · ' + entry.name : ''));
    });
    var characters = m.characters && typeof m.characters === 'object' ? m.characters : {};
    Object.keys(characters).forEach(function (id) {
      var character = characters[id] && typeof characters[id] === 'object' ? characters[id] : {};
      var name = Core.text(character.name).trim() || id;
      addReferencedAsset(map, character.portrait, '角色立绘 · ' + name + '（' + id + '）');
      if (character.portraits && typeof character.portraits === 'object') {
        Object.keys(character.portraits).forEach(function (expression) {
          addReferencedAsset(map, character.portraits[expression], '表情立绘「' + expression + '」· ' + name + '（' + id + '）');
        });
      }
      addReferencedAsset(map, character.video, '角色视频 · ' + name + '（' + id + '）');
      addReferencedAsset(map, character.voice, '角色语音 · ' + name + '（' + id + '）');
    });
    var bgms = m.bgm && typeof m.bgm === 'object' ? m.bgm : {};
    Object.keys(bgms).forEach(function (id) {
      var entry = bgms[id] && typeof bgms[id] === 'object' ? bgms[id] : {};
      addReferencedAsset(map, Core.assetSource(entry), 'BGM · ' + id + (entry.name ? ' · ' + entry.name : ''));
    });
    var nodes = storyData && Array.isArray(storyData.nodes) ? storyData.nodes : [];
    nodes.forEach(function (node) {
      var label = Core.text(node.label).trim() || node.id;
      addReferencedAsset(map, node.portrait, '节点立绘 · ' + label + '（' + node.id + '）');
      addReferencedAsset(map, node.video, '节点视频 · ' + label + '（' + node.id + '）');
      addReferencedAsset(map, node.voice, '节点语音 · ' + label + '（' + node.id + '）');
    });
    return Array.from(map.values()).sort(function (a, b) {
      return a.path.localeCompare(b.path);
    });
  }

  function buildPackChecklistText(missing, title) {
    var lines = [];
    lines.push('Rainseed Studio · 可玩包缺失素材清单');
    lines.push('故事：' + title);
    lines.push('生成时间：' + new Date().toLocaleString());
    lines.push('');
    lines.push('zip 已包含 index.html、story.js、manifest.js、玩家端运行文件，以及 IndexedDB 中已缓存的素材。');
    lines.push('下面这些映射指向的素材在导出时尚未缓存，因此不在 zip 里。');
    lines.push('请按列出的相对路径把它们放进解压后的文件夹（对应 replaceables/ 子目录），再重新打开 index.html：');
    lines.push('');
    missing.forEach(function (item, index) {
      lines.push((index + 1) + '. ' + item.path);
      if (item.roles && item.roles.length) lines.push('   用途：' + item.roles.join('；'));
    });
    lines.push('');
    lines.push('合计：' + missing.length + ' 个文件。所有路径均相对于解压后的 index.html，不需要填写 C:\\ 这类绝对路径。');
    return lines.join('\r\n');
  }

  function setExportZipBusy(busy) {
    assetState.exporting = busy;
    if (!els.btnExportZip) return;
    els.btnExportZip.disabled = busy;
    var label = els.btnExportZip.querySelector('.btn-label');
    if (label) label.textContent = busy ? '正在打包…' : '导出可玩包.zip';
    els.btnExportZip.title = busy ? '正在生成可玩包.zip' : '导出可玩包.zip（纯前端打包）';
  }

  async function exportPlayableZip() {
    if (assetState.exporting) return;
    if (!window.RainseedZip || typeof window.RainseedZip.create !== 'function') {
      toast('缺少内置 ZIP 写入器 js/zip-lite.js，无法导出可玩包。', true);
      return;
    }
    var bundle = window.RAINSEED_PLAYER_BUNDLE;
    if (!bundle || !bundle.files) {
      toast('缺少内置玩家端文件包 js/player-bundle.js，无法导出可玩包。', true);
      return;
    }
    setExportZipBusy(true);
    try {
      var files = bundle.files;
      var required = ['index.html', 'css/player.css', 'js/core.js', 'js/player.js'];
      required.forEach(function (name) {
        if (typeof files[name] !== 'string' || !files[name]) throw new Error('内置玩家端文件缺失：' + name);
      });
      var story = prepareExportStory();
      var builtManifest = buildManifestCode();
      var title = Core.text(story.meta.title).trim() || '未命名故事';
      var indexHtml = files['index.html'].replace(/<title>[\s\S]*?<\/title>/i, '<title>' + esc(title) + ' · Rainseed Studio</title>');
      var entries = [
        { name: '.nomedia', data: '' },
        { name: 'index.html', data: indexHtml },
        { name: 'story.js', data: buildStoryCode(story) },
        { name: 'manifest.js', data: builtManifest.code },
        { name: 'css/player.css', data: files['css/player.css'] },
        { name: 'js/core.js', data: files['js/core.js'] },
        { name: 'js/player.js', data: files['js/player.js'] }
      ];
      var cachedPaths = Array.from(cachedAssets.keys()).filter(isSafeRelativeAssetPath).sort();
      cachedPaths.forEach(function (path) {
        var record = cachedAssets.get(path);
        if (record && record.blob) entries.push({ name: path, data: record.blob });
      });
      var referenced = collectReferencedAssetPaths(story, builtManifest.data);
      var missing = referenced.filter(function (item) { return !cachedAssets.has(item.path); });
      if (missing.length) entries.push({ name: '打包清单.txt', data: buildPackChecklistText(missing, title) });
      var zipBlob = await window.RainseedZip.create(entries);
      downloadBlob(zipBlob, 'RainseedStudio-playable.zip');
      toast('已导出 RainseedStudio-playable.zip：内置 ' + cachedPaths.length + ' 个 IndexedDB 缓存素材' +
        (missing.length ? '；' + missing.length + ' 个未缓存素材已列在 打包清单.txt' : '') + '。');
    } catch (error) {
      toast('导出可玩包失败：' + (error && error.message ? error.message : '未知错误'), true);
    } finally {
      setExportZipBusy(false);
    }
  }

  /* ---------- modal lifecycle ---------- */

  function renderAssetModal() {
    ensureAssetState();
    renderAssetFields();
    renderAssetMapList();
    updateAssetStoreStatusUI();
  }

  function openAssetModal(initialKind) {
    closeAddMenu();
    if (!els.packageModal.hidden) closePackageModal();
    ensureAssetState();
    if (typeof initialKind === 'string' && ASSET_KINDS[initialKind]) assetState.kind = initialKind;
    assetState.returnFocus = document.activeElement;
    els.assetModal.hidden = false;
    hideAssetMessages();
    renderAssetModal();
    var activeTab = els.assetTabs.querySelector('.asset-tab.is-active');
    if (activeTab) activeTab.focus();
  }

  function closeAssetModal() {
    if (els.assetModal.hidden) return;
    els.assetModal.hidden = true;
    if (assetState.returnFocus && typeof assetState.returnFocus.focus === 'function') {
      try { assetState.returnFocus.focus(); } catch (error) { /* noop */ }
    }
  }

  function switchAssetKind(kind) {
    if (!ASSET_KINDS[kind] || kind === assetState.kind) return;
    ensureAssetState();
    assetState.kind = kind;
    hideAssetMessages();
    renderAssetFields();
  }

  /* ---------- modal ---------- */

  function openPackageModal() {
    closeAddMenu();
    state.modalReturnFocus = document.activeElement;
    els.packageModal.hidden = false;
    var first = els.packageModal.querySelector('[data-close-modal]');
    if (first) first.focus();
  }

  function closePackageModal() {
    if (els.packageModal.hidden) return;
    els.packageModal.hidden = true;
    if (state.modalReturnFocus && typeof state.modalReturnFocus.focus === 'function') {
      state.modalReturnFocus.focus();
    }
  }

  /* ---------- global keys / init ---------- */

  function handleKeyDown(event) {
    var key = event.key;
    if ((event.ctrlKey || event.metaKey) && key.toLowerCase() === 's') {
      event.preventDefault();
      saveDraft(true);
      return;
    }
    if (key === 'Escape') {
      if (!els.assetModal.hidden) {
        closeAssetModal();
        return;
      }
      if (!els.packageModal.hidden) {
        closePackageModal();
        return;
      }
      if (!els.addMenu.hidden) {
        closeAddMenu();
        return;
      }
      if (isCompact() && els.inspector.classList.contains('is-open')) {
        closeInspectorDrawer();
      }
    }
  }

  function handleViewportWheel(event) {
    if (event.target.closest('.canvas-topbar, .zoom-dock')) return;
    event.preventDefault();
    var rect = els.viewport.getBoundingClientRect();
    var delta = clamp(event.deltaY * (event.deltaMode === 1 ? 24 : 1), -260, 260);
    zoomAt(Math.exp(-delta * 0.00145), event.clientX - rect.left, event.clientY - rect.top);
  }

  function bindEvents() {
    els.btnSave.addEventListener('click', function () { saveDraft(true); });
    els.btnExport.addEventListener('click', exportStory);
    els.btnImport.addEventListener('click', function () {
      els.importFile.value = '';
      els.importFile.click();
    });
    els.importFile.addEventListener('change', function () {
      var file = els.importFile.files && els.importFile.files[0];
      if (!file) return;
      readFileText(file).then(function (text) {
        importFromText(text);
      }).catch(function () {
        toast('导入失败：无法读取这个文件。', true);
      });
    });
    els.btnPreview.addEventListener('click', function () { openPreview(); });
    els.btnPackage.addEventListener('click', openPackageModal);
    els.btnAssets.addEventListener('click', openQuickAssetPicker);
    els.btnAssetMenu.addEventListener('click', function () { openAssetModal(); });
    els.btnExportZip.addEventListener('click', exportPlayableZip);
    els.quickAssetInput.addEventListener('change', handleQuickAssetInputChange);
    els.assetTabs.addEventListener('click', function (event) {
      var tab = event.target.closest('[data-asset-kind]');
      if (tab) switchAssetKind(tab.getAttribute('data-asset-kind'));
    });
    els.btnChooseAsset.addEventListener('click', function () {
      els.assetFileInput.value = '';
      els.assetFileInput.click();
    });
    els.assetFileInput.addEventListener('change', handleAssetFileChange);
    els.assetFields.addEventListener('input', handleAssetFieldInput);
    els.assetFields.addEventListener('change', handleAssetFieldChange);
    els.btnRegisterAsset.addEventListener('click', function () { registerAsset(); });
    els.assetDropzone.addEventListener('dragenter', onAssetDragEnter);
    els.assetDropzone.addEventListener('dragover', onAssetDragOver);
    els.assetDropzone.addEventListener('dragleave', onAssetDragLeave);
    els.assetDropzone.addEventListener('drop', onAssetDrop);
    Array.prototype.forEach.call(document.querySelectorAll('[data-close-asset]'), function (button) {
      button.addEventListener('click', closeAssetModal);
    });
    els.assetModal.addEventListener('click', function (event) {
      if (event.target === els.assetModal) closeAssetModal();
    });
    window.addEventListener('error', handlePreviewMediaError, true);
    window.addEventListener('error', handlePortraitLivePreviewError, true);

    els.palette.addEventListener('click', function (event) {
      var button = event.target.closest('[data-add-type]');
      if (button) addNode(button.dataset.addType);
    });
    els.addMenu.addEventListener('click', function (event) {
      var button = event.target.closest('[data-add-type]');
      if (button) addNode(button.dataset.addType);
    });
    els.btnAddMenu.addEventListener('click', function (event) {
      event.stopPropagation();
      toggleAddMenu();
    });
    els.btnEmptyAdd.addEventListener('click', function (event) {
      event.stopPropagation();
      openAddMenu();
      var first = els.addMenu.querySelector('.add-menu-item');
      if (first) window.setTimeout(function () { first.focus(); }, 20);
    });
    document.addEventListener('pointerdown', function (event) {
      if (!els.addMenu.hidden && !els.addWrap.contains(event.target)) closeAddMenu();
    });

    els.viewport.addEventListener('pointerdown', onViewportPointerDown);
    els.viewport.addEventListener('wheel', handleViewportWheel, { passive: false });
    els.nodesLayer.addEventListener('pointerdown', onNodesPointerDown);
    els.edgesLayer.addEventListener('click', function (event) {
      var group = event.target.closest('.edge-group');
      if (!group) return;
      deleteEdge(group.getAttribute('data-edge-from'), Number(group.getAttribute('data-edge-option')));
    });
    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerCancel);

    els.btnZoomOut.addEventListener('click', function () {
      zoomAt(0.86, els.viewport.clientWidth / 2, els.viewport.clientHeight / 2);
    });
    els.btnZoomIn.addEventListener('click', function () {
      zoomAt(1.16, els.viewport.clientWidth / 2, els.viewport.clientHeight / 2);
    });
    els.zoomReadout.addEventListener('click', function () {
      var previous = state.zoom;
      zoomAt(1 / previous, els.viewport.clientWidth / 2, els.viewport.clientHeight / 2);
    });
    els.btnFit.addEventListener('click', fitView);
    els.btnFocus.addEventListener('click', function () {
      var node = getSelectedNode();
      if (!node) {
        toast('先在画布上选中一个节点，再使用聚焦。');
        return;
      }
      centerOnNode(node, 0.78);
    });

    els.inspectorBody.addEventListener('input', handleInspectorInput);
    els.inspectorBody.addEventListener('change', handleInspectorChange);
    els.inspectorBody.addEventListener('click', handleInspectorClick);
    els.inspectorScrim.addEventListener('click', closeInspectorDrawer);

    Array.prototype.forEach.call(document.querySelectorAll('[data-close-modal]'), function (button) {
      button.addEventListener('click', closePackageModal);
    });
    els.packageModal.addEventListener('click', function (event) {
      if (event.target === els.packageModal) closePackageModal();
    });

    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('message', handlePreviewMessage);
    window.addEventListener('beforeunload', flushDraftOnExit);
    window.addEventListener('beforeunload', clearAssetObjectUrls);
    window.addEventListener('resize', function () {
      if (!isCompact()) closeInspectorDrawer();
      else if (els.inspector.classList.contains('is-open')) syncInspectorDrawer(true);
    });
  }

  function init() {
    manifest = window.RAINSEED_MANIFEST || {};
    var draft = loadDraft();
    if (draft && draft.manifest) manifest = draft.manifest;
    window.RAINSEED_MANIFEST = manifest;
    var initial;
    var source = 'empty';
    if (draft) {
      initial = draft.story;
      source = 'draft';
    } else {
      try {
        initial = Core.normalizeStory(window.RAINSEED_STORY || emptyStory());
        source = window.RAINSEED_STORY ? 'story' : 'empty';
      } catch (error) {
        initial = emptyStory();
        source = 'empty';
      }
    }
    state.story = initial;
    state.selectedId = null;
    rebuildIndex();
    buildPalette();
    buildEdgeDefs();
    bindEvents();
    refreshDatalists();
    renderAll();
    syncInspectorDrawer(false);
    initAssetCache();

    if (source === 'draft') {
      var savedTime = draft && draft.savedAt ? formatHourMinute(draft.savedAt) : '';
      setSaveState('saved', savedTime ? '已恢复草稿 · ' + savedTime : '已恢复本地草稿');
    } else if (source === 'story') {
      setSaveState('saved', '已载入 story.js');
    } else {
      setSaveState('saved', '空白画布');
    }

    window.requestAnimationFrame(function () {
      fitView();
    });
  }

  init();
})();
