# 本地检查记录

日期：2026-12-22  
环境：Windows · Microsoft Edge 159（Chromium，headless）· 以 `file://` 直接打开，无本地服务器  
检查方式：Node/CDP 驱动真实浏览器操作 + 截图目视检查 + 打包后解压冒烟

## 最新结果总览

- **最新增量「角色立绘层 / 立绘变换 / 纸片人微动 / 导出持久化」浏览器端到端检查：30 项全部通过**
- **最新导出 ZIP 的独立玩家端冒烟：6 项全部通过**（Edge `file://` 打开解压包，读 normal.png 并应用变换）
- **立绘 Alpha / manifest / ZIP 静态检查：19 项全部通过**（RGBA 0–255 Alpha、字节一致、CRC、story.js 变换字段、运行文件）
- **最新检查的未捕获运行时异常：0；有效流程的 `console.error`：0**
- **JavaScript 语法检查：通过**（`core.js`、`editor.js`、`player.js`、`zip-lite.js`、`player-bundle.js`、`story.js`、`manifest.js`）
- **原有画布与示例结构未被重写**：15 张节点卡片、14 条连线、1 个选择节点（2 个选项）、2 个结局；仍通过原有结构检查
- **最新测试 ZIP**：8 个条目、428,538 字节 — 6 个玩家运行文件、`replaceables/portraits/char_a/normal.png`（测试中存入 IndexedDB 的缓存）与 `打包清单.txt`；`story.js` 中 8 个对话 / 演出备注节点带 `portraitTransform`，`n_a_line_1` 为 `{x:48,xUnit:"px",y:-3,yUnit:"%",scale:1.25,scaleX:-1,zIndex:5}`
- **上一轮增量**（IndexedDB 素材缓存 / 对象 URL 预览 / 浏览器内 ZIP）：端到端 41 项、ZIP 结构 20 项、解压玩家端冒烟 8 项，记录保留在下方
- 历史记录：基础版端到端 88 项、旧版素材登记 / 下载 `manifest.js` 流程 48 项；后者已被新版 IndexedDB + 草稿 + 浏览器内 ZIP 取代

## 最新增量检查 · 角色立绘层 / 立绘变换 / 纸片人微动

检查使用 Windows Edge 159（Chromium，headless）以 `file://` 直接打开，全新浏览器配置；通过真实鼠标点击、输入事件、`Page.captureScreenshot`、`postMessage` 并在独立 target 打开玩家预览窗口完成。测试用的非默认变换值只存在于测试浏览器 profile 与 `.build/downloads` 的测试 ZIP 中，没有写入项目根目录的 `story.js`。

