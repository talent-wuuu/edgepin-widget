# EdgePin

一款安静待在桌面边缘的 Windows 任务小组件。无边框、半透明、不占任务栏；可以置顶或切到桌面层，也能缩成屏幕边缘的一条 4px 细线，鼠标靠近再滑出来。

![EdgePin 主界面](docs/preview-main.png)

毛玻璃主题使用稳定的半透明材质退化配色：

![EdgePin 毛玻璃主题](docs/preview-glass.png)

## 运行

环境：Windows 11、Node 24、pnpm 11。项目本身零构建，没有 webpack / vite / React，也没有运行时 npm 依赖，因此不需要 `pnpm install`。

```powershell
pnpm setup   # 首次运行：从 npmmirror 下载 Electron 45.6.0 并校验 SHA-256
pnpm start   # 启动
pnpm dev     # 开发模式：数据写入 .data/，Chromium profile 放入 .data/chromium/，并打开 DevTools
pnpm check   # 语法 / 资源 / 基本 CSP 检查
```

也可以直接在资源管理器里双击：

- `start-edgepin.cmd` 和 `start-edgepin-local.cmd`（以及中文同名文件）：当前会话可用版，数据在项目 `.data/`，带 `--no-sandbox`
- 正式桌面启动仍用 `pnpm start`，数据在 `%APPDATA%\EdgePin`

`setup` 只做两件事：用 Node 的 `fetch` 下载 `electron-v45.6.0-win32-x64.zip`，然后解压到 `.runtime/electron/`。不会走 npm 的 postinstall，也不访问 GitHub。若已经有 Electron 运行时，可以设置 `EDGEPIN_ELECTRON` 指向 `electron.exe` 跳过下载。

`start.mjs` 会主动清除继承下来的 `ELECTRON_RUN_AS_NODE`，否则 Electron 会按 Node 运行，窗口永远不出现。

> Chromium 内核不能运行在受限沙箱里。在 DSH / Codex 之类会禁止命名管道的环境中，请在沙箱外启动本应用；如果必须在这个会话里跑，可用 `pnpm dev -- --no-sandbox`（仅开发测试，会关闭 Chromium 沙箱），它会把 Chromium profile 和数据一起放到工作区，避开不可写的 `%APPDATA%`。

## 数据

- 正式数据：`%APPDATA%\EdgePin\data.json`
- 开发数据：`EDGEPIN_DATA_DIR` 指向的目录；`pnpm dev` 默认使用 `.data/`
- 每次写入前生成 `data.bak.json`；写入使用同目录临时文件 + `rename` 原子替换
- 读取时用默认结构做深合并、字段清洗和范围钳制；支持带 UTF-8 BOM 的 JSON。主文件损坏时会优先读取 `data.bak.json`，损坏文件另存为 `data.corrupt-*.json`
- 如果数据目录不可写或主文件暂时读取失败，应用会弹错误框并退出，不会用默认状态覆盖原文件
- 主进程负责全部文件读写；渲染进程只通过 `window.api` 走 IPC
- 「更多」菜单里支持 JSON 导入 / 导出

仓库内带了一份可导入的演示数据：`samples/demo-data.json`。启动后打开右上角 `⋯` →「导入数据…」即可看到截图中的状态；它只是数据，不会自动载入。

## 交互速查

