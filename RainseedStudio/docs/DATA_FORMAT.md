# 数据格式 · `story.js` 与 `manifest.js`

Rainseed Studio 是纯静态页面：两个入口都通过普通 `<script>` 读取全局变量，不使用 `fetch`、`type="module"` 或本地服务器。

- `story.js` → `window.RAINSEED_STORY`
- `manifest.js` → `window.RAINSEED_MANIFEST`
- 节点图、舞台表现、选项、结局都来自这两个文件；玩家运行端只读取 `story.js` / `manifest.js`，不会加载任何编辑器文件。

## 1. `story.js`

```js
window.RAINSEED_STORY = {
  format: "rainseed.story",
  version: 1,
  meta: {
    title: "故事标题",
    author: "署名",
    tagline: "标题页的一句话",
    description: "简介",
    startNodeId: "n_open_scene",
    updatedAt: "2026-12-22T03:00:00.000Z"
  },
  nodes: [ /* 节点数组 */ ]
};
```

每个节点都有唯一 `id`、`type`、`label`（仅编辑器与卡片显示）、`x` / `y`（画布坐标）、`next`（下一节点 ID 数组），以及可选的舞台字段 `backgroundId` / `bgmId`。不同类型另有自己的内容字段：

| `type` | 界面名称 | 内容字段 | `next` |
| --- | --- | --- | --- |
| `scene` | 背景 / 音乐 | `backgroundId`, `bgmId` | 转场结束后自动取 `next[0]` |
| `event` | 事件 | `text`（旁白 / 事件文本） | 取 `next[0]` |
| `dialogue` | 对话 | `speakerId`, `text`, `expression`, `voice`, `portrait`, `video`, `portraitTransform` | 取 `next[0]` |
| `direction` | 语音 / 表情备注 | `speakerId`, `text`, `expression`, `voice`, `portrait`, `video`, `portraitTransform` | 取 `next[0]` |
| `choice` | 选项 / 分支 | `prompt`, `options: [{ text, target }]` | 与 `options[].target` 同步，空目标会被滤掉 |
| `ending` | 结局 | `endingTitle`, `text` | 固定为空数组 |

补充规则：

- 所有节点都能填 `backgroundId` / `bgmId`：留空表示沿用上一幕；`bgmId: "__stop__"` 表示淡出停止当前 BGM。
- 选项节点以 `options[].target` 为准；编辑器导出时会把非空目标同步到 `next`，运行端也会在 `target` 缺失时用 `next[i]` 兜底。
- 角色层显示顺序：节点显式填写的 `video` 覆盖（优先播放视频）→ 角色立绘 → 没有立绘时才使用 `character.video` → 文字占位。`portrait` 覆盖留空时按以下顺序找立绘：非 `normal` 的 `manifest.characters[speakerId].portraits[expression]` → `character.portrait` → `character.portraits.normal` → `character.image`。示例角色的 `character.portrait` 指向 `replaceables/portraits/<角色ID>/normal.png`。
- 对话 / 演出备注节点的 `portraitTransform` 保存立绘位置与缩放，默认值：
  ```js
  portraitTransform: { x: 0, xUnit: "px", y: 0, yUnit: "px", scale: 1, scaleX: 1, zIndex: 2 }
  ```
  `xUnit` / `yUnit` 只能是 `px` 或 `%`。`px` 是舞台像素，`%` 在玩家端分别是舞台可视宽度 / 高度的百分比（实现为 `vw` / `vh`）；编辑器的实时预览按预览盒宽 / 高换算成相同视觉比例。`scale` 通常 0.25–4，`scaleX: -1` 表示水平翻转，`zIndex` 取整数 1–12；`Core.normalizePortraitTransform` 负责补默认值与限幅。旧 story 没有该字段时，`Core.normalizeStory` 会为对话 / 演出备注节点自动补默认对象；其它节点不带该字段。
- 运行端内置归一化：缺失字段会被补默认值；重复或缺失的节点 ID 在编辑器导入时会被修复并在提示里说明。节点 ID 全局唯一是导出的保证。
- 示例剧情的流程：`开场场景 → 事件 → 频道里的声音 → 两次对话 → 选择（一次分支）→ 两条路径 → 两个结局`。

## 2. `manifest.js`

```js
window.RAINSEED_MANIFEST = {
  format: "rainseed.manifest",
  version: 1,
  project: {
    kicker: "互动叙事 · 短篇",
    coverBackgroundId: "bg_title",
    footer: "本地运行 · 无需联网"
  },
  ui: {
    narratorName: "旁白",
    directionName: "演出手记",
    unknownSpeakerName: "未知声源",
    defaultChoicePrompt: "你要怎么做？"
  },
  characters: {
    char_a: {
      name: "角色显示名",
      color: "#f2bd72",
      accent: "#e7a24c",
      portrait: "replaceables/portraits/char_a/normal.png",
      portraits: { "表情标识": "replaceables/characters/char_a_soft.png" },
      video: "replaceables/video/char_a.webm",
      voice: ""
    }
  },
  backgrounds: {
    bg_rooftop: { name: "雨夜天台", src: "replaceables/backgrounds/bg_rooftop.svg" }
  },
  bgm: {
    bgm_rain: { name: "雨落之前", src: "replaceables/audio/bgm_rain.wav", volume: 0.7 }
  }
};
```