- **normal.png 加载与映射**：新增 `replaceables/portraits/char_a/normal.png` 与 `char_b/normal.png`（与原有立绘字节一致），`manifest.js` 中 `characters.char_a.portrait` / `char_b.portrait` 分别指向它们。Pillow 检查两张实为 720×1080 RGBA，Alpha 范围 0–255，同时存在全透明与不透明像素，未被压平；玩家端 `<img>` 使用原路径加载，`naturalWidth > 0`。
- **角色层结构**：玩家预览的活动角色槽在对话节点为 `char-slot is-portrait is-active is-speaking`，嵌套 `char-transform › char-paper › char-speak › char-portrait`；立绘层优先于角色视频，显式节点 `video` 仍优先播放视频，没有立绘时才用 `character.video` 兜底。原有背景层、舞台遮罩、对白层均保留。
- **「立绘变换」面板**：选中对话节点 `n_a_line_1` 后右侧属性栏出现 `#portraitTransformPanel`，标题「立绘变换 / 独立角色层 · 实时写入」，包含 X/Y 数字输入框与 px/% 单位下拉、`scale` 滑块（0.25–4）、`flip` 复选框（`scaleX: -1`）和 `z-index` 滑块（1–12）。上方小舞台加载上游继承的 `bg_rooftop.svg` 与 `normal.png`，并带对白区域示意。
- **实时预览**：输入 `{x:24, y:-12}`、`scale:1.25`、勾选翻转、`zIndex:5` 后，小舞台的 `transform` 立即变为 `translate3d(24px, -12px, 0px) scale(1.25) scaleX(-1)`、`z-index:5`，读数为 1.25 / 5；切到 `xUnit:'%'` 并输入 5 后，小舞台按自身宽 295px 换算为 `translate3d(14.75px, 0, 0)`。点「恢复默认」后节点回到 `{x:0,xUnit:'px',y:0,yUnit:'px',scale:1,scaleX:1,zIndex:2}`。
- **写入草稿**：`Core.normalizePortraitTransform` 的默认对象 / 限幅通过；新 `Core.normalizeStory` 自动只为 8 个对话 / 演出备注节点补 `portraitTransform`，其它节点不带。控件改动后约 0.6 秒读取 `localStorage` 的 `rainseed.studio.draft.v1`，`n_a_line_1.portraitTransform` 为混合单位测试值 `{x:32,xUnit:"px",y:-3,yUnit:"%",scale:1.25,scaleX:-1,zIndex:5}`；重置也正确写入。
- **玩家预览即时反映变换**：真实点击「从当前节点预览/试玩」打开 `index.html?preview=1`，窗口从 `n_a_line_1` 开始；活动 `#charLayer` 的样式变量为 `--char-x:32px`、`--char-y:-3vh`、`--char-scale:1.25`、`--char-scale-x:-1`、`z-index:5`。立绘元素 src 为 `replaceables/portraits/char_a/normal.png`、已解码，无视频元素。`dialogueWrap` 的计算 z-index 20 大于角色层 5，角色没有被放到对白之上。
- **微动与过渡**：活动槽的 `.char-paper` 计算 animation-name 为 `char-idle-breathe`、`.char-speak` 为 `char-speaking-pulse`，时长非 0；`.char-slot` 的 transition-property 同时含 `opacity` 与 `transform`，保留入场 / 退场淡入淡出。说话节点带 `is-speaking`，进入选项时移除；`prefers-reduced-motion` 规则会关闭动画。CSS 中透明 PNG 不添加不透明底色，使用 `object-fit: contain` 与 `drop-shadow`。
- **实时补丁**：在编辑器里把 X 从 32 改到 48，无需重开窗口，已打开的预览 target 中 `#charLayer.style['--char-x']` 在数百 ms 内变为 `48px`；草稿随后保存 x=48，其它参数保持。
- **刷新持久化与对象 URL**：测试向 IndexedDB 的 `assets` 仓库放入路径为 `replaceables/portraits/char_a/normal.png` 的 PNG（模拟已缓存素材；不修改项目源文件），刷新编辑器后重新选择 `n_a_line_1`：控件恢复 x=48、y=-3、yUnit=%、scale=1.25、flip 勾选、z-index=5；小舞台使用 `blob:` 对象 URL 加载，位移显示 `translate3d(48px, -4.95px, 0) scale(1.25) scaleX(-1)`。草稿的 story 节点同样保留变换。
- **导出 ZIP 与解压游玩**：在编辑器点「导出可玩包.zip」，下载得到 428,538 字节 ZIP；Python `zipfile.testzip()` 无损坏。解压后的 `story.js` 中 8 个对话 / 演出备注节点带变换，其中 `n_a_line_1` 为最终测试值；`manifest.js`、`js/player.js`、`css/player.css`、`js/core.js` 都带新逻辑。解压到独立目录，Edge `file://` 打开标题页并开始，推进到对话后 `<img src="replaceables/portraits/char_a/normal.png">` 成功解码，`#charLayer` 读到 48px / -3vh / 1.25 / -1 / 5，动画与对白层级保持，0 未捕获异常。
- **加载失败占位**：在独立的玩家页面里只在内存中把 `characters.char_a.portrait` 改成不存在的 `replaceables/portraits/char_a/__missing__/normal.png`，开始并推进到该对话节点；活动槽变为 `is-placeholder`，出现包含「立绘未能载入 · 占位文本」的 `.char-placeholder`，无残留破损 `<img>`，页面不抛异常 / 不 `console.error`。编辑器小舞台也有捕获错误的占位替换路径（正常路径已通过；错误替换测试为代码路径检查）。
- **结果**：`portrait-transform-test.mjs` 30 项全过，0 未捕获异常、0 console.error；`portrait-zip-smoke.mjs` 6 项全过，0 异常；`check-portrait-static.py` 19 项全过（含 PNG Alpha、字节一致、ZIP CRC、story 变换字段、运行文件助手、未缓存清单不重复列 normal.png）。

## 上一轮增量检查 · IndexedDB 素材缓存与浏览器内 ZIP 可玩包

