window.LitangDocs = [
  {
    "id": "overview",
    "label": "开发概览",
    "title": "外置扩展开发指南",
    "desc": "基于 Host API v10（schemaVersion: 2），用 JavaScript 或 JSON 为理堂添加原生界面、主题皮肤、多文件资源包与沙箱网页。",
    "sections": [
      {
        "title": "选择扩展模式",
        "body": "每个扩展都打包为一个 `.ltplug` 文件（支持单文件 JSON 或 Host API v9+ 多文件 ZIP 归档）。根据你要实现的功能，选择一种起始模板。",
        "action": "modes"
      },
      {
        "title": "沙箱与安全边界",
        "body": "- **禁止直连外部网络**。单文件 JSON 扩展注入严格 CSP（`connect-src 'none'`），多文件 ZIP 归档扩展仅放行当前插件同源静态资源、WASM 与 Worker（`buildArchiveCsp`），依然禁止 `eval()`、外链与一切跨源直连。联网只能走 `net.publicGet` / `net.fetch`，且只能访问 `allowedHosts` 中声明的 **HTTPS** 域名。\n- **拿不到用户凭据**。无法访问 `SessionStore`、教务密码、CAS TGT 或宿主 Cookie。`host.info.studentId`、`account` 事件与 `data.courses.studentId` 仅在声明 `data:profile` 时返回账号标识；需要单点登录态时使用 `auth.exchangeSso` 换票。\n- **原生 UI 禁止自定义视觉**。原生 UI 禁止传颜色、字号、边距，只能选语义 `tone`、统一白名单图标和固定积木。若需整体换肤，请使用 `uiMode: \"theme\"`；若需复杂二维画布，请使用 `ui.openWebPage` + `uiHtml`。\n- **UI 描述有体积上限**：单次 `ui.*` 载荷序列化后 ≤ 512 KB，单页 `blocks` ≤ 200，`panel.children` ≤ 16。\n- **包体上限**：单文件 JSON ≤ **2 MB**；多文件 ZIP 归档（`minHostApi: 9`）压缩包 ≤ **64 MB**、解压总体积 ≤ **128 MB**、文件数 ≤ **4000**、单个文本入口文件 ≤ **4 MB**。"
      },
      {
        "title": "导入与高敏权限",
        "body": "支持导入无签名 `.ltplug`（单文件 JSON 信封、纯载荷 JSON 或多文件 ZIP 归档）。理堂不通过签名为扩展来源背书。\n\n安装前，确认弹窗会列出扩展声明的权限。`auth:sso`、`web:auth`、`net:fetch`、`location` 与 `data:courseHistory` 五项高敏权限默认关闭，采用 fail-closed 鉴权（仅用户明确授权后放行）。\n\n无签名覆盖安装时，如发生**降级**、**同版本不同内容替换**或 **`allowedHosts` 新增域名**，宿主默认清空旧高敏授权并要求重新确认。",
        "action": "risk"
      },
      {
        "title": "第三方扩展免责声明",
        "body": "第三方扩展由各自作者独立开发和维护。理堂不保证其来源、功能、安全性或隐私实践，也不对使用第三方扩展造成的数据丢失、隐私泄露或其他损失承担责任。请核实来源、审查权限并自行决定是否安装。开发者应说明数据用途与保留期限，并对扩展行为负责。",
        "action": "danger"
      },
      {
        "title": "下载示例主题",
        "body": "Catppuccin（`schemaVersion: 2` / `minHostApi: 8`）同时包含 Latte 浅色与 Mocha 深色方案。下载后可直接安装，也可拖入打包器查看完整配置。",
        "action": "cat"
      }
    ]
  },
  {
    "id": "quickstart",
    "label": "快速上手",
    "title": "5 分钟快速上手",
    "desc": "从可运行的 schemaVersion: 2 模板出发，在设备上安装你的第一个扩展。",
    "sections": [
      {
        "title": "目录结构与打包",
        "body": "```text\nmy-extension/\n├─ manifest.json   扩展清单\n├─ worker.html     原生界面或后台逻辑\n├─ ui.html         沙箱网页（可选）\n├─ theme.json      主题配色（仅 theme 模式）\n├─ icon.png        插件图标（可选，≤ 64 KB）\n└─ assets/         多文件静态资源（触发 ZIP 归档，minHostApi ≥ 9）\n```\n只保留所选模式需要的文件。单文件 JSON 扩展可直接使用本页「在线校验 / 打包器」生成；携带 `assets/` 等多文件资源或超过 2 MB 时，使用仓库 CLI 打包：\n\n```bash\nnode tools/plugin/pack.mjs \\\n  --manifest tools/plugin/examples/term-countdown/manifest.json \\\n  --out dist/term-countdown.ltplug\n```\n\n`pack.mjs` 默认 `--format auto`（检测到额外资源或 JSON 超 2 MB 时自动切为 ZIP 归档并将 `minHostApi` 提升至 `9`），也可显式传入 `--format json|zip` 与 `--root <dir>`。\n\n在「我的 → 扩展中心」导入 `.ltplug`（Android 也支持从剪贴板导入纯 JSON），核对权限并确认安装。新扩展默认启用，高敏权限默认关闭。\n\n仓库内置示例（`tools/plugin/examples/`）：\n- `catppuccin-theme/`：`uiMode: \"theme\"` 纯声明式主题皮肤\n- `term-countdown/`：`uiMode: \"native\"` + `data:calendar` + `life.top` + `progress_card` / `metric_grid`\n- `campus-directory/`：`uiMode: \"native\"` + `data:places` / `data:notices` + `item_card` / `article_card` + `ui.openDetail`\n- `calendar-sync/`：`minHostApi: 10` + `data:schedule` + `schedule.updated` + Google Calendar OAuth PKCE 静默同步"
      },
      {
        "title": "Native · 原生计数器",
        "body": "**manifest.json**\n\n```json\n{\n  \"id\": \"com.example.counter\",\n  \"name\": \"随手计数\",\n  \"version\": \"1.0.0\",\n  \"minHostApi\": 8,\n  \"uiMode\": \"native\",\n  \"icon\": { \"name\": \"star\", \"role\": \"academic\" },\n  \"permissions\": [],\n  \"worker\": \"worker.html\"\n}\n```\n\n**worker.html**\n```html\n<!doctype html>\n<html><head><meta charset=\"utf-8\"></head><body>\n<script>\nconst B = window.LitangBridge;\nlet count = 0;\nasync function render() {\n  try {\n    await B.call('ui.render', { page: {\n      title: '随手计数',\n      blocks: [{\n        type: 'status_card', title: '计数器',\n        subtitle: '当前值 ' + count, icon: 'star',\n        actions: [{ id: 'inc', label: '+1', tone: 'accent' }]\n      }]\n    } });\n  } catch (err) { console.warn(err.code); }\n}\nB.on('ui.mount', render);\nB.on('ui.action', ({ actionId }) => {\n  if (actionId === 'inc') { count++; render(); }\n});\nrender();\n</script></body></html>\n```\n\n安装后打开扩展，点「+1」查看计数变化。",
        "action": "native"
      },
      {
        "title": "Theme · 鸢尾主题",
        "body": "**manifest.json**\n\n```json\n{\n  \"id\": \"com.example.iris\",\n  \"name\": \"鸢尾\",\n  \"version\": \"1.0.0\",\n  \"minHostApi\": 8,\n  \"uiMode\": \"theme\",\n  \"icon\": { \"emoji\": \"🌸\", \"role\": \"grades\" },\n  \"permissions\": [],\n  \"theme\": \"theme.json\"\n}\n```\n\n**theme.json**\n```json\n{\n  \"displayName\": \"鸢尾\",\n  \"previewSwatches\": [\n    \"#6241B5\",\n    \"#C7B5FF\"\n  ],\n  \"light\": {\n    \"palette\": {\n      \"usstRed\": \"#6241B5\",\n      \"usstRedText\": \"#503596\",\n      \"bg\": \"#F8F6FF\"\n    }\n  },\n  \"dark\": {\n    \"palette\": {\n      \"usstRed\": \"#C7B5FF\",\n      \"usstRedText\": \"#DBCFFF\",\n      \"bg\": \"#151222\"\n    }\n  }\n}\n```\n\n在「设置 → 外观 → 界面风格」中选择鸢尾。",
        "action": "theme"
      },
      {
        "title": "WebView · 沙箱问候",
        "body": "**manifest.json**\n\n```json\n{\n  \"id\": \"com.example.hello\",\n  \"name\": \"沙箱问候\",\n  \"version\": \"1.0.0\",\n  \"minHostApi\": 8,\n  \"uiMode\": \"webview\",\n  \"icon\": { \"name\": \"code\", \"role\": \"academic\" },\n  \"permissions\": [],\n  \"ui\": \"ui.html\"\n}\n```\n\n**ui.html**\n```html\n<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<style>body { font: 16px system-ui; padding: 24px; color-scheme: light dark }</style>\n</head><body>\n<h1>你好，理堂</h1>\n<button>查看宿主版本</button><p></p>\n<script>\nconst B = window.LitangBridge;\nB.on('theme', ({ palette }) => {\n  document.body.style.background = palette.bg;\n  document.body.style.color = palette.textPrimary;\n});\ndocument.querySelector('button').onclick = async () => {\n  const out = document.querySelector('p');\n  try { out.textContent = 'Host API v' + (await B.call('host.info')).apiVersion; }\n  catch (err) { out.textContent = err.message; }\n};\n</script></body></html>\n```\n\n打开页面，点击按钮读取宿主接口版本。",
        "action": "webview"
      }
    ]
  },
  {
    "id": "manifest",
    "label": "清单与包格式",
    "title": "manifest.json 与 .ltplug",
    "desc": "区分源文件清单、单文件 JSON 信封与多文件 ZIP 归档包。",
    "sections": [
      {
        "title": "清单字段",
        "body": "`manifest.json` 在**单文件 JSON 包**中会由打包工具内联为 `workerHtml` / `uiHtml`；在 **多文件 ZIP 归档包**（v9+）中保留相对入口路径 `worker` / `ui` / `theme` / `icon`。\n\n| 字段 | 类型 | 必填 | 说明 |\n|---|---|---|---|\n| `id` | string | 是 | 全局唯一 ID，正则 `^[a-z0-9][a-z0-9._-]{2,63}$`（3~64 位小写字母/数字/`.`/`_`/`-`）。同 ID 视为同一插件。 |\n| `name` | string | 是 | 显示名，非空。 |\n| `version` | string | 是 | 版本号，非空。支持可选 `v` 前缀、多段数字、`-prerelease` 后缀（如 `1.2.0`、`v2.0.0-beta.1`）。 |\n| `minHostApi` | int | 载荷必填 | 所需宿主接口版本，当前支持 **8 ~ 10**。多文件 ZIP 归档要求至少 `9`；使用 `data:schedule` / `schedule.updated` / `data.calendar.periods` 应填 `10`。超出宿主版本则拒绝安装。 |\n| `description` | string | 否 | 说明文字。 |\n| `permissions` | string[] | 否 | 权限声明，见「沙箱与权限」。未知权限直接拒绝安装。`theme` 模式禁止声明。 |\n| `allowedHosts` | string[] | 否 | 网络域名白名单，支持**精确域名**或**安全子域通配符**（`*.a.b.c`，后缀至少 3 段标签，拒绝 `*.edu.cn`、`*.com.cn`、`localhost`、IPv4 及数字/十六进制简写 IP）。`theme` 模式禁止声明。 |\n| `icon` | string ¦ object | 否 | 插件图标（独立于 `navSlot.icon`）。支持白名单图标名、PNG/WebP Base64 Data URI（解码 ≤ 64 KB、URI ≤ 96 KB，拒绝 SVG/外链）、对象 `{ dataUri/image ¦ emoji ¦ name, role? }`；ZIP 归档与 `pack.mjs` 还支持 `.png`/`.webp` 文件路径（对象形式 `{ file, role? }`）。 |\n| `uiMode` | `\"webview\"` ¦ `\"native\"` ¦ `\"theme\"` | 否 | 默认 `webview`；`theme` 为纯声明式主题皮肤扩展。 |\n| `worker` | string | native 必填 | `worker.html` 路径。JSON 包打包为 `workerHtml`；ZIP 包保留相对路径。`theme` 模式禁止包含。 |\n| `ui` | string | 否 | `ui.html` 路径。JSON 包打包为 `uiHtml`；ZIP 包保留相对路径。`theme` 模式禁止包含。 |\n| `theme` | string ¦ object | theme 必填 | 仅 `uiMode: \"theme\"` 使用：`theme.json` 路径或内联对象，包含 `displayName?`（≤32 字）、`style?`、`previewSwatches?`（≤8）、`light?`/`dark?`。 |\n| `navSlot` | object | 否 | 接管主导航或再次点击槽位，见「挂载点与主题」。`theme` 模式禁止声明。 |\n| `cardSlots` | string[] | 否 | 声明要投递卡片的页面槽位（`home.top`、`life.top`、`life.bottom`、`profile.cards`），**要求 `uiMode: \"native\"`**。`theme` 模式禁止声明。 |\n| `schemaVersion` | int | 载荷必填 | 固定为 **`2`**，打包时自动写入。旧版 `schemaVersion: 1` 包会被拒绝并保留原有 `kv/` 数据。 |\n| `workerHtml` / `uiHtml` | string | JSON 载荷 | 单文件 JSON 包中的完整 HTML，替代源文件路径。 |\n\n> **提示**：Host API v8（`schemaVersion: 2`）已移除 `hooks` / `registerHook`。扩展仅通过 `LitangBridge.call` 与 `LitangBridge.on` 与宿主交互。"
      },
      {
        "title": "模式与字段约束",
        "body": "**交叉校验规则（任一不满足即拒绝安装）：**\n\n- `uiMode: \"theme\"` 必须提供合法的 `theme`（`light` 或 `dark` 至少定义一个），且**严禁**包含 `workerHtml`、`uiHtml`、`permissions`、`allowedHosts`、`navSlot` 或 `cardSlots`。\n- 非 `theme` 模式禁止声明 `theme` 字段，且 `workerHtml` 与 `uiHtml` 至少存在一个（内容非空白）。\n- `uiMode: \"native\"` 必须有 `workerHtml`。\n- 声明了 `cardSlots` 必须是 `native` 模式。\n- 声明了 `navSlot`：`native` 模式需有 `workerHtml`，`webview` 模式需有 `uiHtml`。\n- 载荷 `schemaVersion` 必须为 `2`；`minHostApi` 在 JSON 包中为 `8..10`，在 ZIP 归档包中为 `9..10`。\n- `icon.role` 须在主题语义角色白名单 `kExtAllowedThemeRoles` 内；图片图标仅允许 PNG / WebP（校验魔数头，≤ 64 KB）。"
      },
      {
        "title": "minHostApi 版本对照（v8–v10）",
        "body": "旧协议 `schemaVersion: 1`（Host API v1–v7）已被拒绝，导入或加载时保留原有隔离 `kv/` 数据。当前宿主为 **Host API v10**，向后兼容 `minHostApi` 8 / 9 / 10：\n\n| 版本 | 引入的能力 |\n|---|---|\n| **8** | `schemaVersion: 2` 基线：移除 `hooks` / `registerHook`；新增 `data:profile`、`data:calendar`、`data:places`、`data:notices`、`data:courseHistory`；网络有界流读取与 `net.fetch` 二进制 `base64` / `maxBytes` / `timeoutMs` / `allowPartial`；统一图标白名单 `kExtAllowedIcons` 与插件自定义 `icon`；原生积木升级（`panel`、`item_card`、`article_card`、`mono_box`、`metric_grid`、`progress_card`、`display.brightness`、`image.background`）；挂载点升级（`home.top`、`life.top`、`life.bottom`、`profile.cards` 与 `nav.reselect.*`）；`allowedHosts` 支持安全子域通配符 `*.a.b.c`。 |\n| **9** | **多文件 ZIP `.ltplug` 归档扩展包**（64 MB 归档 / 128 MB 解压 / 4000 文件 / 4 MB 单文本入口）；三端本地静态资源服务（Android/Windows 虚拟 HTTPS 源拦截、iOS 本地回环 HTTP 服务）；`buildArchiveCsp` 同源静态资源 CSP 放行；新增 **`assets.list`** 接口；`image` 积木支持引用归档包内相对路径 `asset`。 |\n| **10** | **`data.calendar` 新增 `periods`**（上理 13 节作息表）；新增普通只读权限 **`data:schedule`** 与方法 **`data.schedule`**（当前学期课表、教务考试与未完成作业 DDL 的统一脱敏事件列表，含稳定 `uid`、`rrule` 与 `summary.contentHash`）；新增 **`schedule.updated`** 后台静默同步事件；「今日」页导出日程弹窗自动联动已启用且声明 `data:schedule` 的非主题扩展。 |"
      },
      {
        "title": "单文件 JSON 信封（≤ 2 MB）",
        "body": "适用于纯脚本、原生 UI 或主题皮肤扩展，单个 UTF-8 JSON 文件 **≤ 2 MB**：\n\n```json\n{\n  \"format\": \"ltplug\",\n  \"payload\": \"<载荷对象序列化后的 JSON 字符串>\"\n}\n```\n\n- 直接导入纯载荷 JSON 时，使用打包后的对象，省略外层信封。\n- 宿主不校验文件扩展名，`.ltplug` / `.json` 均可。\n\n可导入的纯载荷示例\n```json\n{\n  \"schemaVersion\": 2,\n  \"id\": \"com.example.iris\",\n  \"name\": \"鸢尾\",\n  \"version\": \"1.0.0\",\n  \"minHostApi\": 8,\n  \"description\": \"\",\n  \"permissions\": [],\n  \"uiMode\": \"theme\",\n  \"icon\": { \"emoji\": \"🌸\", \"role\": \"grades\" },\n  \"theme\": {\n    \"displayName\": \"鸢尾\",\n    \"previewSwatches\": [\"#6241B5\", \"#C7B5FF\"],\n    \"light\": { \"palette\": { \"usstRed\": \"#6241B5\", \"usstRedText\": \"#503596\", \"bg\": \"#F8F6FF\" } },\n    \"dark\": { \"palette\": { \"usstRed\": \"#C7B5FF\", \"usstRedText\": \"#DBCFFF\", \"bg\": \"#151222\" } }\n  }\n}\n```"
      },
      {
        "title": "多文件 ZIP 归档包（Host API v9+）",
        "body": "当扩展包含 ESM 模块、样式表、字体、图片、音视频、WASM、Web Worker 或单文件体积超过 2 MB 时，使用标准 ZIP 格式打包为 `.ltplug`：\n\n- **版本门槛**：`manifest.json` 必须位于归档根目录，且声明 `schemaVersion: 2`、`minHostApi >= 9`（`pack.mjs` 会自动调整并提示）。\n- **体积与数量上限**：压缩包 ≤ **64 MB**；解压后总体积 ≤ **128 MB**；文件条目数 ≤ **4000**；单个文本入口文件（`manifest.json` / `worker.html` / `ui.html` / `theme.json`）≤ **4 MB**。\n- **路径安全规则**：统一 POSIX `/` 分隔符；拒绝绝对路径、盘符、`.`、`..`、空段、控制字符、Windows 非法字符（`<>:\"|?*`）、保留设备名（`con`/`prn`/`aux`/`nul`/`com1-9`/`lpt1-9`）、段尾点或空格、符号链接、大小写冲突路径以及宿主内部保留文件 `.litang_*`。\n- **打包方式**：使用 `tools/plugin/pack.mjs`（支持 `--format auto|json|zip` 与 `--root <dir>`），自动忽略 `.git`、`node_modules`、`.DS_Store`、`Thumbs.db`、`README.md` 与 `*.ltplug`。\n\n```bash\nnode tools/plugin/pack.mjs \\\n  --manifest ./my-app/manifest.json \\\n  --root ./my-app/dist \\\n  --format zip \\\n  --out ./dist/my-app.ltplug\n```\n\n- **包内资源枚举**：运行时通过 `LitangBridge.call('assets.list', { prefix?, offset?, limit? })` 分页列出归档资源（自动排除 `manifest.json`）。\n- **图片积木直引**：`uiMode: \"native\"` 的 `image` 积木除 `dataUri` 外，也可通过 `asset` 字段直接引用包内相对路径图片。\n- **三端本地静态资源服务（`ExtAssetServer`）**：\n  - **Android / Windows**：通过 `shouldInterceptRequest` 在虚拟 HTTPS 源 `https://<id>.plugin.litang.invalid/` 下拦截并响应入口 HTML 与解压目录静态资源（入口强注入 CSP/SDK；外域一律返回 `403`；支持 `GET` / `HEAD`、`ETag` 与 512 KB 内单文件 LRU 热缓存）。\n  - **iOS**：由于 WKWebView 不支持 `shouldInterceptRequest` 拦截 HTTPS，宿主按需懒启动仅绑定 `127.0.0.1` 的本地回环 HTTP 服务，使用随机 128-bit 会话令牌与路径前缀 `/<token>/<pluginId>/<worker¦ui>/` 保证跨插件隔离，校验 `Host` 头防 DNS Rebinding，支持 `Range`（`206 Partial Content`）、`ETag`（`304`），并在 App 回到前台时自动探测与重启。"
      },
      {
        "title": "安装与版本比较",
        "body": "| 情形 | 结果 |\n|---|---|\n| 新 ID | 安装，默认启用 |\n| 同 ID、版本更高 | 覆盖升级，保留原启停状态；若 `allowedHosts` 新增域名则重置高敏授权 |\n| 同 ID、版本更低 | 允许覆盖（降级），保留启停状态，**清空旧高敏授权** |\n| 同 ID、同版本、内容完全一致（SHA-256 相同） | 跳过，无变化 |\n| 同 ID、同版本、内容不同 | 覆盖（重装），**清空旧高敏授权** |\n\n安装/升级会销毁并重启该插件的 worker 并驱逐静态资源缓存。**每次改动代码都要提高 `version`**。\n\n比较前去除 `v`/`V` 前缀以及 `+` 后的构建信息。主版本各段按整数比较，缺位补零，正式版高于预发布版；预发布标识按点分段，数字按数值比较且排在文本之前。"
      }
    ]
  },
  {
    "id": "sandbox",
    "label": "沙箱与权限",
    "title": "沙箱环境与权限体系",
    "desc": "了解运行载体、双档 CSP、三端资源服务与 16 项受控权限。",
    "sections": [
      {
        "title": "运行载体与 CSP（JSON vs ZIP）",
        "body": "对包含 HTML/JS 的扩展，宿主提供两种 WebView 载体：\n\n| 端 | 载体 | 何时存在 | 用途 |\n|---|---|---|---|\n| `worker` | 不可见的 `HeadlessInAppWebView` | 插件启用且包含 `workerHtml` 时，App 启动即运行（有界并发，最多同时启动 2 个） | 业务逻辑、网络请求、定时任务、驱动原生 UI |\n| `ui` | 可见的 `InAppWebView` | `uiMode: \"webview\"` 或 native 模式下通过 `ui.openWebPage` 打开的二级页显示时 | 用 HTML/JS 自绘界面 |\n\n宿主根据包载体类型在 `<head>` 中强注入两档 CSP（同时跳过 HTML 注释防伪造 `<head>`）：\n\n**1. 单文件 JSON 扩展（`pluginCsp`，默认严格档）**\n```text\ndefault-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none';\n```\n脚本/样式须内联，图片/音视频仅允许 `data:` / `blob:`，一切外部请求与跨源导航均被拦截。\n\n**2. 多文件 ZIP 归档扩展（`buildArchiveCsp`，Host API v9+）**\n```text\ndefault-src 'none'; script-src <self> 'unsafe-inline' 'wasm-unsafe-eval'; style-src <self> 'unsafe-inline'; img-src <self> data: blob:; font-src <self> data: blob:; media-src <self> data: blob:; connect-src <self> data: blob:; worker-src <self> blob:; object-src 'none'; frame-src 'none'; base-uri <self>; form-action 'none';\n```\n其中 `<self>` 在 Android / Windows 下为 `'self'`（虚拟源 `https://<id>.plugin.litang.invalid/`），在 iOS 下为当前端点的回环前缀 `http://127.0.0.1:<port>/<token>/<id>/<worker¦ui>/`。放行同源 ES Module、CSS、字体、图片、音视频、本地 `fetch`、WebAssembly（`'wasm-unsafe-eval'`）与 Web Worker，但**仍严格禁止 `eval()`、外链与一切跨源网络直连**。\n\n- 联网一律走 `LitangBridge.call('net.publicGet' ¦ 'net.fetch', ...)`，且目标域名须在 `allowedHosts` 内。\n- `window.LitangBridge` 在 `AT_DOCUMENT_START` 注入（并在入口 HTML 中内联兜底）并 `Object.freeze`。"
      },
      {
        "title": "worker 生命周期",
        "body": "- 宿主冷启动时，对所有**已启用**且有 `workerHtml` 的插件以有界并发（最多 2 个）启动 worker；安装/升级/启用时启动，停用/卸载时销毁。\n- worker 页面加载完成后，宿主依次推送：\n  1. `lifecycle`（`resumed` 或 `paused`）；\n  2. 对已挂载的每个槽位推送 `ui.mount`。\n- 隐藏 WebView 里的 `setInterval` 会被 Chromium 节流，**周期任务请使用 `timer.set`**（由宿主 Dart `Timer` 驱动，App 进后台自动暂停）。\n- App 切到后台时宿主推送 `lifecycle: paused` 并暂停定时器；回到前台时推送 `resumed` 并恢复（iOS 上还会自动探测并恢复回环资源服务）。\n- 课表、考试、作业或校历缓存刷新后，宿主会防抖 3 秒向声明 `data:schedule` 的已启用扩展派发 `schedule.updated` 事件。\n- 插件停用或升级会销毁 worker，**内存状态丢失**；持久化数据请写入 `storage`。"
      },
      {
        "title": "worker 与 ui 能力差异",
        "body": "| 能力 | worker | ui |\n|---|---|---|\n| `timer.set` / `timer.clear` | 是 | 否 `worker_required` |\n| `scanner.scanQr` | 否 `ui_required` | 是（仅 Android / iOS） |\n| `ui.render` 等原生 UI 方法 | 是（仅 native 模式） | 否 `worker_required` |\n| `web.openAuthFlow` / `browser.open` | 仅 native 模式且界面前台可见时 | 是 |\n| `ui.confirm` | 仅 native 模式且界面前台可见时 | 是（需上下文支持） |\n| `toast.show` | native 模式下仅前台可见时生效 | 是 |\n| `host.info` / `assets.list` / `bus.post` / `clipboard.copy` | 是 | 是 |\n| `net.*` / `auth.exchangeSso` / `storage.*` / `notify.*` / `location.*` | 是 | 是 |\n| `data.profile` / `data.calendar` / `data.places` / `data.notices` / `data.courses` / `data.schedule` | 是 | 是 |\n\n> `native` 模式主界面没有可见 `ui` 端，若需调起 `scanner.scanQr`，请通过 `ui.openWebPage` 打开自带 `uiHtml` 的二级页。"
      },
      {
        "title": "权限清单（11 普通 + 5 高敏）",
        "body": "在 `manifest.permissions` 中按需声明；调用未声明权限的方法返回 `permission_denied`。高敏权限还需用户在安装弹窗或扩展详情页**独立开启**（默认关闭，fail-closed）。\n\n**普通权限**\n\n| 权限码 | 展示名 | 解锁的方法 / 能力 |\n|---|---|---|\n| `net:public` | 公开网络数据 | `net.publicGet`（白名单 HTTPS GET，有界流 ≤ 2 MB） |\n| `storage` | 本地隔离存储 | `storage.*`（支持 `accountScoped`、`secure`） |\n| `notify` | 本地通知 | `notify.*`（独立通道 `litang_extensions`） |\n| `scanner` | 扫码输入 | `scanner.scanQr`（移动端 `ui` 端） |\n| `data:profile` | 基础账号标识 | `data.profile`，以及 `host.info.studentId`、`account.studentId`、`data.courses.studentId` |\n| `data:calendar` | 校历与学期 | `data.calendar`（含当前学期、周次、假期与 v10 `periods` 13 节作息） |\n| `data:places` | 校园地点目录 | `data.places` |\n| `data:notices` | 公开通知缓存 | `data.notices` |\n| `data:courses` | 课表与课程目录 | `data.courses`（仅当前学期，不含分数） |\n| `data:schedule` | 当前学期日程 | `data.schedule`（v10+）、接收 `schedule.updated` 事件、出现在「今日」页导出日程弹窗快捷入口 |\n| `browser:open` | 打开外部网页 | `browser.open` |\n\n**高敏权限（默认关闭）**\n\n| 权限码 | 展示名 | 解锁的方法 / 能力 |\n|---|---|---|\n| `auth:sso` | 统一认证票据 | `auth.exchangeSso`（复用本机 CAS 状态换票，不暴露密码/TGT） |\n| `web:auth` | 内置网页授权 | `web.openAuthFlow`（隔离内置网页拦截回调） |\n| `net:fetch` | 受控网络请求 | `net.fetch`（`GET/POST/PUT/DELETE`，文本或有界 `base64` 二进制） |\n| `location` | 设备定位 | `location.getCurrent` |\n| `data:courseHistory` | 已修课程目录 | `data.courses({ includeHistory: true })`（仍不含分数与绩点） |\n\n无需权限的方法：`host.info`、`assets.list`、`bus.post`、`timer.*`、`clipboard.copy`、`toast.show`、`ui.*`。",
        "action": "risk"
      }
    ]
  },
  {
    "id": "bridge",
    "label": "LitangBridge API",
    "title": "LitangBridge API",
    "desc": "通过宿主注入的 SDK 调用设备能力、读写脱敏数据、枚举归档资源并订阅事件。",
    "sections": [
      {
        "title": "JavaScript SDK",
        "body": "```js\nconst B = window.LitangBridge;\n\nB.apiVersion  // number，宿主接口版本（当前 10）\nB.pluginId    // string，本插件 id\nB.source      // 'worker' | 'ui'\n\n// 调用宿主能力。成功返回 data；失败抛出 Error，带 err.code 与中文 err.message。\nconst data = await B.call('method.name', { /* params */ });\n\n// 订阅宿主事件，返回取消订阅函数\nconst handler = payload => { /* ... */ };\nconst off = B.on('event', handler);\n// 取消订阅可调用 off() 或\nB.off('event', handler);\n```\n\n- `call` 在宿主桥接就绪前最多等待 5 秒，超时抛错 `宿主桥接未就绪`。\n- 失败时 Error 的 `code` 取值见「错误码」。**务必 `try/catch`**。\n- 参数 `params` 缺省为 `{}`。\n- `schemaVersion: 2` 已移除 `registerHook`。\n\n```js\ntry {\n  const res = await B.call('net.publicGet', { url: 'https://api.example.com/list' });\n  const list = JSON.parse(res.body);\n} catch (err) {\n  if (err.code === 'network_error') { /* 提示检查网络 */ }\n  else if (err.code === 'host_denied') { /* allowedHosts 漏配 */ }\n}\n```"
      },
      {
        "title": "通用与静态资源",
        "body": "| 方法 | 参数 | 返回 | 说明 |\n|---|---|---|---|\n| `host.info` | — | `{ apiVersion, schemaVersion, platform, appVersion, loggedIn, studentId }` | `studentId` 仅在声明 `data:profile` 时返回真实值，否则为 `\"\"`。`ui` 端可能附带 `theme`。 |\n| `assets.list` | `{ prefix?, offset?, limit? }` | `{ total, items: [{ path, size, mimeType }] }` | **Host API v9+**。分页列出多文件 ZIP 归档内的静态资源（自动排除 `manifest.json`）；纯 JSON 包返回 `{ total: 0, items: [] }`。`limit` 默认 `500`，范围 `1..4000`。 |\n| `clipboard.copy` | `{ text }` | `true` | 写入系统剪贴板。 |\n| `toast.show` | `{ message }` | `true` | 空消息忽略。native 模式下 worker 仅在界面前台可见时生效。 |\n| `bus.post` | `{ channel, payload }` | `true` | 在同插件 `worker` ↔ `ui` 间投递；对端收到 `bus` 事件。 |"
      },
      {
        "title": "网络（有界流读取）",
        "body": "所有网络方法均要求 URL 为 **HTTPS、无 userInfo、host 命中 `allowedHosts`**（支持精确域名与后缀 ≥ 3 段的安全通配符 `*.a.b.c`），否则抛 `invalid_url` / `host_denied`。\n\n| 方法 | 权限 | 参数 | 返回 |\n|---|---|---|---|\n| `net.publicGet` | `net:public` | `{ url }` | `{ status, body }`（有界流读取，上限 **2 MB**，超时 15s） |\n| `net.fetch` | `net:fetch` | `{ method?, url, headers?, body?, followRedirects?, responseType?, maxBytes?, timeoutMs?, allowPartial? }` | 文本模式：`{ status, headers, body }`；二进制模式：`{ status, headers, body: \"\", bodyBase64, bytesRead, truncated }` |\n\n`net.fetch` 细节：\n\n- `method`：`GET`（默认）/`POST`/`PUT`/`DELETE`，其它抛 `invalid_method`。\n- `headers`：对象。`Host`、`Content-Length`、`Transfer-Encoding`、`Connection` 会被忽略。\n- `body`：非 GET 时作为请求体（字符串或可序列化对象）。\n- `followRedirects`：默认 `true`；最多 **5 跳**，**每一跳**目标主机也须命中 `allowedHosts`；跨主机或端口跳转会剥离 `Authorization` / `Cookie` / `Proxy-Authorization`；`303` 及 POST 的 `301/302` 改为 GET。\n- `responseType`：`\"text\"`（默认，上限 2 MB）或 `\"base64\"`（有界二进制读取，支持自定义 `maxBytes`）。\n- `maxBytes`：仅 `base64` 模式生效，默认 `2 MB`，范围 `1..4 MB`（`4194304` 字节）。\n- `timeoutMs`：默认 `10000`，夹取至 `500..15000` ms。\n- `allowPartial`：默认 `false`（超限抛 `response_too_large`，超时抛 `network_error`）；仅 `true` 且已读到数据时允许返回 `{ ..., truncated: true }`。响应恰好等于 `maxBytes` 时 `truncated` 为 `false`。\n- 返回的 `headers` 键为小写，值为字符串数组。"
      },
      {
        "title": "认证",
        "body": "| 方法 | 权限 | 参数 | 返回 |\n|---|---|---|---|\n| `auth.exchangeSso` | `auth:sso` | `{ authorizeUrl, callbackPrefix }` | `{ matched, callbackUrl, needsWebAuth, reason }` |\n| `web.openAuthFlow` | `web:auth` | `{ url, callbackPrefix, title? }` | `{ callbackUrl }`（用户取消时为 `null`） |\n\n- `authorizeUrl` / `url` 的主机必须是 `usst.edu.cn` 域名（含子域）**或**命中 `allowedHosts`；`callbackPrefix` 必须是 HTTPS 且主机命中 `allowedHosts`。\n- `auth.exchangeSso` 借用本机统一身份认证状态换票回调，**绝不暴露密码、TGT 或宿主 Cookie**。`needsWebAuth: true` 时应改用 `web.openAuthFlow`。\n- `web.openAuthFlow` 弹出隔离内置网页完成授权（如 OAuth PKCE），**仅可在前台可见时调用**（`ui` 端，或 native 模式且界面可见的 worker），否则抛 `ui_required` / `ui_inactive`。"
      },
      {
        "title": "数据（只读脱敏域）",
        "body": "| 方法 | 权限 | 参数 | 返回说明 |\n|---|---|---|---|\n| `data.profile` | `data:profile` | — | `{ loggedIn, studentId }` |\n| `data.calendar` | `data:calendar` | — | `{ academicYear, currentWeek, periods, term, vacation }`（v10 新增 13 节 `periods`） |\n| `data.places` | `data:places` | `{ query?, limit? }` | `{ total, items: [{ name, x, y }] }`（`limit` 默认 100，范围 `1..250`） |\n| `data.notices` | `data:notices` | `{ query?, kind?, offset?, limit? }` | `{ total, updatedAt, items: [{ title, dept, kind, scope, date, url }] }`（`limit` 默认 20，范围 `1..50`） |\n| `data.courses` | `data:courses` | `{ syncIfMissing?, forceSync?, includeHistory? }` | 当前学期课表；`includeHistory: true` 额外要求高敏权限 `data:courseHistory` |\n| `data.schedule` | `data:schedule` | `{ syncIfMissing? }` | **Host API v10+**。当前学期统一日程（课表 + 教务考试 + 未完成作业 DDL，含 `rrule` 与 `summary.contentHash`） |\n\n**`data.calendar` 返回示例（v10 含 `periods`）**\n\n```jsonc\n{\n  \"academicYear\": \"2026-2027\",\n  \"currentWeek\": 12,\n  \"periods\": [\n    { \"period\": 1, \"start\": \"08:00\", \"end\": \"08:40\" },\n    { \"period\": 2, \"start\": \"08:45\", \"end\": \"09:25\" }\n    // 共 13 节（上午 1-5，下午 6-10，晚上 11-13）\n  ],\n  \"term\": {\n    \"id\": \"2026-2027-1\",\n    \"label\": \"2026-2027学年第一学期\",\n    \"startDate\": \"2026-09-07T00:00:00.000\",\n    \"endDate\": \"2027-01-17T00:00:00.000\",\n    \"weeks\": 19\n  },\n  \"vacation\": null\n}\n```\n\n**`data.courses` 返回示例**\n\n```jsonc\n{\n  \"loggedIn\": true,\n  \"studentId\": \"\",             // 未声明 data:profile 时为空字符串\n  \"enrolled\": {                // 无缓存时为 null\n    \"termLabel\": \"2026-2027-1\",\n    \"courses\": [\n      {\n        \"name\": \"\", \"teacher\": \"\", \"courseCode\": \"\", \"courseKind\": \"\", \"credit\": 2.0,\n        \"room\": \"\", \"day\": 0, \"start\": 0, \"span\": 2, \"weeks\": [1, 2], \"weeksText\": \"1-16周\"\n      }\n    ]\n  },\n  \"grades\": []                 // 默认为空；传 includeHistory: true 且获授权 data:courseHistory 时返回已修课程目录（不含分数/GPA）\n}\n```\n\n**`data.schedule` 返回示例（Host API v10+）**\n\n```jsonc\n{\n  \"loggedIn\": true,\n  \"generatedAt\": \"2026-12-30T10:00:00.000\",\n  \"term\": {\n    \"id\": \"2026-2027-1\",\n    \"label\": \"2026-2027学年第一学期\",\n    \"startDate\": \"2026-09-07T00:00:00.000\",\n    \"endDate\": \"2027-01-17T00:00:00.000\",\n    \"weeks\": 19\n  },\n  \"periods\": [ { \"period\": 1, \"start\": \"08:00\", \"end\": \"08:40\" } /* 共 13 节 */ ],\n  \"summary\": {\n    \"courseCount\": 12,\n    \"examCount\": 4,\n    \"deadlineCount\": 3,\n    \"eventCount\": 19,\n    \"contentHash\": \"sha256-hex...\"  // 确定性内容哈希，用于跳过无变更同步\n  },\n  \"events\": [\n    {\n      \"uid\": \"litang-course-2026-2027-1-a1b2c3d4e5f6-r1i1c16@litang.local\",\n      \"kind\": \"course\",             // \"course\" | \"exam\" | \"deadline\"\n      \"title\": \"高等数学\",\n      \"start\": \"2026-09-07T08:00:00.000\",\n      \"end\": \"2026-09-07T09:25:00.000\",\n      \"location\": \"一教101\",\n      \"description\": \"授课教师：…\\n周次：1-16周\\n节次：第1-2节\",\n      \"reminderMinutes\": [15],\n      \"allDay\": false,\n      \"rrule\": \"FREQ=WEEKLY;COUNT=16\"  // 可选：不含 RRULE: 前缀，等差周次自动压缩为 WEEKLY / INTERVAL=2\n    }\n  ]\n}\n```\n\n- `data.schedule` 仅读取脱敏日程（不含成绩分数、密码或会话凭据），`syncIfMissing: true` 在缺课表缓存时尝试补拉。\n- 课程等差教学周（每周 `INTERVAL=1`、单/双周 `INTERVAL=2`）自动压缩为 `rrule`，大幅减少云端日历 API 写入次数；单周事件省略 `rrule`。\n- 「今日」页右上角「导出日程」弹窗会自动列出所有**已启用、非主题且声明 `data:schedule` 权限**的扩展（标题为「日历同步扩展」），方便用户一键跳转至插件主界面。"
      },
      {
        "title": "存储",
        "body": "需要 `storage` 权限。数据按插件 ID 隔离。值是任意 JSON 可序列化对象。\n\n| 方法 | 参数 | 返回 |\n|---|---|---|\n| `storage.get` | `{ key, accountScoped?, secure? }` | 值或 `null` |\n| `storage.set` | `{ key, value, accountScoped?, secure? }` | `true` |\n| `storage.remove` | `{ key, accountScoped?, secure? }` | `true` |\n| `storage.clear` | `{ accountScopedOnly? }` | `true`（`accountScopedOnly` 为 true 时只清账号桶；否则清空全部，含加密存储） |\n\n- **`accountScoped: true`**：存入「账号桶」。用户**明确登出或切换账号**时自动清空所有插件的账号桶（并推送 `account` 事件，`cleared: true`）。临时掉线不会清理。\n- **`secure: true`**：改用系统加密存储（Keystore/Keychain）。\n- **敏感键名自动加密**：键名匹配 `cookie|session|token|auth|secret|credential|jwt|password|ticket`（不区分大小写）时强制走加密存储并删除同名明文键。\n- 卸载插件会清空其全部存储。"
      },
      {
        "title": "通知与定位",
        "body": "| 方法 | 权限 | 参数 | 返回 |\n|---|---|---|---|\n| `notify.show` | `notify` | `{ tag?, title?, body? }` | `true` |\n| `notify.cancelAll` | `notify` | — | `true` |\n| `location.getCurrent` | `location` | `{ prompt? }` | 见下 |\n\n- `notify.show`：使用独立通知通道 `litang_extensions`，同 `tag` 覆盖，停用/卸载时自动取消。\n- `location.getCurrent`：`worker` 里建议传 `prompt: false`。\n\n```jsonc\n// 成功\n{ \"ok\": true, \"latitude\": 31.2, \"longitude\": 121.5, \"accuracy\": 12.3, \"timestamp\": \"2026-…\" }\n// 失败（不抛异常）\n{ \"ok\": false, \"failure\": \"permissionDenied\", \"message\": \"定位失败\" }\n```"
      },
      {
        "title": "扫码、浏览器与定时器",
        "body": "| 方法 | 权限 / 限制 | 参数 | 返回 |\n|---|---|---|---|\n| `scanner.scanQr` | `scanner`，仅移动端 `ui` 端 | — | 扫到的原始文本，用户取消为 `null` |\n| `browser.open` | `browser:open`，需前台可见 | `{ url, title?, external? }` | `true`（HTTPS，不要求在 `allowedHosts` 内） |\n| `timer.set` | 仅 `worker` 端 | `{ intervalSeconds }` | 夹取至 **5~3600** 秒后的值 |\n| `timer.clear` | 仅 `worker` 端 | — | `true` |\n\n- 每个插件只有一个定时器，再次 `set` 会替换；App 进后台暂停，回前台恢复；不跨 worker 重启保留。"
      },
      {
        "title": "原生界面（仅 worker，且需 `uiMode: \"native\"`）",
        "body": "| 方法 | 参数 | 说明 |\n|---|---|---|\n| `ui.render` | `{ slot?, page }` | 渲染主视图（缺省 `main`）或已声明卡片槽（否则 `slot_denied`）。 |\n| `ui.openDetail` | `{ detail }` | 推入原生二级详情页。 |\n| `ui.closeDetail` | — | 关闭详情页。 |\n| `ui.openSheet` | `{ sheet }` | 弹出原生半屏浮层。 |\n| `ui.closeSheet` | — | 关闭浮层。 |\n| `ui.openMain` | — | 由卡片槽触发，打开本插件主视图页。 |\n| `ui.openWebPage` | `{ title? }` | 推入插件自带 `uiHtml` 的沙箱网页二级页。无 `uiHtml` → `web_ui_missing`。 |\n| `ui.closeWebPage` | — | 关闭该二级页。 |\n| `ui.confirm` | `{ title?, message?, confirmLabel?, cancelLabel?, tone? }` | 居中确认弹窗，返回 `{ confirmed: boolean }`。需前台可见。 |"
      },
      {
        "title": "宿主推送事件",
        "body": "用 `B.on(name, fn)` 订阅：\n\n| 事件 | 载荷 | 接收端 | 说明 |\n|---|---|---|---|\n| `lifecycle` | `{ state: 'resumed' ¦ 'paused' }` | worker | App 前后台切换及 worker 加载完成时派发。 |\n| `tick` | `{ now: ISO8601 }` | worker | `timer.set` 到点，仅前台推送。 |\n| `account` | `{ loggedIn, studentId, cleared? }` | worker, ui | 登录态或账号变化。`studentId` 需 `data:profile`；`cleared: true` 时请清内存账号缓存。 |\n| `schedule.updated` | `{ reason, timestamp }` | worker, ui | **Host API v10+**。课表（`courses`）、考试（`exams`）、一网畅学待办（`todos`）、学习通作业（`works`）或校历（`calendar`）更新时（防抖 3 秒），向已启用且声明 **`data:schedule`** 的扩展派发，配合 `data.schedule` 与 `summary.contentHash` 实现静默增量同步。 |\n| `theme` | `{ dark, palette }` | ui | 打开 `ui.html` 和深浅色切换时下发。仅 webview 模式使用。 |\n| `bus` | `{ from: 'ui' ¦ 'worker', channel, payload }` | worker, ui | 同插件另一端 `bus.post` 的消息。 |\n| `ui.mount` | `{ slot, widthClass: 'compact' ¦ 'wide' }` | worker | 原生视图首次显示或恢复可见。收到后应推一次最新 `ui.render`。 |\n| `ui.unmount` | `{ slot }` | worker | 视图或用户侧关闭 `'sheet'` / `'detail'`。 |\n| `ui.action` | `{ actionId, slot?, value?, payload? }` | worker | 用户交互事件（含来源 `slot`）。 |\n| `ui.queryChanged` | `{ fieldId, query, slot? }` | worker | 搜索框/输入变化，150 ms 防抖（含来源 `slot`）。 |\n| `ui.refresh` | `{ slot }` | worker | 宿主页面下拉刷新时向挂载在该卡片槽的扩展发出。 |"
      }
    ]
  },
  {
    "id": "native-ui",
    "label": "原生声明式 UI",
    "title": "原生声明式 UI",
    "desc": "设置 uiMode 为 native，让 worker 管理状态，由宿主原生组件渲染界面。",
    "sections": [
      {
        "title": "架构与工作流",
        "body": "```text\nworker ──ui.render(page)──▶ 宿主校验/解析 ──▶ Flutter 原生渲染\n   ▲                                                │\n   └─ ui.action / ui.queryChanged / ui.mount (+slot) ┘\n```\n\n- **零 PlatformView 主界面**：业务运行于无头 `worker`，UI 由 Flutter 原生组件渲染。\n- **单向数据流**：状态变化时整页重发 `ui.render`，宿主保留滚动位置与输入焦点。\n- **多槽位防重入**：动作与输入事件均携带来源 `slot`；导航类请求由宿主代际控制避免重复入栈。\n- **宽容解析**：未知 `type` 或缺必填字段的子项会被静默跳过；超过数量上限的项被截断；仅整包超限（512 KB）时返回 `payload_too_large`。"
      },
      {
        "title": "页面模型 `page` 与显示配置",
        "body": "```jsonc\n{\n  \"title\": \"页面标题\",\n  \"headerActions\": [ { \"id\": \"refresh\", \"icon\": \"refresh\", \"tooltip\": \"刷新\" } ], // ≤4\n  \"segmented\": { \"id\": \"tab\", \"selected\": \"a\", \"expanded\": true, \"options\": [...] },\n  \"searchBar\": { \"id\": \"search\", \"placeholder\": \"搜索…\", \"value\": \"\" },\n  \"filterBar\": { \"equalWidth\": true, \"controls\": [ /* ≤16 */ ], \"resetActionId\": \"reset\" },\n  \"refreshable\": true,\n  \"refreshActionId\": \"refresh\",\n  \"loading\": false,\n  \"loadingText\": \"加载中…\",\n  \"error\": null,\n  \"retryActionId\": \"retry\",\n  \"display\": { \"brightness\": \"auto\" },   // \"auto\" | \"high\"（替代旧 keepBright）\n  \"blocks\": [ /* 积木，≤ 200 */ ],\n  \"footer\": { \"label\": \"加载更多\", \"actionId\": \"load_more\", \"loading\": false, \"disabled\": false }\n}\n```\n\n`display: { brightness: \"high\" }` 在 `page` / `detail` / `sheet` 上均受支持：前台可见时自动提亮屏幕，关闭或切后台自动恢复（适合展示二维码）。"
      },
      {
        "title": "积木清单（`blocks[]`）",
        "body": "所有 `tone` 取值：`neutral` / `accent` / `success` / `warning` / `danger` / `info`。\n\n| `type` | 必填 | 主要字段 | 用途 |\n|---|---|---|---|\n| `status_card` | `title` | `subtitle`, `tone`, `icon`, `badge`, `tags[]`, `metrics[]`(≤4), `primaryAction`, `cardActionId`, `cardActionPayload`, `highlight`, `actions[]`(≤4) | 精简状态摘要卡 |\n| `panel` | `children` / `highlight` / `actions` 至少其一 | `title`, `subtitle`, `icon`, `tone`, `badge`, `headerAction`, `highlight`, `actions[]`(≤4), `children[]`(≤16，**禁止嵌套 `panel`**) | 通用复合容器卡，组合表单/列表/高亮区 |\n| `section_header` | `title` | `trailingText`, `prominent`（或 `style:\"section\"`） | 分组标题 |\n| `section_group` | `items`(≥1) | `switch` / `select` / `action` / `kv` | 设置式列表 |\n| `chips_card` | `actionId`, `options`(≥1) | `title`, `selected`, `note`, `disabled` | 互斥 Chip 组 |\n| `item_card` | `title` | `id`, `subtitle`, `badge`, `badgeTone`, `tags[]`, `meta`, `footnote`, `trailingIcon`, `trailingTone`, `highlighted`, `actionId`, `payload` | 通用列表条目卡 |\n| `article_card` | — | `title`, `badge`, `badgeTone`, `meta`, `tags[]`, `body` | 通用正文段落卡 |\n| `banner` | `message` | `title`, `tone`(默认 `info`), `action` | 语义提示条 |\n| `mono_box` | — | `title`, `subtitle`, `lines[]`(≤200), `emptyText`(默认「暂无内容」), `actions[]`(≤4) | 通用等宽文本块 |\n| `metric_grid` | `items`(≥1, ≤12) | `title`, `columns`(2~4，窄屏/大字号自动降列) | 自适应指标网格 |\n| `progress_card` | `title` | `subtitle`, `value`(`0.0..1.0`), `valueLabel`, `tone`, `footnote` | 进度卡片 |\n| `button_row` | `buttons`(1~6) | `{ id, label, tone, icon, disabled, loading, payload }` | 横排按钮组 |\n| `empty_state` | `title` | `subtitle`, `icon`, `action` | 空状态引导 |\n| `text_field` | `id` | `label`, `placeholder`, `value`, `maxLines`(1~6), `autofocus`, `style`(`\"search\"`), `trailingAction`, `trailingActive` | 文本/搜索输入（防抖经 `ui.queryChanged` 上报） |\n| `image` | `dataUri` 或 `asset` | `caption`, `size`(64~320), `fullWidth`, `aspectRatio`(0.25~4.0), `fit`, `background`(`\"auto\"¦\"light\"¦\"dark\"`), `actionId`, `tooltip`, `payload` | 图片（Base64 Data URI 或 v9+ ZIP 包内相对路径 `asset`） |\n\n> **v8+ 变更提醒**：`grid_map` 已移除（复杂二维画布请用 `ui.openWebPage` + `uiHtml`）；旧名称 `feed_card` → `item_card`、`review_card` → `article_card`、`log_box` → `mono_box`、`image.lightCanvas` → `image.background`、`keepBright` → `display.brightness`。"
      },
      {
        "title": "交互事件",
        "body": "所有交互统一以 `ui.action { actionId, slot?, value?, payload? }` 到达 worker：\n\n| 触发源 | `actionId` | `value` | `payload` |\n|---|---|---|---|\n| 按钮/顶栏/卡内按钮/banner·empty_state 动作 | 动作 `id` | — | 动作 `payload` |\n| `status_card.cardActionId` / `image.actionId` | 对应 `id` | — | 对应 `payload` |\n| `item_card` | `actionId` | 卡片 `id` | `payload`（缺省 `{ id }`） |\n| `segmented` / `filterBar.select` / `chips_card` | 控件 `id` | 选中的 `option.value` | — |\n| `filterBar.chip` | `control.id` | 取反后的布尔值 | — |\n| `section_group`（`switch` / `select` / `action`） | 项 `id` | 新布尔值 / 选项值 / — | 项 `payload` |\n| 下拉刷新 / 页脚 / 错误态重试 | 对应 `actionId` | — | — |\n\n`ui.queryChanged { fieldId, query, slot? }`：由 `searchBar` 或 `text_field` 输入触发，宿主持有控制器并做 150 ms 防抖。"
      },
      {
        "title": "详情页 `detail` 与浮层 `sheet`",
        "body": "**`ui.openDetail({ detail })`**\n\n```jsonc\n{\n  \"id\": \"optional\", \"title\": \"详情\",\n  \"headerActions\": [], \"segmented\": {}, \"searchBar\": {}, \"filterBar\": {},\n  \"loading\": false, \"error\": null, \"retryActionId\": \"retry\",\n  \"display\": { \"brightness\": \"auto\" },\n  \"blocks\": [],\n  \"bottomActions\": [] // ≤4\n}\n```\n\n自动支持返回键、桌面端 `Esc` / `Alt+Left` / 鼠标侧键。详情页打开期间再次调用 `ui.openDetail` 会更新当前内容而不重复入栈。\n\n**`ui.openSheet({ sheet })`**\n\n```jsonc\n{\n  \"id\": \"optional\", \"title\": \"操作\",\n  \"searchBar\": {}, \"segmented\": {},\n  \"notice\": { \"message\": \"提示\", \"tone\": \"info\", \"title\": \"\", \"action\": {} },\n  \"loading\": false, \"loadingText\": \"\",\n  \"display\": { \"brightness\": \"auto\" },\n  \"blocks\": [],\n  \"footerActions\": [] // ≤4\n}\n```\n\n用户关闭浮层或详情页后，worker 收到 `ui.unmount { slot: 'sheet' ¦ 'detail' }`。"
      },
      {
        "title": "统一图标白名单（kExtAllowedIcons）",
        "body": "导航槽位、插件 `icon` 与原生 UI 积木共用同一张白名单（未知名称在积木中回退为 `extension`，在清单中校验失败）：\n\n- **导航与结构**：`home` `dashboard` `apps` `widgets` `layers` `explore` `list` `grid_view` `menu` `more_horiz` `arrow_forward` `open_in_new` `extension`\n- **常见动作**：`add` `edit` `delete` `search` `filter` `sort` `refresh` `sync` `check` `close` `copy` `share` `download` `upload` `send` `play` `pause` `restart` `tune` `settings`\n- **时间与日程**：`calendar` `event` `today` `schedule` `timer` `alarm` `history`\n- **校园与学习**：`school` `book` `article` `local_library` `assignment` `calculate` `science` `translate` `rate_review`\n- **生活与设施**：`restaurant` `coffee` `storefront` `shopping_bag` `wallet` `credit_card` `receipt` `event_seat` `building` `wifi` `bolt`\n- **通信与互动**：`forum` `chat` `mail` `phone` `notifications` `person` `group` `bookmark` `bookmark_outline` `star` `star_outline` `favorite` `favorite_border` `thumb_up`\n- **文档、媒体与工具**：`description` `folder` `link` `tag` `label` `code` `terminal` `palette` `brush` `sparkles` `qr_code` `photo` `videocam` `music_note` `cloud` `wb_sunny`\n- **位置与出行**：`map` `location` `pin` `radar` `directions_bus` `directions_walk`\n- **状态与安全**：`info` `warning` `help` `feedback` `bug_report` `visibility` `lock` `key` `shield` `logout` `trending_up` `analytics`"
      },
      {
        "title": "大屏与桌面适配",
        "body": "可用宽度 ≥ 720 dp 时，原生页面与详情页的主体自动居中，最大宽度为 840 dp。`ui.openSheet` 在同一断点改为 520 dp 宽的居中弹窗。`metric_grid` 在窄屏或大字号下自动降列。"
      }
    ]
  },
  {
    "id": "slots-theme",
    "label": "挂载点与主题",
    "title": "挂载点与主题皮肤",
    "desc": "接管导航、嵌入信息卡片、联动导出弹窗，或为整个应用提供配色。",
    "sections": [
      {
        "title": "导航槽位 navSlot",
        "body": "```json\n{ \"navSlot\": { \"slot\": \"nav.slot3\", \"label\": \"社区\", \"icon\": \"explore\" } }\n```\n\n| `slot` | 效果 |\n|---|---|\n| `nav.slot3` | 接管主导航第 4 格（默认是「地图」）。 |\n| `nav.reselect.home` | 已处于「首页」Tab 时再次点击触发本扩展。 |\n| `nav.reselect.life` | 已处于「校园」Tab 时再次点击触发本扩展。 |\n| `nav.reselect.today` | 已处于「今日」Tab 时再次点击触发本扩展（替代旧 `nav.todayAction`）。 |\n| `nav.reselect.profile` | 已处于「我的」Tab 时再次点击触发本扩展。 |\n\n- `label`：1~8 个字符。\n- `icon`：统一使用 `kExtAllowedIcons` 白名单（省略时默认 `extension`）。\n- 插件必须**已启用且有界面**（`native` 需 `workerHtml`；`webview` 需 `uiHtml`）才生效。\n- 同一槽位按安装顺序取第一个已启用的扩展。"
      },
      {
        "title": "嵌入式卡片槽 cardSlots",
        "body": "```json\n{ \"cardSlots\": [\"life.top\"] }\n```\n\n| 槽位 | 位置 |\n|---|---|\n| `home.top` | 「首页」通知列表顶部 |\n| `life.top` | 「校园」服务页顶部 |\n| `life.bottom` | 「校园」服务页底部 |\n| `profile.cards` | 「我的」页 |\n\n用法：\n\n```js\nawait B.call('ui.render', { slot: 'life.top', page: { blocks: [ /* 常用 progress_card / metric_grid / status_card */ ] } });\n// 用户点击卡片后，在 ui.action 里打开主视图\nawait B.call('ui.openMain');\n```\n\n- 仅限 `uiMode: \"native\"`，且只能渲染到 manifest 已声明的槽位，否则 `slot_denied`。\n- 无启用插件时零高度零开销；宿主下拉刷新会发送 `ui.refresh { slot }`。\n- 卡片槽嵌在宿主列表内，无独立顶栏，请将内容放在 `blocks` 中（标题用 `section_header`）。"
      },
      {
        "title": "日程导出弹窗联动（v10+）",
        "body": "声明了 `data:schedule` 权限的**已启用、非主题**扩展（无论是 `native` 还是 `webview` 模式），会自动出现在「今日」页右上角「导出日程」弹窗的**「日历同步扩展」**分组中，用户可从导出入口直达你的插件界面。\n\n配合 `schedule.updated` 事件与 `data.schedule` 返回的 `summary.contentHash` / `events[].uid` / `events[].rrule`，即可实现完整的云端日历幂等静默同步（参考 `tools/plugin/examples/calendar-sync/`）。"
      },
      {
        "title": "主题配置 theme.json",
        "body": "在 `manifest.json` 中设置 `minHostApi: 8`、`uiMode: \"theme\"` 和 `theme: \"theme.json\"`。主题包只包含声明式配置，零权限、零脚本、零 WebView。\n\n`theme.json` 顶层包含 `displayName`（≤32 字）、`style`、`previewSwatches`（≤8）、`light` 和 `dark`。颜色支持 `#RRGGBB` 与 `#AARRGGBB`。\n\n| 字段 | 规则 |\n|---|---|\n| `displayName` | 可选，最多 32 字 |\n| `style` | 布尔开关默认均为 `true`：`usesMultiAccent`、`cardBordered`、`navPillIndicator`、`searchFilled` |\n| `previewSwatches` | 最多 8 个预览色值 |\n| `light` / `dark` | 至少一侧提供有效配色（`palette`、`noticeKind`、`roleAccents`、`coursePalettes`） |"
      },
      {
        "title": "明暗色板字段",
        "body": "以下字段分别位于 `light` 和 `dark` 对象中。\n\n| 字段 | 结构与限制 |\n|---|---|\n| `palette` | 颜色键值对象。省略时也可在当前层直接写颜色键。 |\n| `noticeKind` | 通知类别名到颜色的映射，最多 32 项 |\n| `roleAccents` | 角色名到 `{ fg, bg, border? }` 的映射（`border` 默认取前景色 28% 不透明度） |\n| `coursePalettes` | 最多 32 个对象，每个均需 `bg`、`border`、`text`、`subText`、`accent` |\n\n**palette 可用键**\n\n`usstRed` `usstRedText` `bg` `card` `textPrimary` `textSecondary` `textMuted` `border` `borderStrong` `divider` `surfaceMuted` `surfaceSubtle` `surfaceFaint` `redTint` `redTintBg` `redWash` `fill` `label` `iconMuted` `scrim` `pressOverlay` `shadow` `segmentSelected` `hud` `success` `successText` `successBg` `successFaint` `successBorder` `successBorderSoft` `warning` `warningText` `warningBg` `warningFaint` `warningBorder` `danger` `dangerBg` `dangerBorder` `info` `infoBg` `star` `mapAccent`\n\n**roleAccents / icon.role 角色名**\n\n`navNotice` `navLife` `navToday` `navMap` `navProfile` `space` `classroom` `rollcall` `exam` `todo` `course` `dorm` `grades` `academic` `rank` `sport` `xuegong` `jwgl` `scheduleToday`"
      },
      {
        "title": "Catppuccin 示例",
        "body": "下载 `schemaVersion: 2` 版 Catppuccin 示例包，可直接导入理堂或拖入在线打包器查看完整配置。",
        "action": "cat"
      }
    ]
  },
  {
    "id": "reference",
    "label": "调试与参考",
    "title": "调试与最佳实践",
    "desc": "定位调用失败的原因，检查体积、协议与界面上限。",
    "sections": [
      {
        "title": "调试与测试",
        "body": "- **单文件快速迭代**：改代码 → 提版本 → 在线打包器或 `pack.mjs` 打包 → 重新导入。\n- **多文件 ZIP 打包校验**：`node tools/plugin/pack.mjs --manifest <path> --out <out.ltplug>` 会执行与宿主一致的权限、域名、图标、路径与体积校验。\n- **看日志**：宿主日志前缀为 `[ext]` / `[ext.bridge]`。为避免泄露，Bridge 对底层异常仅记录类型。\n- **JS 报错**：worker 里未捕获的异常不会弹给用户。请统一 `try/catch` 并通过 `banner` / `mono_box` / `toast.show` 反馈。"
      },
      {
        "title": "错误码",
        "body": "Bridge 失败统一返回 `{ ok:false, code, error }`；SDK 将其转为抛出的 `Error`（`err.code`、`err.message`）。\n\n| `code` | 含义 |\n|---|---|\n| `permission_denied` | 未声明所需权限，或高敏权限尚未在扩展详情中开启 |\n| `invalid_args` | 参数缺失或非法（如 `key`、`channel`、`intervalSeconds`、`responseType`、非法 `assets.list` 前缀） |\n| `unknown_method` | 方法名不存在 |\n| `host_denied` | 域名未命中 `allowedHosts`（含重定向目标） |\n| `invalid_url` | 不是合法 HTTPS 链接，或带 userInfo |\n| `invalid_method` | `net.fetch` 不支持的 HTTP 方法 |\n| `too_many_redirects` | 重定向超过 5 跳 |\n| `response_too_large` | 响应超过上限（文本 2 MB；`base64` 模式超过 `maxBytes` 且 `allowPartial` 为 `false`） |\n| `ui_required` | 该能力只能在 `ui` 端（或前台可见的 native 界面）调用 |\n| `ui_inactive` | native 界面当前不在前台 |\n| `worker_required` | 该能力只能在 `worker` 端调用 |\n| `native_ui_required` | 插件未启用 `uiMode: \"native\"` |\n| `slot_denied` | `ui.render` 的槽位未在 `cardSlots` 声明 |\n| `web_ui_missing` | 调用 `ui.openWebPage` 但没有 `uiHtml` |\n| `payload_too_large` | `ui.*` 载荷超过 512 KB |\n| `unsupported_platform` | 当前平台不支持（如桌面端扫码） |\n| `unavailable` | 当前上下文不支持该操作 |\n| `auth_required` | 宿主登录态失效，需回到「我的」重新登录 |\n| `network_error` | 网络超时或连接失败 |\n| `parse_error` | 返回数据格式异常 |\n| `server_error` | 服务端错误 |\n| `internal_error` | 其它内部错误 |"
      },
      {
        "title": "限制常量",
        "body": "| 项 | 值 |\n|---|---|\n| `schemaVersion` / `kExtHostApiVersion` | `2` / `10` |\n| 单文件 JSON `.ltplug` 体积 | 2 MB |\n| ZIP 归档 `.ltplug` 体积 | 64 MB |\n| ZIP 解压后总体积 | 128 MB |\n| ZIP 最大文件条目数 | 4000 |\n| ZIP 单个文本入口文件 | 4 MB |\n| 插件图标文件（PNG/WebP） / Data URI | 64 KB / 96 KB |\n| `net.publicGet` / `net.fetch` 文本响应体 | 2 MB |\n| `net.fetch` `base64` `maxBytes` | 1 B ~ 4 MB（默认 2 MB） |\n| `net.fetch` `timeoutMs` | 500 ~ 15000 ms（默认 10000 ms） |\n| 重定向跳数 | 5 |\n| 单次 `ui.*` 载荷 | 512 KB |\n| 单页 `blocks` | 200 |\n| `panel.children` | 16（禁嵌套） |\n| `metric_grid.items` | 12（`columns`: 2~4） |\n| `tags`（每项） | 12 |\n| `options`（每组） | 200 |\n| `mono_box.lines` | 200 |\n| `filterBar.controls` | 16 |\n| `headerActions` / `status_card.actions` / `panel.actions` / `mono_box.actions` / `bottomActions` / `footerActions` | 4 |\n| `button_row.buttons` | 6 |\n| `status_card.metrics` | 4 |\n| `text_field.maxLines` | 1~6 |\n| `image.size` | 64~320 |\n| `timer.set` 间隔 | 5~3600 秒 |\n| `data.places.limit` / `data.notices.limit` | 1~250 / 1~50 |\n| `assets.list.limit` | 1~4000（默认 500） |\n| 搜索输入防抖 | 150 ms |\n| `schedule.updated` 派发防抖 | 3000 ms |\n| 导航槽位名称长度 | 1~8 字符 |\n| `theme.displayName` / `previewSwatches` / `noticeKind` / `coursePalettes` | 32 字 / 8 / 32 / 32 |"
      },
      {
        "title": "四级反馈",
        "body": "| 场景 | 做法 |\n|---|---|\n| 一句话轻提示（「已复制」） | `toast.show` |\n| **整页无数据且加载失败** | `ui.render({ page: { error: '…', retryActionId: 'retry' } })`，宿主渲染错误态 + 重试按钮 |\n| 已有数据/局部失败/提醒 | `banner`（`tone: 'warning'` / `'danger'`），保留已有列表 |\n| 后台轮询/自动任务异常 | 写入 `mono_box` 精简原因；仅在需要用户介入时 `notify.show` |\n\n铁律：**取不到数据绝不能显示成「没有数据」**。向用户展示的文案要过滤技术堆栈，给出可执行的下一步。"
      },
      {
        "title": "上线自检",
        "body": "- 使用 `schemaVersion: 2`，按实际用到的最高能力设置 `minHostApi`（ZIP 归档 ≥ `9`，`data:schedule` / `schedule.updated` / `data.calendar.periods` 设 `10`）。\n- 每次 `B.call` 都 `try/catch`，按 `err.code` 分支处理未授权或撤销高敏权限的情形。\n- `ui.mount` 与 `ui.action` 处理后及时重新 `ui.render`；多槽位扩展注意区分 `slot`。\n- 读取学号前声明 `data:profile`；读取已修课程目录前声明 `data:courseHistory` 并传 `includeHistory: true`。\n- 日程同步扩展使用 `data:schedule` + `schedule.updated`，利用 `summary.contentHash` 跳过无变更同步、利用 `uid` 与 `rrule` 幂等增删改。\n- 学生相关缓存用 `accountScoped: true`；监听 `account` 事件，`cleared: true` 时清内存。\n- 周期任务用 `timer.set`，不用 `setInterval`；敏感凭据存 `storage`（`secure: true`）。\n- `allowedHosts` 仅列必要域名（或后缀 ≥ 3 段的安全通配符），包含重定向目标域名。\n- 不要在原生 UI 描述中传颜色/字号，也不要使用已移除的 `grid_map` 或 `registerHook`。"
      }
    ]
  }
];