- 代码只依赖抽象 ID（`char_a`、`char_b`、`bg_rooftop`…）；显示名称、角色配色、媒体文件路径都在映射里。
- `characters[id].portraits` 是可选对象：按节点的 `expression` 找对应立绘路径，找不到就退回 `portrait`，再退回 `portraits.normal`。示例中 `characters.char_a.portrait` 与 `characters.char_b.portrait` 分别指向 `replaceables/portraits/char_a/normal.png` 与 `replaceables/portraits/char_b/normal.png`；它们是与旧立绘字节一致的 RGBA PNG（含透明像素，未压平）。
- 玩家端角色层结构是独立的 `char-transform > char-paper > char-speak > img/video`：外层负责位置 / 缩放 / 翻转，`char-paper` 负责待机呼吸，`char-speak` 在说话节点负责脉冲与高亮。`z-index` 设置在 `.char-layer` 上，仅改变舞台内部层深；对白、选项、HUD 在舞台堆叠上下文之外，始终位于其上。切换角色时旧的 `.char-slot` 失去 `is-active` / `is-speaking`，由 CSS `transition` 完成淡出，新槽淡入。
- `bgm[id].volume` 是 0–1 的单曲增益；玩家在音量面板里调的是再乘在它之上的主音量，静音会同时作用于 BGM 与语音。
- 未知的角色 / 背景 / BGM 不会让玩家端报错：角色变占位、背景变渐变氛围、BGM 变安静。

## 3. 本地素材缓存与草稿映射写入规则

编辑器顶部的「本地素材登记/导入」只新增 / 更新下面这些现有字段，其它条目原样保留。点击「存入 IndexedDB 并登记到草稿」后，资源映射会随故事自动写入 `localStorage` 的编辑器草稿；**不再下载或要求覆盖 `manifest.js`**。

| 素材类型 | 登记到 | 写入字段 | 规范化相对路径 | 说明 |
| --- | --- | --- | --- | --- |
| 背景图 | `backgrounds[id]` | `name`, `src` | `replaceables/backgrounds/<文件名>` | 选择已有 `id` 时更新该条目的 `name` / `src`，其它额外字段保留。当前节点的 `backgroundId` 存在时，选文件会优先建议更新该 ID。 |
| 角色立绘 | `characters[id]` | 更新已有角色：`portrait`；新建角色：`name`, `color`, `accent`, `portrait`, `portraits`, `video`, `voice` | `replaceables/characters/<角色ID>/<文件名>` | 图片文件。新建时 `portraits` 为 `{}`、`video` 为 `""`、`voice` 为 `""`、`accent` 与 `color` 相同。 |
| 角色视频 | `characters[id]` | 更新已有角色：`video`；新建角色字段同上 | `replaceables/characters/<角色ID>/<文件名>` | 视频文件。更新已有角色的其它立绘 / 语音 / 视频映射不受影响。 |
| BGM | `bgm[id]` | `name`, `src`, `volume` | `replaceables/bgm/<文件名>` | 界面里的单曲音量是 0–100，写入草稿时除以 100 变成 0–1；`__stop__` 是保留值，不能作为 ID。 |
| 语音 | `characters[id]` | 更新已有角色：`voice`；新建角色：同上，`video` 为 `""` | `replaceables/voice/<角色ID>/<文件名>` | 写入角色默认语音；节点级 `voice` 仍优先。 |

- ID 规则：字母开头，仅字母、数字、下划线和连字符，最多 48 个字符。选择文件后会自动建议 ID、立绘 / 视频类型与显示名，均可调整；ID 冲突时会在登记前提示 / 阻止。
- 浏览器只使用文件名派生路径（会过滤路径分隔符、冒号、`#` 等不安全字符），**不会**把 `File` 对象的绝对路径写入清单。新路径只允许 `replaceables/backgrounds/<文件名>`、`replaceables/bgm/<文件名>`、`replaceables/characters/<角色ID>/<文件名>`、`replaceables/voice/<角色ID>/<文件名>` 这几种形式，禁止盘符、反斜杠与 `..`。
- 示例项目原有的 `manifest.js` 里仍有 `replaceables/audio/...`、`replaceables/video/...`、`replaceables/characters/char_a.png` 等旧路径；这些条目原样保留，不会自动迁移。重新导入并更新对应字段后，才会写成上面的新规范路径。
- 示例默认的 normal 立绘使用 `replaceables/portraits/<角色ID>/normal.png` 并由 `characters[id].portrait` 指向；编辑器「素材登记」导入的新立绘仍按上表写到 `replaceables/characters/<角色ID>/<文件名>`，并更新同一 `portrait` 字段。玩家端只按 manifest 里的最终路径读取，两种来源都支持，Alpha 由浏览器按原始 PNG / WebP / AVIF / SVG 内容保留。
- 选择文件后，素材面板会立即用 `URL.createObjectURL(file)` 显示图片 / 视频 / 音频预览；这个 `blob:` 地址只用于本次编辑器会话，不写入 `manifest.js` 或 `story.js`。刷新后，编辑器会从 IndexedDB 的 Blob 重新创建对象 URL。
- IndexedDB 数据库 `rainseed.studio.assets.v1`、对象仓库 `assets`（`keyPath: "path"`）保存 `{ path, name, type, size, blob, kind, ownerId, label, updatedAt }`。`path` 就是上表的规范化相对路径，`blob` 是选中文件的 Blob；这才是导出 ZIP 时真正打包的素材来源。
- 如果某条草稿映射在 IndexedDB 中找不到对应记录（例如清过缓存、记录被删除或临时预览失效），当前节点素材面板和素材清单会显示文件名占位，不渲染破损 `<img>` / `<video>`，也不会有未处理错误。
- 草稿仍存在 `localStorage`；`story` 与 `manifest` 快照一起保存。直接打开项目根目录的 `index.html` 仍读取磁盘上的旧 `story.js` / `manifest.js`；要立即看到新映射，用编辑器的「从当前节点预览/试玩」或导出可玩包。