检查使用全新的 Edge 配置目录、`file://` 直接打开 `editor.html`；测试期间通过 `DOM.setFileInputFiles` 选中本地真实图片 / 视频 / 音频、调度拖拽事件、真实鼠标点击按钮、刷新页面、删除 IndexedDB 记录并下载 ZIP。测试数据使用 `.build/uploads` 的副本，没有改动项目 `story.js`、`manifest.js`、示例素材或用户放入的两张图片。

- **顶部入口与工具栏**：新增「导出可玩包.zip」按钮；素材按钮变为主按钮 + 右侧清单小按钮，桌面 1410px 宽度下 7 个操作按钮没有挤出工具栏。原有 15 个节点 / 14 条连线和结构检查保持不变。旧的「保存 manifest.js」下载按钮已移除。
- **点击导入直接弹系统文件框**：在页内替换 `HTMLInputElement.prototype.click` 记录调用，真实点击「本地素材登记/导入」只触发隐藏的 `#quickAssetInput`（`type=file`, accept 图片 / 视频 / 音频），此时素材弹窗仍关闭，下载目录为空。
- **四类素材与角色立绘 / 视频**：对背景、角色立绘、角色视频、BGM、语音逐项导入。选中当前对话节点时，图片自动识别为角色立绘、视频自动识别为角色视频、带说话角色的音频自动识别为语音；其余图片 / 音频识别为背景 / BGM；都可在弹窗里手动切换页签和立绘 / 视频类型。
- **对象 URL 立即预览**：背景 / 立绘 `<img src="blob:...">` 的 `naturalWidth > 0`；视频 `<video src="blob:...">` 的 `readyState >= 1`；语音 / BGM 生成带播放控件的 `<audio>`。选择文件期间下载目录始终为空；旧下载清单入口与未保存圆点已不存在。
- **规范化路径与草稿映射**：背景 `bg1.jpg` → `replaceables/backgrounds/bg1.jpg` 并更新当前场景的 `bg_rooftop.src`（原显示名保留）；视频 `talk.webm` → `replaceables/characters/char_a/talk.webm`；立绘 `face.png` → `replaceables/characters/char_a/face.png`；语音 `line_001.wav` → `replaceables/voice/char_a/line_001.wav`；BGM `bgm1.wav` → `replaceables/bgm/bgm1.wav`（新 ID 的 `volume` 为 0.7）。逐项确认后内存 `window.RAINSEED_MANIFEST` 与 `localStorage` 草稿的 `manifest` 快照同步更新，冲突 / 错误 ID 有内联提示。
- **IndexedDB 记住素材**：确认 5 条记录都按规范化 `path` 为主键存入 `rainseed.studio.assets.v1` 的 `assets` 仓库，带原始文件名、类型、大小与 Blob；界面状态显示 `IndexedDB 已缓存 5 个 · 未缓存 9 个`（其余为示例里尚未导入的旧映射）。
- **当前节点面板预览**：选中背景节点时看到背景与 BGM 的缓存 / 未缓存瓦片；选中对话节点时同时看到已缓存的立绘、视频与语音播放器，路径为 `blob:`；未缓存的旧映射先显示带文件名的占位块。节点字段、连线和既有属性面板没有被替换。
- **拖拽导入**：在素材弹窗中对 `#assetDropzone` 调度真实 `DataTransfer` 的 `dragenter / dragover / drop`，图片被自动识别并以对象 URL 显示，自动规范化到 `replaceables/backgrounds/drop_bg.png`，拖拽高亮随即清除；未登记的这个草稿文件不写入草稿或 ZIP。
- **刷新恢复**：刷新后故事草稿与 manifest 快照从 `localStorage` 恢复；重新选中节点，背景 / 立绘 / 视频 / 语音从 IndexedDB 重新创建对象 URL 并成功解码（视频 `readyState >= 1`）。素材清单在刷新后仍列出已缓存 5 / 未缓存 9 的状态，标题为「资源映射已自动保存到草稿」。
- **失效占位**：删除 IndexedDB 的 `replaceables/backgrounds/bg1.jpg` 记录并再次刷新后，该节点的背景瓦片显示 `bg1.jpg` 文件名与「尚未缓存 · 导出时写入打包清单」占位，不创建 `<img>`；没有未捕获异常或 `console.error`。在正常预览里给媒体挂载的捕获监听遇到错误也会换成占位块。
- **弹出式玩家预览**：仍从 `#btnPreview` 打开 `index.html?preview=1`，试玩徽标显示从当前对话节点「04 · 多出的名字」开始，显示该节点台词；编辑器发送草稿 manifest 和缓存 Blob 后，试玩窗口自己创建对象 URL，角色视频以 `blob:` 加载且 `readyState >= 1`，没有损坏的 blob 媒体。此路径仍不写已读 / 结局进度，试玩起点重开行为沿用原有逻辑。
- **浏览器内 ZIP**：先将测试中导入的 `bg1.jpg` 从 IndexedDB 删除，点击「导出可玩包.zip」后下载到 `RainseedStudio-playable.zip`；按钮在打包时禁用并在结束后恢复，提示为「已导出…内置 4 个 IndexedDB 缓存素材；10 个未缓存素材已列在 打包清单.txt」。下载前没有其他下载。
- **ZIP 结构（Python 检查）**：`testzip()` CRC 无损坏；6 个运行文件全部存在；4 个缓存的素材按 `replaceables/...` 相对路径进入 ZIP；被删除缓存的背景不在 ZIP 中；不含 `editor.html`、`js/editor.js`、`css/editor.css`、`js/player-bundle.js`、`js/zip-lite.js`、草稿或节点图。`story.js` 与 `manifest.js` 带自动生成注释，manifest 实际加载出新的立绘 / 视频 / 语音 / BGM 路径与保留的缺失背景映射。
- **打包清单兜底**：`打包清单.txt` 统计 10 个未缓存文件，逐条列出相对路径和用途，包括被删除缓存的 `replaceables/backgrounds/bg1.jpg` 以及示例里的 BGM / 背景 / 角色素材；不含盘符或反斜杠素材路径。全部素材都缓存时不会附带这份清单（代码分支；本次端到端故意保留缺失以便验证清单）。
- **解压后可玩包冒烟**：用 Python `zipfile.extractall` 解到独立目录，Edge `file://` 打开 `index.html`：标题「雨停以前」正常、分享包无编辑器入口、点击「开始演出」进入舞台并显示开场旁白、推进到对话后实际使用并成功解码 ZIP 中的新 `face.png` 立绘与 `talk.webm` 视频，语音路径与文件可读，无未捕获异常。
- **辅助检查**：`zip-lite.js`、`editor.js`、`player.js`、`player-bundle.js` 通过 `node --check`；`tools/sync-player-bundle.mjs` 已按更新后的四个运行文件重新生成快照（测试用的 ZIP 中 `js/player.js` 已包含试玩消息接收逻辑）。