- 顶栏空白处拖动窗口；右下角 16px 抓手缩放
- 单击任务标题编辑，Enter 提交，Esc 撤销；清空后失焦会删除，并保留一次撤销入口
- 标题过长可在「外观设置 → 长标题显示」里选择自动换行或省略；省略时悬停标题显示完整文本
- 拖动字号滑块时会临时隐藏设置抽屉，只保留滑轨，方便实时查看待办字体效果
- 双击列表空白处，或点顶栏 `＋` 新建
- 任务空白处右键打开详情入口；截止时间可点
- 截止时间用中间固定的滚轮选择时分，松手吸附；标签使用带「√ 确定」的选择面板
- 外观文字/背景色、标签颜色提供默认色板
- 拖动任务行排序，拖动时出现 2px 插入线；底栏切换「手动 / 时间」
- 顶栏图钉图标切换「已置顶 / 取消置顶」，不再锁定窗口尺寸
- 顶栏贴边按钮收成 4px 细线；右键细线可以展开或打开菜单
- 收起状态下按住细线直接拖动，就能沿当前贴边方向上下/左右移动；轻点细线展开
- 贴边展开后，按住顶栏空白处也可以沿当前边拖动
- 开启贴边会保留当前沿边坐标；关闭贴边后窗口停在当前贴边位置，不再跳回开启前的旧位置
- 贴边尺寸以当前显示器上的实际窗口尺寸为准，跨不同缩放比例的显示器后细条长度会重新同步
- 贴边模式缩放：直接拖内角；右侧贴边时抓手在左下角，左侧/顶部时在右下角
- 右键细线 →「细线位置」可快速靠上/居中/靠下；设置抽屉不再提供位置滑杆
- 「外观设置」→「字号」现在作用于全局：顶栏、分组、任务、设置抽屉和对话框会一起缩放
- 顶栏/窗口会限制在当前显示器工作区内；贴边展开和缩放也不会越过屏幕边缘
- 关闭按钮只是收进托盘；真正退出在托盘菜单里。托盘不可用的受限会话中，再次启动 EdgePin 会唤回已有窗口

## 结构

```
main.js                 窗口、托盘、层级、光标轮询、IPC、存储调度
preload.js              contextBridge → window.api
store.js                JSON 读取、深合并、原子写入、备份
renderer/
  index.html            顶栏 / 列表 / 底栏 / 抽屉 / 对话框
  styles.css            全量 CSS 变量与响应式布局
  app.js                状态、渲染、交互，零框架
tokens.json             三套主题、尺寸、动效参数
assets/                 应用图标、托盘图标、噪点纹理
scripts/
  setup-electron.mjs    镜像下载 + 校验 + 解压
  start.mjs             启动器（处理 ELECTRON_RUN_AS_NODE）
  check.mjs             静态检查
  make-assets.py        重新生成图标与纹理
samples/demo-data.json  演示数据
docs/                   真实桌面预览图
```

## 视觉与主题

所有主题数据在 `tokens.json`。`dark` / `light` / `glass` 三套预设只换 CSS 变量，组件结构不动；外观抽屉里的自定义文字色、背景色、透明度、圆角、字体和字号会覆盖对应变量。

- `--surface` = `surface` + `surfaceAlpha` 合成
- `--fg` / `--fg-muted` / `--fg-faint` 由文字色派生
- `--accent` / `--danger` / `--due-*` 来自 tokens
- 优先级颜色按规格固定：高 `#FF453A`、中 `#FFD60A`、低 `#8E8E93`
- 毛玻璃主题优先尝试过 Windows 11 原生 acrylic；在透明无边框窗口上实测会出现整窗透明 / 发黑，因此按约定退到稳定的半透明纯色 + 噪点层，不再依赖原生材质
- 只用系统字体、内联 SVG / CSS 图标、本地噪点纹理，不加载远程资源

## 安全

`contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`，CSP 只允许本地资源（`default-src 'self'`）。禁止新窗口、外部导航和权限请求。渲染进程没有文件系统能力。

## 已实现的范围

窗口拖动 / 自绘缩放 / 双层级 / 托盘 / 单实例 / 位置记忆 / 多显示器回退；4px 贴边、细线沿边位置可调与 80ms 光标轮询；任务增删改查、完成、悬停删除、拖动排序、优先级、截止时间、分组、标签、重复任务、到期红色脉冲；归档、恢复、清空与三项统计；外观抽屉、JSON 导入导出、原子持久化。

明确不做：云同步、账号、联网、系统通知、全局快捷键、开机自启。

更多界面：[归档与统计](docs/preview-archive.png) · [外观设置抽屉](docs/preview-appearance.png)

## 分享给他人体验

源码仓库不提交 `.data/`、`.runtime/` 和 `dist/`。便携体验包放在 GitHub Releases：

- Release 附件：`EdgePin-Portable.zip`，约 151 MB，包含 Electron 运行时，接收方不需要 Node / pnpm
- 解压后是一个独立文件夹；不附带开发用的 `.runtime` 安装缓存和个人数据

接收方解压后双击 `EdgePin.cmd`；受限或远程桌面环境用 `EdgePin (兼容模式).cmd` / `EdgePin-compat.cmd`。数据保存在便携包自己的 `.data/` 里，删除 `.data/` 即可重置。该包未做代码签名，Windows SmartScreen 可能会提示未知发布者。
