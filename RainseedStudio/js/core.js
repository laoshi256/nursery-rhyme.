/* Rainseed Studio · shared story helpers (classic script, works from file://) */
(function (global) {
  'use strict';

  var FORMAT = 'rainseed.story';
  var VERSION = 1;
  var STORAGE_PREFIX = 'rainseed.';

  var TYPE_LIST = [
    {
      type: 'scene',
      label: '背景 / 音乐',
      short: 'BG/M',
      desc: '切换背景与 BGM，随后自动进入下一幕',
      defaultLabel: '新舞台',
      color: '#5ca8a0'
    },
    {
      type: 'event',
      label: '事件',
      short: 'EVENT',
      desc: '用一段旁白或事件推进故事',
      defaultLabel: '新事件',
      color: '#b39ad7'
    },
    {
      type: 'dialogue',
      label: '对话',
      short: 'TALK',
      desc: '角色台词、立绘 / 视频与语音',
      defaultLabel: '新对话',
      color: '#e2aa61'
    },
    {
      type: 'choice',
      label: '选项 / 分支',
      short: 'CHOICE',
      desc: '把故事的走向交给玩家选择',
      defaultLabel: '新分支',
      color: '#dc806c'
    },
    {
      type: 'ending',
      label: '结局',
      short: 'END',
      desc: '为一条故事线收束落幕',
      defaultLabel: '新结局',
      color: '#d5b85d'
    },
    {
      type: 'direction',
      label: '语音 / 表情备注',
      short: 'CUE',
      desc: '记录表演提示、画外音与语音',
      defaultLabel: '新备注',
      color: '#77a6d6'
    }
  ];

  var TYPE_MAP = {};
  TYPE_LIST.forEach(function (item) {
    TYPE_MAP[item.type] = item;
  });

  function text(value, fallback) {
    if (typeof value === 'string') return value;
    if (value === null || value === undefined) return fallback === undefined ? '' : fallback;
    return String(value);
  }

  function clone(value) {
    return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  }

  function stringArray(value) {
    if (!Array.isArray(value)) return [];
    return value.map(function (item) {
      return typeof item === 'string' ? item.trim() : '';
    });
  }

  function makeId(existing) {
    var taken = existing || {};
    var id = '';
    do {
      id = 'n_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    } while (taken[id]);
    return id;
  }

  function normalizePortraitTransform(raw) {
    raw = raw && typeof raw === 'object' ? raw : {};
    var xUnit = raw.xUnit === '%' ? '%' : 'px';
    var yUnit = raw.yUnit === '%' ? '%' : 'px';
    var x = Number(raw.x);
    var y = Number(raw.y);
    var scale = Number(raw.scale);
    var scaleX = Number(raw.scaleX);
    var zIndex = Number(raw.zIndex);
    if (!Number.isFinite(x)) x = 0;
    if (!Number.isFinite(y)) y = 0;
    if (!Number.isFinite(scale)) scale = 1;
    if (!Number.isFinite(zIndex)) zIndex = 2;
    x = Math.round(Math.max(-2000, Math.min(2000, x)) * 100) / 100;
    y = Math.round(Math.max(-2000, Math.min(2000, y)) * 100) / 100;
    scale = Math.round(Math.max(0.25, Math.min(4, scale)) * 100) / 100;
    zIndex = Math.max(1, Math.min(12, Math.round(zIndex)));
    if (raw.scaleX === undefined && raw.flipX === true) scaleX = -1;
    scaleX = scaleX === -1 ? -1 : 1;
    return { x: x, xUnit: xUnit, y: y, yUnit: yUnit, scale: scale, scaleX: scaleX, zIndex: zIndex };
  }

  function createNode(type, id, x, y) {
    var def = TYPE_MAP[type] || TYPE_MAP.event;
    var node = {
      id: text(id) || 'n_new',
      type: def.type,
      label: def.defaultLabel,
      x: Number.isFinite(Number(x)) ? Math.round(Number(x)) : 80,
      y: Number.isFinite(Number(y)) ? Math.round(Number(y)) : 80,
      backgroundId: '',
      bgmId: '',
      next: []
    };

    if (def.type === 'event') {
      node.text = '';
    } else if (def.type === 'dialogue' || def.type === 'direction') {
      node.speakerId = '';
      node.text = '';
      node.expression = '';
      node.voice = '';
      node.portrait = '';
      node.video = '';
      node.portraitTransform = normalizePortraitTransform(null);
    } else if (def.type === 'choice') {
      node.prompt = '';
      node.options = [
        { text: '', target: '' },
        { text: '', target: '' }
      ];
      node.next = ['', ''];
    } else if (def.type === 'ending') {
      node.endingTitle = '';
      node.text = '';
    }
    return node;
  }

  function syncChoiceNext(node) {
    if (!node || node.type !== 'choice') return;
    if (!Array.isArray(node.options)) node.options = [];
    node.next = node.options
      .map(function (option) {
        return text(option && option.target).trim();
      })
      .filter(Boolean);
  }

  function normalizeNode(raw, index, id, type) {
    var def = TYPE_MAP[type] || TYPE_MAP.event;
    var node = createNode(def.type, id, 0, 0);
    var rawNext = stringArray(raw.next);
    var x = Number(raw.x);
    var y = Number(raw.y);

    node.label = raw.label === undefined ? def.defaultLabel : text(raw.label);
    node.x = Number.isFinite(x) ? Math.round(x) : 60 + (index % 5) * 264;
    node.y = Number.isFinite(y) ? Math.round(y) : 70 + Math.floor(index / 5) * 220;
    node.backgroundId = text(raw.backgroundId).trim();
    node.bgmId = text(raw.bgmId).trim();
    node.next = rawNext.filter(Boolean);

    if (def.type === 'event') {
      node.text = text(raw.text);
    } else if (def.type === 'dialogue' || def.type === 'direction') {
      node.speakerId = text(raw.speakerId).trim();
      node.text = text(raw.text);
      node.expression = text(raw.expression).trim();
      node.voice = text(raw.voice).trim();
      node.portrait = text(raw.portrait).trim();
      node.video = text(raw.video).trim();
      node.portraitTransform = normalizePortraitTransform(raw.portraitTransform);
    } else if (def.type === 'choice') {
      node.prompt = text(raw.prompt);
      var options = [];
      if (Array.isArray(raw.options)) {
        options = raw.options.map(function (option, optionIndex) {
          option = option && typeof option === 'object' ? option : {};
          var target = text(option.target).trim() || rawNext[optionIndex] || '';
          return { text: text(option.text), target: target };
        });
      } else if (rawNext.length) {
        options = rawNext.map(function (target) {
          return { text: '', target: target };
        });
      }
      if (!options.length) {
        options = [
          { text: '', target: '' },
          { text: '', target: '' }
        ];
      }
      node.options = options;
      syncChoiceNext(node);
    } else if (def.type === 'ending') {
      node.endingTitle = text(raw.endingTitle);
      node.text = text(raw.text);
      node.next = [];
    }
    return node;
  }

  /**
   * Normalize an untrusted/imported story into the canonical Rainseed schema.
   * Missing fields are repaired; duplicate or empty IDs are made unique in order.
   */
  function normalizeStory(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.nodes)) {
      throw new Error('剧情数据格式不正确：找不到 nodes 数组');
    }

    var rawMeta = raw.meta && typeof raw.meta === 'object' ? raw.meta : {};
    var nodes = [];
    var used = {};

    raw.nodes.forEach(function (rawNode, index) {
      if (!rawNode || typeof rawNode !== 'object') return;
      var requestedId = text(rawNode.id).trim();
      var id = requestedId;
      if (!id || used[id]) {
        var suffix = 2;
        id = requestedId || 'n_' + String(index + 1).padStart(3, '0');
        while (used[id]) {
          id = (requestedId || 'n_' + String(index + 1).padStart(3, '0')) + '_' + suffix;
          suffix += 1;
        }
      }
      used[id] = true;
      var type = TYPE_MAP[rawNode.type] ? rawNode.type : 'event';
      nodes.push(normalizeNode(rawNode, index, id, type));
    });

    var ids = {};
    nodes.forEach(function (node) {
      ids[node.id] = true;
    });

    var startNodeId = text(rawMeta.startNodeId).trim();
    if (!ids[startNodeId]) startNodeId = nodes.length ? nodes[0].id : '';

    return {
      format: FORMAT,
      version: VERSION,
      meta: {
        title: text(rawMeta.title, '未命名故事') || '未命名故事',
        author: text(rawMeta.author),
        tagline: text(rawMeta.tagline),
        description: text(rawMeta.description),
        startNodeId: startNodeId,
        updatedAt: text(rawMeta.updatedAt)
      },
      nodes: nodes
    };
  }

  function cleanStory(story) {
    return normalizeStory(clone(story));
  }

  function validateStory(story) {
    var issues = [];
    if (!story || !Array.isArray(story.nodes)) {
      return [{ level: 'error', message: '剧情数据缺失或格式不正确', nodeId: '' }];
    }

    var nodes = story.nodes;
    var ids = {};
    var duplicateIds = {};
    nodes.forEach(function (node) {
      if (!node.id) {
        issues.push({ level: 'error', message: '有节点缺少 ID', nodeId: '' });
      } else if (ids[node.id]) {
        duplicateIds[node.id] = true;
      } else {
        ids[node.id] = true;
      }
    });
    Object.keys(duplicateIds).forEach(function (id) {
      issues.push({ level: 'error', message: '节点 ID 重复：' + id, nodeId: id });
    });

    if (!nodes.length) {
      issues.push({ level: 'error', message: '还没有节点，先从左侧添加一个吧', nodeId: '' });
      return issues;
    }

    var start = story.meta && story.meta.startNodeId;
    if (!start || !ids[start]) {
      issues.push({ level: 'error', message: '开场节点不存在', nodeId: '' });
    }

    nodes.forEach(function (node) {
      var def = TYPE_MAP[node.type];
      if (!def) {
        issues.push({ level: 'error', message: '未知节点类型：' + node.type, nodeId: node.id });
        return;
      }

      if (node.type === 'choice') {
        var options = Array.isArray(node.options) ? node.options : [];
        if (options.length < 2) {
          issues.push({ level: 'warn', message: '选项节点至少需要两个选项', nodeId: node.id });
        }
        options.forEach(function (option, index) {
          var number = index + 1;
          if (!text(option.text).trim()) {
            issues.push({ level: 'warn', message: '选项 ' + number + ' 还没有填写文字', nodeId: node.id });
          }
          var target = text(option.target).trim();
          if (!target) {
            issues.push({ level: 'error', message: '选项 ' + number + ' 还没有连接目标节点', nodeId: node.id });
          } else if (!ids[target]) {
            issues.push({ level: 'error', message: '选项 ' + number + ' 指向不存在的节点：' + target, nodeId: node.id });
          }
        });
      } else if (node.type !== 'ending') {
        var target = node.next && node.next[0];
        if (!target) {
          issues.push({
            level: node.type === 'scene' ? 'error' : 'warn',
            message: '还没有连接下一节点',
            nodeId: node.id
          });
        } else if (!ids[target]) {
          issues.push({ level: 'error', message: '下一节点不存在：' + target, nodeId: node.id });
        }
      }

      if (node.type === 'dialogue' && !text(node.text).trim()) {
        issues.push({ level: 'warn', message: '对话台词为空', nodeId: node.id });
      }
      if (node.type === 'event' && !text(node.text).trim()) {
        issues.push({ level: 'warn', message: '事件文字为空', nodeId: node.id });
      }
      if (node.type === 'ending' && !text(node.text).trim()) {
        issues.push({ level: 'warn', message: '结局文字为空', nodeId: node.id });
      }
      if ((node.type === 'dialogue' || node.type === 'direction') && !text(node.speakerId).trim()) {
        issues.push({ level: 'warn', message: '未填写说话角色 ID', nodeId: node.id });
      }
    });

    var endings = nodes.filter(function (node) {
      return node.type === 'ending';
    });
    if (!endings.length) {
      issues.push({ level: 'warn', message: '还没有结局节点', nodeId: '' });
    }

    var reachable = {};
    if (start && ids[start]) {
      var queue = [start];
      reachable[start] = true;
      while (queue.length) {
        var currentId = queue.shift();
        var current = null;
        for (var i = 0; i < nodes.length; i += 1) {
          if (nodes[i].id === currentId) {
            current = nodes[i];
            break;
          }
        }
        if (!current) continue;
        var targets = [];
        if (current.type === 'choice') {
          (current.options || []).forEach(function (option) {
            targets.push(text(option.target).trim());
          });
        } else if (current.type !== 'ending') {
          targets = stringArray(current.next);
        }
        targets.forEach(function (target) {
          if (target && ids[target] && !reachable[target]) {
            reachable[target] = true;
            queue.push(target);
          }
        });
      }
      var unreachable = nodes.filter(function (node) {
        return node.id && !reachable[node.id];
      });
      if (unreachable.length) {
        issues.push({
          level: 'warn',
          message: '有 ' + unreachable.length + ' 个节点没有从开场连接进来',
          nodeId: unreachable[0].id
        });
      }
    }

    return issues;
  }

  function storyStats(story) {
    var stats = { nodes: 0, dialog: 0, choices: 0, endings: 0, chars: 0, minutes: 1 };
    if (!story || !Array.isArray(story.nodes)) return stats;
    stats.nodes = story.nodes.length;
    story.nodes.forEach(function (node) {
      if (node.type === 'ending') stats.endings += 1;
      if (node.type === 'choice') stats.choices += 1;
      if (node.type === 'dialogue' || node.type === 'event' || node.type === 'direction' || node.type === 'ending') {
        stats.chars += text(node.text).length + text(node.prompt).length;
      }
    });
    stats.dialog = story.nodes.filter(function (node) {
      return node.type === 'dialogue' || node.type === 'direction';
    }).length;
    stats.minutes = Math.max(1, Math.ceil(stats.chars / 260 + stats.choices * 0.25));
    return stats;
  }

  function resolveChar(manifest, id) {
    if (!manifest || !manifest.characters || !id) return null;
    return manifest.characters[id] || null;
  }

  function resolvePortrait(character, expression) {
    if (!character || typeof character !== 'object') return '';
    var portraits = character.portraits && typeof character.portraits === 'object' ? character.portraits : {};
    var key = text(expression).trim();
    if (key && key !== 'normal' && text(portraits[key]).trim()) return text(portraits[key]).trim();
    var portrait = text(character.portrait).trim();
    if (portrait) return portrait;
    if (text(portraits.normal).trim()) return text(portraits.normal).trim();
    return text(character.image).trim();
  }

  function resolveBackground(manifest, id) {
    if (!manifest || !manifest.backgrounds || !id) return null;
    return manifest.backgrounds[id] || null;
  }

  function resolveBgm(manifest, id) {
    if (!manifest || !manifest.bgm || !id) return null;
    return manifest.bgm[id] || null;
  }

  function assetSource(entry) {
    if (!entry) return '';
    if (typeof entry === 'string') return entry;
    return text(entry.src || entry.image || entry.file || entry.url);
  }

  function hashString(value) {
    var hash = 2166136261;
    value = text(value);
    for (var i = 0; i < value.length; i += 1) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }

  function readStorage(key, fallback) {
    try {
      var value = global.localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      global.localStorage.setItem(key, value);
      return true;
    } catch (error) {
      return false;
    }
  }

  function formatTime(date) {
    date = date instanceof Date ? date : new Date(date);
    return String(date.getHours()).padStart(2, '0') + ':' +
      String(date.getMinutes()).padStart(2, '0') + ':' +
      String(date.getSeconds()).padStart(2, '0');
  }

  global.RainseedCore = {
    FORMAT: FORMAT,
    VERSION: VERSION,
    STORAGE_PREFIX: STORAGE_PREFIX,
    TYPE_LIST: TYPE_LIST,
    TYPE_MAP: TYPE_MAP,
    text: text,
    clone: clone,
    stringArray: stringArray,
    makeId: makeId,
    createNode: createNode,
    syncChoiceNext: syncChoiceNext,
    normalizeStory: normalizeStory,
    cleanStory: cleanStory,
    validateStory: validateStory,
    storyStats: storyStats,
    resolveChar: resolveChar,
    resolvePortrait: resolvePortrait,
    normalizePortraitTransform: normalizePortraitTransform,
    resolveBackground: resolveBackground,
    resolveBgm: resolveBgm,
    assetSource: assetSource,
    hashString: hashString,
    readStorage: readStorage,
    writeStorage: writeStorage,
    formatTime: formatTime
  };
})(window);