## 基础版检查覆盖（历史）

### 编辑器

- 首次打开载入示例：15 张节点卡片、14 条连线、6 类节点入口、故事总览与「结构完整」提示。
- 滚轮缩放、拖拽空白平移、适应画布；节点点击选中、选项节点属性面板显示两条选项、题目与目标 ID。
- 从选中的选项节点打开试玩窗口：直达该选项节点，显示试玩徽标；继承上游的背景与角色视频；首次操作前显示开启声音提示。
- 新增事件节点、属性面板输入即时更新卡片、自动保存到 `localStorage`；手动「保存草稿」。
- 真实鼠标拖拽移动节点；从节点右侧圆点拖到目标卡片建立连线，并同步到 `next` 与草稿。
- 复制节点生成新 ID、删除节点刷新画布 / 属性面板 / 统计。
- 「导出 story.js」下载成功（全局 `window.RAINSEED_STORY`、15 个节点、选项的 `next` 与目标同步）；通过文件选择器重新导入并恢复为 15 个节点。

### 玩家端

- 标题页：标题、宣传语、动态统计（约 2 分钟 / 1 次抉择 / 2 个结局）、封面背景、无任何编辑器 DOM。
- 空格开始：场景自动推进到旁白事件，BGM 音频元素被创建、设置循环、尝试播放；对话框高度实测 ≤ 屏幕 30%。
- 自动播放（A）：推进到下一节点，再按 A 暂停；文字逐字结束后可点击 / 空格继续。
- 无视频 / 立绘的角色（`char_c`）显示抽象占位角色与名牌；`voice` 示例语音文件被加载并尝试播放。
- 角色 A / B 的 WebM 在对话节点静音、`loop`、`playsinline` 播放，尺寸 720×1080，视频槽交叉切换；角色层与背景切换使用 CSS 过渡，而不是硬切。
- 一次选项：两个选项按钮出现；数字键 `1` / `2` 可进入两条分支。
- 语音 / 表情备注节点显示正确角色名牌、表情标签与「演出手记」样式。
- 分支 1：背景切到 `bg_signal_sky`，BGM 切到 `bgm_signal`，角色切换到 B，抵达结局 01。
- 隐藏界面（H）：HUD 与对话框不可见，只保留画面与短暂的观景提示；点击画面恢复。
- 结局 01 显示「ENDING 01 / 02」「已收录结局 1 / 2」；`localStorage` 写入已读节点与收录结局；自动播放 / 跳过已读状态复位。
- 「重新开始」回到开场；跳过已读（S）自动快进已读节点并在选项处停下；选择分支 2 后遇到未读文字自动暂停跳过。
- 音量面板：滑杆更新主音量与本地设置；静音按钮同时作用于 BGM 与语音状态；点击面板外只关闭面板、不推进当前台词。
- 分支 2：切换到 `bg_warm_room` / `bgm_lullaby`，抵达结局 02，收录 2 / 2；「回到标题」成功恢复标题页。
- 试玩窗口：从选项节点出发可依次走到两个结局；「重新开始」回到试玩起点；试玩不写入已读 / 结局进度。