## 4. 本地存储键

| 键 | 写入方 | 说明 |
| --- | --- | --- |
| `rainseed.studio.draft.v1` | 编辑器 | 最近一次自动 / 手动保存的草稿（`story`、`manifest` 快照、`savedAt`），只留在编辑器所在浏览器。 |
| IndexedDB `rainseed.studio.assets.v1` → `assets` | 编辑器 | 已确认导入的本地素材 Blob 与元数据，按规范化相对路径为主键。刷新后用它恢复预览与打包。清站点数据会同时清除缓存。 |
| `rainseed.player.settings.v1` | 玩家端 | 主音量与静音状态。 |
| `rainseed.player.read.v1.<storyKey>` | 玩家端 | 「跳过已读」使用的已读节点 ID；试玩模式不写入。 |
| `rainseed.player.endings.v1.<storyKey>` | 玩家端 | 已收录结局 ID；试玩模式不写入。 |

`storyKey` 由标题和节点 ID 列表哈希得到，同一浏览器里的不同剧情不会混用进度；清空浏览器站点数据可以重置草稿或已读记录。

## 5. 从当前节点试玩

编辑器不会把草稿写到磁盘上再让运行端读取，而是：

1. `window.open('index.html?preview=1', 'rainseed-preview')` 打开试玩窗口；
2. 试玩窗口回复 `rainseed:preview-ready`；
3. 编辑器通过 `postMessage` 发送当前内存中的故事（把 `meta.startNodeId` 设为来试玩的节点 ID）、当前草稿的 `manifest` 快照，以及 `assetBlobs`（IndexedDB 中规范路径 → Blob 的映射）；试玩窗口不会读取磁盘上的旧清单；
4. 玩家端在**试玩窗口自己**用收到的 Blob 创建对象 URL，把预览副本中的 `backgrounds[].src`、`bgm[].src`、角色立绘 / 视频 / 语音与节点级路径替换成这些临时 URL，再从该节点开始；原草稿与导出数据里的路径保持相对路径不变。没缓存的路径维持原样，可能按磁盘相对文件加载，加载失败时使用现有占位 / 回退；
5. 若当前节点依赖前面的舞台 / BGM / 角色，试玩端会沿着入边寻找最近一次设置并继承。

因此试玩的是最新草稿与缓存素材，不需要先覆盖 `story.js` / `manifest.js`；如果浏览器拦截弹窗，请允许此页面打开弹窗，或先导出可玩包再打开包内的 `index.html`。

## 6. 浏览器内导出可玩包

编辑器顶部的「导出可玩包.zip」完全在浏览器里完成打包，不调用服务器：

- 自动生成 `story.js`（当前草稿）与 `manifest.js`（当前草稿映射），并使用玩家端快照生成 `index.html`；同时写入 `css/player.css`、`js/core.js`、`js/player.js`。
- `IndexedDB` 里缓存的每条素材都按它的 `path`（规范化 `replaceables/...` 相对路径）写入 ZIP。不会读取磁盘上的 `replaceables/`，也不会打包 `editor.html`、编辑器 CSS/JS、草稿、节点图、`tools/` 或已读进度。
- 收集当前故事与 manifest 引用的 `replaceables/...` 路径；不在 IndexedDB 缓存中的路径写入根目录 `打包清单.txt`（逐条列出目标相对路径和用途）。如果全部已缓存，则不会生成该清单。
- ZIP 由 `js/zip-lite.js` 以 STORE（不压缩）方式写入：支持 UTF-8 文件名与 CRC32，输出标准 ZIP，可被系统解压工具与 Python `zipfile` 校验。玩家端快照在 `js/player-bundle.js`，由 `tools/sync-player-bundle.mjs` 从四个运行文件刷新；ZIP 本身不包含这两个编辑器辅助脚本。
- 分享包解压后，保持目录结构，直接双击根目录 `index.html` 即可游玩。
