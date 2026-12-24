# replaceables · 可替换素材

这一目录就是 Rainseed Studio 的「素材包」。运行端不会写死任何角色名或官方素材；所有显示名、配色、文件路径都来自根目录的 `manifest.js`。

> 也可以不手动改 `manifest.js`：打开编辑器，用顶部的「本地素材登记/导入」选择图片 / 视频 / 音频并确认。编辑器会把文件 Blob 与规范化路径存入 IndexedDB，并把资源映射自动写入草稿；「导出可玩包.zip」会按相同的 `replaceables/...` 相对路径打包已缓存的素材。新导入的背景在 `backgrounds/`、角色立绘 / 视频在 `characters/<角色ID>/`、BGM 在 `bgm/`、语音在 `voice/<角色ID>/`；示例项目原有的 `video/`、`audio/` 和扁平的 `characters/char_a.png` 等旧路径仍原样保留并继续可用。

示例角色的默认 normal 立绘使用 `replaceables/portraits/<角色ID>/normal.png`（`characters[id].portrait` 指向它，当前有 `char_a/normal.png` 与 `char_b/normal.png`）。这两个目录里的 PNG 是 720×1080 RGBA 透明立绘；「立绘变换」面板会实时调整并写入节点 `portraitTransform`。

## 目录约定

| 新导入的规范化路径 | 用途 | 建议 |
| --- | --- | --- |
| `backgrounds/` | 背景图 | 16:9，1600×900 或更大；SVG / PNG / JPG / WebP 均可。播放时 `object-fit: cover` 并缓慢平移缩放。 |
| `portraits/<角色ID>/normal.png` | 默认 normal 立绘（示例约定） | 透明 PNG / WebP / AVIF / SVG；当前 `char_a/normal.png`、`char_b/normal.png` 为 720×1080 RGBA。由 `manifest.characters[id].portrait` 指向。 |
| `characters/<角色ID>/` | 角色立绘或台词视频 | 图片写入 `characters[id].portrait`（720×1080 同比例透明 PNG / WebP / SVG 更合适）；视频写入 `characters[id].video`（竖幅 2:3、WebM / MP4，静音、循环、`playsinline`）。同一角色 ID 共用一个子目录。 |
| `bgm/` | BGM | WAV / OGG / MP3，建议 12–30 秒且首尾可循环；运行端会淡入淡出、交叉淡化与循环。 |
| `voice/<角色ID>/` | 角色语音或音效 | 可选。写入角色的默认 `voice`；节点级 `voice` 仍然优先。 |

旧示例里的 `characters/char_a.png`、`video/char_a.webm`、`audio/bgm_rain.wav` 与 `voice/radio_cue_01.wav` 等扁平 / 旧目录路径没有迁移，`manifest.js` 里的原条目会按原样使用。你重新在编辑器里导入并更新对应字段时，新路径才会换成上表的规范化形式。

## 替换方法

1. 用自己的文件替换对应目录里的示例文件，保留同名即可立刻生效；或者改成新文件名，再编辑 `manifest.js` 的 `src` / `portrait` / `video` / `voice` 路径，或使用编辑器的「本地素材登记/导入」在草稿里登记新映射并导出可玩包。
2. 新增角色：在 `manifest.js` 的 `characters` 里加一个抽象 ID（例如 `char_d`），填写 `name`、`color`、`portrait`、`video`。剧情节点里把 `speakerId` 填成这个 ID。
3. 新增背景 / BGM：在 `backgrounds` / `bgm` 里加条目，然后在节点属性面板里填相同的 ID。
4. 单句覆盖：节点的「立绘覆盖」「视频覆盖」「语音文件」会优先于角色映射；留空即回退到 `manifest.js`。

## 示例素材与回退

- 当前 `backgrounds/*.svg`、`characters/*.png`、`video/*.webm`、`audio/*.wav` 和 `voice/radio_cue_01.wav` 都是为本示例原创生成的抽象演示素材，不含任何官方作品素材。它们是占位与演示用途，可直接替换成你的个人同人素材。
- 缺背景：用按 ID 生成的渐变氛围背景补位。
- 缺立绘 / 视频：视频加载失败先回退到 `portraits[表情]`（若填了）→ `portrait` → 抽象占位角色。
- 缺 BGM / 语音：保持安静并继续剧情，不抛出错误。
- `voice` 示例 `radio_cue_01.wav` 是一段原创无线电台提示音，用来演示语音文件路径，并非真人配音。
- 资源路径都相对于 `index.html` 所在目录。新「导出可玩包.zip」会把 IndexedDB 中缓存的素材按相对路径带进 ZIP，不会读取磁盘上的 `replaceables/`；旧的 `export-playable.bat` 则会直接复制这个目录，使用它时请确保这里放着完整素材。