### 缺失资源回退

- 用一条临时测试剧情注入缺失背景、缺失 BGM、未知角色、缺失视频、缺失立绘、缺失语音文件：
  - 场景没有卡死或白屏，显示按背景 ID 生成的渐变氛围背景；
  - 角色区域最终落在占位角色上；
  - 错误页保持隐藏，无未捕获运行时异常；
  - 选项指向不存在节点时显示「下一幕还没有接好」的待续结局卡，可继续操作。
- 说明：缺失文件请求会让浏览器自身在开发者工具网络面板显示加载失败，这是预期行为；应用层没有未捕获异常或 `console.error`。

### 可玩包

- 实际通过 `export-playable.bat`（Windows PowerShell 后端）生成 `RainseedStudio-playable.zip`。
- ZIP 内容清单：`index.html`、`story.js`、`manifest.js`、`css/player.css`、`js/core.js`、`js/player.js`、`replaceables/`（README + 背景 / 立绘 / 视频 / BGM / 语音）。
- 解压到独立文件夹，确认没有编辑器文件，并在 Edge 中通过 `file://` 打开：封面与标题页正常，空格开始后场景进入旁白事件、背景素材成功加载，全程 0 个脚本异常 / `console.error`。

## 历史增量检查（旧版下载 manifest.js 流程，已被新版取代）

以下记录的是基础版交付后同一天追加的旧版素材登记功能：当时通过「保存 manifest.js」下载清单，并带有 File System Access API 的文件夹复制按钮。新版已移除这两个步骤，改为 IndexedDB + 自动保存草稿映射 + 浏览器内 ZIP；下面内容只作为历史记录，不代表当前界面。

- 顶部新增「本地素材登记/导入」按钮；桌面宽度下不会挤出工具栏；打开后含背景图 / 角色视频 / BGM / 语音文件四个页签。
- 未选文件就登记、选择错误扩展名（`.txt`）都会被内联提示拦截，不会改动清单。
- 选择背景文件后自动填入 `replaceables/backgrounds/<文件名>` 相对路径、资源 ID 与显示名；登记后内存清单立即更新，顶部按钮显示未保存圆点，并出现「请保存 manifest.js」提示。
- 填写已有背景 ID 时会提示将更新原条目；保存结果中该条目的 `name` / `src` 被更新，其它背景、角色、BGM、`project`、`ui`、`format`、`version` 与原始清单逐项一致。
- 角色视频支持新建角色：补齐 `name`、`color`、`accent`、`portrait`、`portraits`、`video`、`voice` 字段；重复角色 ID 会提示并阻止登记。
- BGM 页签自动使用 `replaceables/audio/<文件名>`；界面音量 55 写入 `volume: 0.55`；新 BGM 条目结构与原清单一致。
- 语音页签可选择已有角色 `char_c`，只更新其 `voice` 为 `replaceables/voice/voice_c_01.wav`，不改动其它字段。
- 未保存时关闭弹窗会弹出确认并可在取消后保持弹窗打开；保存后关闭不再弹确认，顶部未保存标记消失，再打开弹窗仍保留本次登记列表与已保存状态。
- 实际点击「保存 manifest.js」下载到文件；文件为有效 JavaScript，能加载出 `window.RAINSEED_MANIFEST`，含全部新增 / 更新条目。对下载的 JSON 载荷检查：0 个盘符路径、0 个反斜杠路径，新路径全部以 `replaceables/` 开头。
- File System Access API 的文件夹复制按钮在 Edge 的 `file://` 页面可见；由于无头环境无法操作系统目录选择器，用模拟目录句柄验证了文件会写入 `replaceables/backgrounds/`、同一会话复用已选根目录不重复弹选择器。真实系统目录选择器 / 磁盘写入未由自动化操作验证。
- 本次检查没有覆盖磁盘上真实的 `manifest.js`；下载文件只写入测试下载目录，项目内原有 `manifest.js` 未被替换。之后重新执行打包，ZIP 仅刷新了说明文字并带入 `replaceables/` 中已有的图片，运行端文件的字节保持不变。

## 未覆盖 / 已知边界

- 没有用真人耳朵评估合成 BGM / 提示音的主观听感；自动化检查验证的是媒体加载、播放调用、循环属性、音量 / 静音状态与切换逻辑。视频已验证可解码、可播放与静音 / 循环 / `playsinline` 属性，但未逐秒审看其观感。
- 仅在 Windows Edge（Chromium）中实际运行；Firefox、Safari、手机浏览器未单独测试。
- 自动化检查使用了允许弹窗的启动参数；普通浏览器若拦截弹窗，需要按页面提示手动允许，编辑器才能打开试玩窗口。
- 立绘变换只在对话 / 语音与表情备注节点上；没有画布内拖拽摆位、旋转、关键帧或动画时长自定义；`z-index` 仅限舞台内部 1–12 层，对白 / 选项 / HUD 始终在上方。% 单位在旧浏览器若需兼容 `vw` / `vh` 均支持；编辑器小舞台的 % 位移按小舞台自身尺寸换算，是比例示意，不是真实播放器的等比像素。
- 示例 `char_a` / `char_b` 因为现在有 normal 立绘，按新顺序显示透明 PNG 而不是 `manifest` 里的角色视频；要播放视频可在节点显式填 `video` 覆盖，或移除/清空该角色的 `portrait` 字段作为回归到角色视频兜底。这个优先级调整是为了满足 normal.png 立绘层需求，旧的视频 / 表情立绘字段仍保留。
- 透明保留由原 PNG 字节 / 浏览器 Alpha 渲染保证：静态检查确认 RGBA 0–255，Chromium 中截图可见透明边缘；没有在其他浏览器引擎单独做 Alpha / 动画观感检查，也没有录制视频逐帧审看呼吸与脉冲的主观节奏。自动化对动画主要验证的是计算后的 animation-name / duration、活动类和 reduced-motion 规则。
- 最新 IndexedDB 缓存、编辑器对象 URL 预览、`postMessage` 传输 Blob 与纯前端 ZIP 只在 Windows Edge 159 的 `file://` 页面验证；未覆盖其他浏览器的 IndexedDB 配额 / 私密窗口行为，也未做数百 MB 视频的打包内存压力测试。ZIP 使用 STORE 不压缩，包体积接近素材体积总和。
- 最新 ZIP 只打包 IndexedDB 中已缓存的素材（当前实现会打入所有缓存条目，包括暂未被引用的条目，不提供缓存清理 UI）；不会读取磁盘 `replaceables/`。`打包清单.txt` 只列出 `story.js` / `manifest.js` 引用且以 `replaceables/` 开头的未缓存路径；其他远程地址或非规范路径不会被列入。没有一次批量补齐缺失素材的 UI，清单需按相对路径手动放入解压目录。
- 草稿、资源映射和 Blob 不会跨设备 / 浏览器 / `file://` 路径同步；清站点数据或删除 IndexedDB 记录后，预览会按设计退回文件名占位，需要重新导入素材或按 `打包清单.txt` 补齐。编辑器不会自动改写项目磁盘上的 `story.js` / `manifest.js`；项目 `manifest.js` 里新增的 `normal.png` 指向是本次功能交付的显式改动，测试中的非默认变换值只写入测试 profile 与测试 ZIP，不在根目录 story.js 中。
- 当前最小版本主动不做的事情（素材删除 / 裁切、撤销 / 重做、变量与条件、存档读档、云同步等）见 [`README.md`](README.md) 的「当前最小版本的边界 / 缺失项」。
