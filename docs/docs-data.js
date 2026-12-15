window.LitangDocs = [
  {
    "id": "overview",
    "label": "开发概览",
    "title": "外置扩展开发指南",
    "desc": "用 JavaScript 或 JSON 为理堂添加原生界面、主题皮肤与沙箱网页。",
    "sections": [
      {
        "title": "选择扩展模式",
        "body": "每个扩展都打包为一个 .ltplug 文件。根据你要实现的功能，选择一种起始模板。",
        "action": "modes"
      },
      {
        "title": "沙箱与安全边界",
        "body": "- **没有任何直连网络能力**。CSP 为 `connect-src 'none'`，`fetch` / `XHR` / `WebSocket` / 外链脚本 / 外链图片都会失败，页面跳转被拦截。联网只能走 `net.publicGet` / `net.fetch`，且只能访问你在 `allowedHosts` 里声明的 **HTTPS** 域名。\n- **拿不到用户凭据**。看不到教务密码、CAS TGT、宿主 Cookie。需要登录态时用 `auth.exchangeSso` 换取票据回调。\n- **原生 UI 禁止自定义视觉**。原生 UI 禁止传颜色、字号、边距，只能选语义 `tone`、白名单图标和固定积木。没有 `Row` / `Column` / `Stack` 等自由布局。若需整体换肤，请使用 `uiMode: \"theme\"`。\n- **UI 描述有体积上限**：单次 `ui.*` 载荷序列化后 ≤ 512 KB，单页 `blocks` ≤ 200。\n- **包体 ≤ 2 MB**（整个文件的 UTF-8 字节数）。"
      },
      {
        "title": "导入与高敏权限",
        "body": "支持导入无签名 `.ltplug` 信封或纯载荷 JSON，也兼容读取旧版已签名 `.ltplug`。理堂不通过签名为扩展来源背书。\n\n安装前，确认弹窗会列出扩展声明的权限。`auth:sso`、`web:auth`、`net:fetch` 和 `location` 四项高敏权限默认关闭。用户可在弹窗中逐项开启，也可随时在扩展详情页独立开启或撤销。授权仅对当前扩展生效。",
        "action": "risk"
      },
      {
        "title": "第三方扩展免责声明",
        "body": "第三方扩展由各自作者独立开发和维护。理堂不保证其来源、功能、安全性或隐私实践，也不对使用第三方扩展造成的数据丢失、隐私泄露或其他损失承担责任。请核实来源、审查权限并自行决定是否安装。开发者应说明数据用途与保留期限，并对扩展行为负责。",
        "action": "danger"
      },
      {
        "title": "下载示例主题",
        "body": "Catppuccin 同时包含 Latte 浅色与 Mocha 深色方案。下载后可直接安装，也可拖入打包器查看完整配置。",
        "action": "cat"
      }
    ]
  },
  {
    "id": "quickstart",
    "label": "快速上手",
    "title": "5 分钟快速上手",
    "desc": "从可运行的模板出发，在手机上安装你的第一个扩展。",
    "sections": [
      {
        "title": "目录与安装",
        "body": "```text\nmy-extension/\n├─ manifest.json   扩展清单\n├─ worker.html     原生界面或后台逻辑\n├─ ui.html         沙箱网页\n└─ theme.json      主题配色\n```\n只保留所选模式需要的文件。在线打包器会将各编辑区的内容内联。点击「在打包器中打开」，修改 id 和名称，校验通过后下载，或直接复制纯 JSON。\n\n在「设置 → 扩展 → 扩展管理」导入 `.ltplug`（Android 也支持从剪贴板导入），核对权限并确认安装。新扩展默认启用，高敏权限默认关闭。"
      },
      {
        "title": "Native · 原生计数器",
        "body": "**manifest.json**\n\n```json\n{\n  \"version\": \"1.0.0\",\n  \"permissions\": [],\n  \"hooks\": [],\n  \"id\": \"com.example.counter\",\n  \"name\": \"随手计数\",\n  \"minHostApi\": 3,\n  \"uiMode\": \"native\",\n  \"worker\": \"worker.html\"\n}\n```\n\n**worker.html**\n```html\n<!doctype html>\n<html><head><meta charset=\"utf-8\"></head><body>\n<script>\nconst B = window.LitangBridge;\nlet count = 0;\nasync function render() {\n  try {\n    await B.call('ui.render', { page: {\n      title: '随手计数',\n      blocks: [{\n        type: 'status_card', title: '计数器',\n        subtitle: '当前值 ' + count, icon: 'star',\n        actions: [{ id: 'inc', label: '+1', tone: 'accent' }]\n      }]\n    } });\n  } catch (err) { console.warn(err.code); }\n}\nB.on('ui.mount', render);\nB.on('ui.action', ({ actionId }) => {\n  if (actionId === 'inc') { count++; render(); }\n});\nrender();\n</script></body></html>\n```\n\n安装后打开扩展，点「+1」查看计数变化。",
        "action": "native"
      },
      {
        "title": "Theme · 鸢尾主题",
        "body": "**manifest.json**\n\n```json\n{\n  \"version\": \"1.0.0\",\n  \"permissions\": [],\n  \"hooks\": [],\n  \"id\": \"com.example.iris\",\n  \"name\": \"鸢尾\",\n  \"minHostApi\": 5,\n  \"uiMode\": \"theme\",\n  \"theme\": \"theme.json\"\n}\n```\n\n**theme.json**\n```json\n{\n  \"displayName\": \"鸢尾\",\n  \"previewSwatches\": [\n    \"#6241B5\",\n    \"#C7B5FF\"\n  ],\n  \"light\": {\n    \"palette\": {\n      \"usstRed\": \"#6241B5\",\n      \"usstRedText\": \"#503596\",\n      \"bg\": \"#F8F6FF\"\n    }\n  },\n  \"dark\": {\n    \"palette\": {\n      \"usstRed\": \"#C7B5FF\",\n      \"usstRedText\": \"#DBCFFF\",\n      \"bg\": \"#151222\"\n    }\n  }\n}\n```\n\n在「设置 → 外观 → 界面风格」中选择鸢尾。",
        "action": "theme"
      },
      {
        "title": "WebView · 沙箱问候",
        "body": "**manifest.json**\n\n```json\n{\n  \"version\": \"1.0.0\",\n  \"permissions\": [],\n  \"hooks\": [],\n  \"id\": \"com.example.hello\",\n  \"name\": \"沙箱问候\",\n  \"minHostApi\": 1,\n  \"uiMode\": \"webview\",\n  \"ui\": \"ui.html\"\n}\n```\n\n**ui.html**\n```html\n<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<style>body { font: 16px system-ui; padding: 24px; color-scheme: light dark }</style>\n</head><body>\n<h1>你好，理堂</h1>\n<button>查看宿主版本</button><p></p>\n<script>\nconst B = window.LitangBridge;\nB.on('theme', ({ palette }) => {\n  document.body.style.background = palette.bg;\n  document.body.style.color = palette.textPrimary;\n});\ndocument.querySelector('button').onclick = async () => {\n  const out = document.querySelector('p');\n  try { out.textContent = 'Host API v' + (await B.call('host.info')).apiVersion; }\n  catch (err) { out.textContent = err.message; }\n};\n</script></body></html>\n```\n\n打开页面，点击按钮读取宿主接口版本。",
        "action": "webview"
      }
    ]
  },
  {
    "id": "manifest",
    "label": "清单与包格式",
    "title": "manifest.json 与 .ltplug",
    "desc": "区分源文件清单、内联载荷与最终分发文件。",
    "sections": [
      {
        "title": "清单字段",
        "body": "`manifest.json` 只是**打包工具的输入**；宿主读到的是打包后写入载荷（payload）的字段。区别：manifest 里的 `worker` / `ui` 是**文件路径**（相对 manifest 所在目录），打包后变为内联字符串 `workerHtml` / `uiHtml`。\n\n| 字段 | 类型 | 必填 | 说明 |\n|---|---|---|---|\n| `id` | string | 是 | 全局唯一 ID，正则 `^[a-z0-9][a-z0-9._-]{2,63}$`（小写字母/数字/`.`/`_`/`-`，3~64 位）。推荐反向域名，如 `com.example.hello`。同 ID 视为同一插件（覆盖升级）。 |\n| `name` | string | 是 | 显示名，非空。 |\n| `version` | string | 是 | 版本号，非空。支持可选 `v` 前缀、多段数字、`-prerelease` 后缀（如 `1.2.0`、`v2.0.0-beta.1`），用于判断升级/降级。 |\n| `minHostApi` | int | 否 | 所需宿主接口版本，需满足 `1 ≤ minHostApi ≤ 5`，超出当前宿主版本则拒绝安装。打包工具默认 `1`（`uiMode: \"theme\"` 时默认 `5`）——**请自行如实填写**，见下表。 |\n| `description` | string | 否 | 说明文字。 |\n| `permissions` | string[] | 否 | 权限声明，见 「沙箱与权限」。出现未知权限直接拒绝安装。`theme` 模式禁止声明。 |\n| `allowedHosts` | string[] | 否 | 网络域名白名单（**精确匹配，不支持通配符**）。每项须为合法域名：小写、至少两段，禁止 `localhost` 和 IPv4。`theme` 模式禁止声明。 |\n| `uiMode` | `\"webview\"` ¦ `\"native\"` ¦ `\"theme\"` | 否 | 默认 `webview`；`theme` 为纯声明式主题皮肤扩展。 |\n| `worker` | string | native 必填 | `worker.html` 路径，打包为 `workerHtml`。`theme` 模式禁止包含。 |\n| `ui` | string | 否 | `ui.html` 路径，打包为 `uiHtml`。`theme` 模式禁止包含。 |\n| `theme` | string ¦ object | theme 必填 | 仅 `uiMode: \"theme\"` 使用：`theme.json` 路径或内联主题配置对象，包含 `displayName?`（≤32 字符）、`style?`、`previewSwatches?`（≤8 项）、`light?` / `dark?`（含 `palette`、`noticeKind`、`roleAccents`、`coursePalettes`）。 |\n| `navSlot` | object | 否 | 接管主导航槽位，见 「导航槽位」。`theme` 模式禁止声明。 |\n| `cardSlots` | string[] | 否 | 声明要投递卡片的页面槽位，**要求 `uiMode: \"native\"`**，见 「嵌入式卡片槽」。`theme` 模式禁止声明。 |\n| `hooks` | string[] | 否 | 同步钩子名，每项匹配 `^[a-zA-Z0-9._-]{2,64}$`。公开宿主目前不挂接任何钩子，一般无需填写。`theme` 模式禁止声明。 |\n| `schemaVersion` | int | 载荷必填 | 固定为 1，打包时自动写入。 |\n| `workerHtml` / `uiHtml` | string | 按模式 | 载荷中的完整 HTML，替代源文件路径。 |"
      },
      {
        "title": "模式与字段约束",
        "body": "**交叉校验规则（任一不满足即拒绝安装）：**\n\n- `uiMode: \"theme\"` 必须提供合法的 `theme`（`light` 或 `dark` 至少定义一个），且**严禁**包含 `workerHtml`、`uiHtml`、`permissions`、`hooks`、`allowedHosts`、`navSlot` 或 `cardSlots`。\n- 非 `theme` 模式禁止声明 `theme` 字段，且 `workerHtml` 与 `uiHtml` 至少存在一个（内容非空白）。\n- `uiMode: \"native\"` 必须有 `workerHtml`。\n- 声明了 `cardSlots` 必须是 `native` 模式。\n- 声明了 `navSlot`：`native` 模式需有 `workerHtml`，`webview` 模式需有 `uiHtml`。\n- 载荷 `schemaVersion` 必须为 `1`（打包工具自动写入）。\n\n空数组等同于未声明任何条目。在线编辑时请把文件内容填入对应区域，浏览器不会读取相对路径。"
      },
      {
        "title": "minHostApi 版本对照",
        "body": "宿主只做\"小于等于当前版本\"的检查，**不会替你检查用到的特性是否匹配**，所以请按你实际用到的最高特性填写：\n\n| 版本 | 引入的能力 |\n|---|---|\n| 1 | `host.info`、`storage`、`notify`、`location`、`scanner`、`bus`、`timer`、`clipboard`、`toast` |\n| 2 | `net:public`（`net.publicGet`）、`data:courses`、`browser:open`、`navSlot` |\n| 3 | `uiMode: \"native\"` 与全部 `ui.*`、`cardSlots` |\n| 4 | `net:fetch`、`auth:sso`、`web:auth`、`storage` 的 `secure` 选项、`life.topCards` 槽、`image` 积木、`keepBright`、`ui.openWebPage` / `ui.closeWebPage` |\n| 5 | `uiMode: \"theme\"` 纯声明式主题皮肤扩展（`theme` 配置与「设置 → 外观 → 界面风格」切换） |\n\n依赖 `ui.confirm`、`nav.todayAction`、`life.middleCards`、`qr_code` 导航图标、`grid_map` 或 `ui.refresh` 时建议至少填 4。"
      },
      {
        "title": "信封与纯 JSON",
        "body": "单个 UTF-8 JSON 文件，**≤ 2 MB**：\n\n```json\n{\n  \"format\": \"ltplug\",\n  \"payload\": \"<载荷对象序列化后的 JSON 字符串>\"\n}\n```\n\n- 直接导入纯载荷 JSON 时，使用打包后的对象，省略外层信封。请将文件路径替换为对应的内联内容。\n- 宿主不校验文件扩展名，`.ltplug` / `.json` / 任意名称均可。\n\n可导入的纯载荷示例\n```json\n{\n  \"schemaVersion\": 1,\n  \"id\": \"com.example.iris\",\n  \"name\": \"鸢尾\",\n  \"version\": \"1.0.0\",\n  \"minHostApi\": 5,\n  \"description\": \"\",\n  \"permissions\": [],\n  \"hooks\": [],\n  \"uiMode\": \"theme\",\n  \"theme\": {\n    \"displayName\": \"鸢尾\",\n    \"previewSwatches\": [\n      \"#6241B5\",\n      \"#C7B5FF\"\n    ],\n    \"light\": {\n      \"palette\": {\n        \"usstRed\": \"#6241B5\",\n        \"usstRedText\": \"#503596\",\n        \"bg\": \"#F8F6FF\"\n      }\n    },\n    \"dark\": {\n      \"palette\": {\n        \"usstRed\": \"#C7B5FF\",\n        \"usstRedText\": \"#DBCFFF\",\n        \"bg\": \"#151222\"\n      }\n    }\n  }\n}\n```"
      },
      {
        "title": "安装与版本比较",
        "body": "| 情形 | 结果 |\n|---|---|\n| 新 ID | 安装，默认启用 |\n| 同 ID、版本更高 | 覆盖升级，保留原启停状态 |\n| 同 ID、版本更低 | 允许覆盖（降级），保留启停状态 |\n| 同 ID、同版本、内容完全一致（SHA-256 相同） | 跳过，无变化 |\n| 同 ID、同版本、内容不同 | 覆盖（重装） |\n\n安装/升级会销毁并重启该插件的 worker。**每次改动代码都要提高 `version`**，否则用户无法从界面区分新旧。\n\n比较前去除 v 或 V 前缀以及 + 后的构建信息。主版本各段按整数比较，缺位补零，非数字段按零处理。主版本相同时正式版高于预发布版。预发布标识按点分段，数字按数值比较且排在文本之前，文本按字典序比较，公共前缀相同时短者在前。例如 `1.0-beta.2 < 1.0-beta.10 < v1.0.0+build`。"
      }
    ]
  },
  {
    "id": "sandbox",
    "label": "沙箱与权限",
    "title": "沙箱环境与权限体系",
    "desc": "先确定代码运行的位置，再为每项能力申请最少权限。",
    "sections": [
      {
        "title": "运行载体与 CSP",
        "body": "`.ltplug` 是一个**单文件 JSON 包**，可包含自包含的 HTML/JS 或纯声明式主题配置。对包含 HTML/JS 的插件，宿主提供两种 WebView 载体：\n\n| 端 | 载体 | 何时存在 | 用途 |\n|---|---|---|---|\n| `worker` | 不可见的 `HeadlessInAppWebView` | 插件启用且包含 `workerHtml` 时，App 启动即运行 | 业务逻辑、网络请求、定时任务、驱动原生 UI |\n| `ui` | 可见的 `InAppWebView` | 仅 `uiMode: \"webview\"`（或 native 模式下通过 `ui.openWebPage` 打开的二级页）显示时 | 用 HTML 自绘界面 |\n\n- **没有任何直连网络能力**。CSP 为 `connect-src 'none'`，`fetch` / `XHR` / `WebSocket` / 外链脚本 / 外链图片都会失败，页面跳转被拦截。联网只能走 `net.publicGet` / `net.fetch`，且只能访问你在 `allowedHosts` 里声明的 **HTTPS** 域名。\n- 页面通过 `loadData` 加载，虚拟源为 `https://<plugin-id>.plugin.litang.invalid/`。**不要依赖任何真实网络、`localStorage` 之外的持久化或 Cookie**；持久化请用 `storage.*`。\n- 宿主向你的 HTML 的 `<head>` 内注入 CSP `<meta>` 与 SDK `<script>`。因此：\n  - 所有脚本、样式必须**内联**（`script-src 'unsafe-inline'; style-src 'unsafe-inline'`）；\n  - 图片只能用 `data:` URI（`img-src data:`）；\n  - 没有 `<head>` 时宿主会自动补一个。\n- 页面内任何非虚拟源（`about:blank` 除外）的导航都会被取消。\n- `window.LitangBridge` 在 `AT_DOCUMENT_START` 注入并 `Object.freeze`。"
      },
      {
        "title": "worker 生命周期",
        "body": "- 宿主冷启动时，对所有**已启用**且有 `workerHtml` 的插件创建 worker；安装/升级/启用时立即启动，停用/卸载时销毁。\n- worker 页面加载完成后，宿主依次推送：\n  1. `lifecycle`（`resumed` 或 `paused`）；\n  2. 对已挂载的每个槽位推送 `ui.mount`。\n- 隐藏 WebView 里的 `setInterval` 会被 Chromium 节流，**周期任务请使用 `timer.set`**（由宿主 Dart `Timer` 驱动，App 进后台自动暂停）。\n- App 切到后台时宿主推送 `lifecycle: paused` 并暂停所有宿主定时器；回到前台时推送 `resumed` 并恢复。后台期间不保证 worker 继续运行。\n- 插件被停用或升级会销毁 worker，**内存状态丢失**；需要保留的数据请写入 `storage`。"
      },
      {
        "title": "worker 与 ui 能力差异",
        "body": "| 能力 | worker | ui |\n|---|---|---|\n| `timer.set` / `timer.clear` | 是 | 否 `worker_required` |\n| `scanner.scanQr` | 否 `ui_required` | 是（仅 Android / iOS） |\n| `ui.render` 等原生 UI 方法 | 是（仅 native 模式） | 否 `worker_required` |\n| `web.openAuthFlow` / `browser.open` | 仅 native 模式且界面前台可见时 | 是 |\n| `ui.confirm` | 仅 native 模式且界面前台可见时 | 否 `unavailable`（webview 模式的 ui 端宿主未接入确认弹窗） |\n| `toast.show` | native 模式下仅前台可见时生效 | 是 |\n| 其余（`net.*`、`storage.*`、`notify.*`、`location.*`、`data.courses`、`bus.post`、`clipboard.copy`、`host.info`、`auth.exchangeSso`） | 是 | 是 |\n\n> 注意：`native` 模式没有可见的 `ui` 端，所以 `scanner.scanQr` 只有在你通过 `ui.openWebPage` 打开 `uiHtml` 二级页后，在该页面内才可用。"
      },
      {
        "title": "权限清单",
        "body": "在 `manifest.permissions` 里声明；**调用未声明的权限对应方法**会得到 `permission_denied`。宿主在设置页展示这些权限的 `label` 与 `description`。\n\n清单声明高敏权限后，还需用户为该扩展逐项授权。请处理用户未授权或已撤销权限的情况。\n\n| 权限码 | 展示名 | 解锁的方法 |\n|---|---|---|\n| `net:public` | 公开网络数据 | `net.publicGet` |\n| `net:fetch` | 受控网络请求 | `net.fetch` |\n| `auth:sso` | 统一认证票据 | `auth.exchangeSso` |\n| `web:auth` | 内置网页授权 | `web.openAuthFlow` |\n| `storage` | 本地隔离存储 | `storage.*` |\n| `notify` | 本地通知 | `notify.*` |\n| `location` | 设备定位 | `location.getCurrent` |\n| `scanner` | 扫码输入 | `scanner.scanQr` |\n| `data:courses` | 课表与课程目录 | `data.courses` |\n| `browser:open` | 打开外部网页 | `browser.open` |\n\n无需权限的方法：`host.info`、`bus.post`、`timer.*`、`clipboard.copy`、`toast.show`、`ui.*`。\n\n安装前，确认弹窗会列出扩展声明的权限。`auth:sso`、`web:auth`、`net:fetch` 和 `location` 四项高敏权限默认关闭。用户可在弹窗中逐项开启，也可随时在扩展详情页独立开启或撤销。授权仅对当前扩展生效。",
        "action": "risk"
      }
    ]
  },
  {
    "id": "bridge",
    "label": "LitangBridge API",
    "title": "LitangBridge API",
    "desc": "通过宿主注入的 SDK 调用设备能力、读写数据并订阅事件。",
    "sections": [
      {
        "title": "JavaScript SDK",
        "body": "```js\nconst B = window.LitangBridge;\n\nB.apiVersion  // number，宿主接口版本（当前 5）\nB.pluginId    // string，本插件 id\nB.source      // 'worker' | 'ui'\n\n// 调用宿主能力。成功返回 data；失败抛出 Error，带 err.code 与中文 err.message。\nconst data = await B.call('method.name', { /* params */ });\n\n// 订阅宿主事件，返回取消订阅函数\nconst handler = payload => { /* ... */ };\nconst off = B.on('event', handler);\n// 取消订阅可调用 off() 或\nB.off('event', handler);\n\n// 注册同步钩子（仅在 hooks 清单里声明并由宿主调用时才有意义）\nB.registerHook('my.hook', async (payload) => ({ ok: true }));\n```\n\n- `call` 在宿主桥接就绪前最多等待 5 秒，超时抛错 `宿主桥接未就绪`。\n- 失败时 Error 的 `code` 取值见 「错误码」。**务必 `try/catch`**。\n- 参数 `params` 缺省为 `{}`。\n\n```js\ntry {\n  const res = await B.call('net.publicGet', { url: 'https://api.example.com/list' });\n  const list = JSON.parse(res.body);\n} catch (err) {\n  if (err.code === 'network_error') { /* 提示用户检查网络 */ }\n  else if (err.code === 'host_denied') { /* allowedHosts 漏配 */ }\n}\n```"
      },
      {
        "title": "通用",
        "body": "| 方法 | 参数 | 返回 | 说明 |\n|---|---|---|---|\n| `host.info` | — | `{ apiVersion, platform, appVersion, loggedIn, studentId }` | `platform` 为 Flutter `TargetPlatform` 名（`android` / `iOS` / `windows` …）。在 `ui` 端调用还会额外带上 `theme`（见 `theme` 事件）。 |\n| `clipboard.copy` | `{ text }` | `true` | |\n| `toast.show` | `{ message }` | `true` | 空消息忽略。native 模式下 worker 仅在界面前台可见时生效（否则静默成功）。约 1.8 秒消失。 |\n| `bus.post` | `{ channel, payload }` | `true` | 在同插件 worker ↔ ui 之间投递；对端收到 `bus` 事件。`channel` 必填。对端不在线则静默丢弃。 |"
      },
      {
        "title": "网络",
        "body": "所有网络方法都要求 URL 是 **HTTPS、无 userInfo、host 在 `allowedHosts` 内**，否则抛 `invalid_url` / `host_denied`。\n\n| 方法 | 权限 | 参数 | 返回 |\n|---|---|---|---|\n| `net.publicGet` | `net:public` | `{ url }` | `{ status, body }`（`body` 为字符串，不抛非 2xx，请自行判断 `status`） |\n| `net.fetch` | `net:fetch` | `{ method?, url, headers?, body?, followRedirects? }` | `{ status, headers, body }` |\n\n`net.fetch` 细节：\n\n- `method`：`GET`（默认）/`POST`/`PUT`/`DELETE`，其它抛 `invalid_method`。\n- `headers`：对象。`Host`、`Content-Length`、`Transfer-Encoding`、`Connection` 会被忽略。\n- `body`：非 GET 时作为请求体（字符串或可序列化对象，由底层 HTTP 客户端编码）。\n- `followRedirects`：默认 `true`；设为 `false` 时原样返回 3xx，可自行读 `headers.location`。\n- 重定向最多 **5 跳**，**每一跳**的目标主机也必须在 `allowedHosts` 内，否则抛 `host_denied`；跨主机跳转时会剥离 `Authorization` / `Cookie` / `Proxy-Authorization`；`303` 及 POST 的 `301/302` 会改为 GET。\n- 返回的 `headers` 键为小写，值为字符串数组（`{ \"set-cookie\": [\"a=1\", \"b=2\"] }`）。\n- 响应体超过 2 MB 抛 `response_too_large`。\n- 超时/连接失败抛 `network_error`。"
      },
      {
        "title": "认证",
        "body": "| 方法 | 权限 | 参数 | 返回 |\n|---|---|---|---|\n| `auth.exchangeSso` | `auth:sso` | `{ authorizeUrl, callbackPrefix }` | `{ matched, callbackUrl, needsWebAuth, reason }` |\n| `web.openAuthFlow` | `web:auth` | `{ url, callbackPrefix, title? }` | `{ callbackUrl }`（用户取消时为 `null`） |\n\n- `authorizeUrl` / `url` 的主机必须是 `usst.edu.cn` 域名（含子域）**或**在 `allowedHosts` 内；`callbackPrefix` 必须是 HTTPS 且主机在 `allowedHosts` 内。\n- `auth.exchangeSso` 借用宿主本机统一身份认证状态走一遍授权跳转，把命中 `callbackPrefix` 的回调 URL 交给你，**宿主不会暴露密码、TGT 或 Cookie**。`matched: false` 时看 `needsWebAuth`：为 `true` 说明静默换票失败，应改用 `web.openAuthFlow` 让用户在隔离网页中完成授权。\n- `web.openAuthFlow` 会弹出隔离网页，因此**只能在界面前台可见时调用**（`ui` 端，或 native 模式且界面可见的 worker），否则 `ui_required` / `ui_inactive`。"
      },
      {
        "title": "数据",
        "body": "| 方法 | 权限 | 参数 | 返回 |\n|---|---|---|---|\n| `data.courses` | `data:courses` | `{ syncIfMissing?, forceSync? }` | 见下 |\n\n```jsonc\n{\n  \"loggedIn\": true,\n  \"studentId\": \"…\",\n  \"enrolled\": {                // 无缓存时为 null\n    \"termLabel\": \"2025-2026-1\",\n    \"courses\": [\n      { \"name\": \"\", \"teacher\": \"\", \"courseCode\": \"\", \"courseKind\": \"\", \"credit\": 2.0 }\n    ]\n  },\n  \"grades\": [                  // 已修课程，仅含目录信息，不含分数/GPA\n    { \"name\": \"\", \"teacher\": \"\", \"code\": \"\", \"courseKind\": \"\", \"credit\": 2.0, \"termLabel\": \"\" }\n  ]\n}\n```\n\n只读取本机**已缓存**的数据；`syncIfMissing` 在缺缓存时尝试同步，`forceSync` 强制同步（失败会静默回退到缓存）。**永远不会返回成绩分数或 GPA。** 同步需要用户已登录，所以先看 `loggedIn`。"
      },
      {
        "title": "存储",
        "body": "需要 `storage` 权限。数据按插件 ID 隔离。值是任意 JSON 可序列化对象。\n\n| 方法 | 参数 | 返回 |\n|---|---|---|\n| `storage.get` | `{ key, accountScoped?, secure? }` | 值或 `null` |\n| `storage.set` | `{ key, value, accountScoped?, secure? }` | `true` |\n| `storage.remove` | `{ key, accountScoped?, secure? }` | `true` |\n| `storage.clear` | `{ accountScopedOnly? }` | `true`（`accountScopedOnly` 为 true 时只清账号桶；否则清空全部，含加密存储） |\n\n- `key` 不可为空（`invalid_args`）。\n- **`accountScoped: true`**：存入\"账号桶\"。用户**明确登出或切换账号**时，宿主自动清空所有插件的账号桶（并推送 `account` 事件，`cleared: true`）。校外离线、教务会话超时导致的临时掉线**不会**清理。凡与学生身份相关的缓存，都应使用账号桶，避免串号。\n- **`secure: true`**：改用系统加密存储（Keystore/Keychain）。\n- **敏感键名自动加密**：键名匹配 `cookie|session|token|auth|secret|credential|jwt|password|ticket`（不区分大小写，子串匹配）时，无论是否传 `secure`，宿主都强制走加密存储，并在明文存储里删除同名键。读写、删除用同一个 `key` 即可，无需关心；但**不要期待用 `secure:false` 读到它**。\n- 卸载插件会清空其全部存储。"
      },
      {
        "title": "通知与定位",
        "body": "| 方法 | 权限 | 参数 | 返回 |\n|---|---|---|---|\n| `notify.show` | `notify` | `{ tag?, title?, body? }` | `true` |\n| `notify.cancelAll` | `notify` | — | `true` |\n| `location.getCurrent` | `location` | `{ prompt? }` | 见下 |\n\n- `notify.show`：`tag` 默认 `default`，`title` 默认为插件名；使用独立通知通道 `litang_extensions`，点击通知打开该插件界面。同 `tag` 的通知会被覆盖。停用/卸载插件时其通知被取消。\n- `location.getCurrent`：`prompt` 为 `true` 时允许弹出系统权限请求；**worker 里建议传 `false`**，避免后台弹窗。\n\n```jsonc\n// 成功\n{ \"ok\": true, \"latitude\": 31.2, \"longitude\": 121.5, \"accuracy\": 12.3, \"timestamp\": \"2026-…\" }\n// 失败：不会抛异常，而是返回\n{ \"ok\": false, \"failure\": \"permissionDenied\", \"message\": \"定位失败\" }\n```\n\n注意：这里的 `ok` 是**业务结果**，与 Bridge 层的 `ok` 不同——定位失败也不会进入 `catch`，请检查返回值。"
      },
      {
        "title": "扫码与浏览器",
        "body": "| 方法 | 权限 | 参数 | 返回 |\n|---|---|---|---|\n| `scanner.scanQr` | `scanner` | — | 扫到的原始文本，用户取消为 `null` |\n| `browser.open` | `browser:open` | `{ url, title?, external? }` | `true` |\n\n- `scanner.scanQr` 只能在 `ui` 端调用，且仅 **Android / iOS** 支持（其它平台抛 `unsupported_platform`）。\n- `browser.open` 的 `url` 必须是 HTTPS（**不要求**在 `allowedHosts` 内）。`external: true` 用系统浏览器，否则用内置网页。仅界面可见时可调用。"
      },
      {
        "title": "定时器（仅 worker）",
        "body": "| 方法 | 参数 | 返回 |\n|---|---|---|\n| `timer.set` | `{ intervalSeconds }` | 实际生效的秒数 |\n| `timer.clear` | — | `true` |\n\n- `intervalSeconds` 会被夹到 **5~3600** 秒，返回值是夹取后的结果。\n- 每个插件只有一个定时器，再次 `set` 会替换。\n- 到点时宿主向 worker 推送 `tick`。App 在后台时暂停，回到前台自动恢复。\n- 定时器**不跨 worker 重启保留**；在 worker 启动时重新 `timer.set`。"
      },
      {
        "title": "原生界面（仅 worker，且需 `uiMode: \"native\"`）",
        "body": "`ui.render` / `ui.openDetail` / `ui.closeDetail` / `ui.openSheet` / `ui.closeSheet` / `ui.openMain` / `ui.openWebPage` / `ui.closeWebPage` / `ui.confirm`，详见 「原生声明式 UI」。\n\n| 方法 | 参数 | 说明 |\n|---|---|---|\n| `ui.render` | `{ slot?, page }` | 渲染主视图（`slot` 缺省为 `main`）或已声明的卡片槽。声明之外的槽 → `slot_denied`。 |\n| `ui.openDetail` | `{ detail }` | 推入原生二级详情页。 |\n| `ui.closeDetail` | — | 关闭详情页。 |\n| `ui.openSheet` | `{ sheet }` | 弹出原生半屏浮层。 |\n| `ui.closeSheet` | — | 关闭浮层。 |\n| `ui.openMain` | — | 由卡片槽触发，打开本插件主视图页。 |\n| `ui.openWebPage` | `{ title? }` | 推入插件自带 `uiHtml` 的沙箱网页二级页。无 `uiHtml` → `web_ui_missing`。 |\n| `ui.closeWebPage` | — | 关闭该二级页。 |\n| `ui.confirm` | `{ title?, message?, confirmLabel?, cancelLabel?, tone? }` | 居中确认弹窗，返回 `{ confirmed: boolean }`。`title` 与 `message` 至少一个。需 native 界面前台可见（webview 模式不可用）。`tone` 为 `danger` 时确认按钮为破坏性样式。 |"
      },
      {
        "title": "宿主推送事件",
        "body": "用 `B.on(name, fn)` 订阅。回调里抛出的异常会被吞掉，不会影响其它监听者。\n\n| 事件 | 载荷 | 接收端 | 说明 |\n|---|---|---|---|\n| `lifecycle` | `{ state: 'resumed' ¦ 'paused' }` | worker | App 前后台切换；worker 页面加载完成后也会推一次初始状态。 |\n| `tick` | `{ now: ISO8601 }` | worker | `timer.set` 到点，仅前台推送。 |\n| `account` | `{ loggedIn, studentId, cleared? }` | worker, ui | 登录态或账号变化。`cleared: true` 表示已登出或切号、账号桶已被清空，请丢弃内存中的账号相关数据。 |\n| `theme` | `{ dark, palette: { bg, card, textPrimary, textSecondary, accent, border, danger, success } }` | ui | 打开 `ui.html` 和深浅色切换时下发，颜色为十六进制字符串。仅 webview 模式使用。 |\n| `bus` | `{ from: 'ui' ¦ 'worker', channel, payload }` | worker, ui | 同插件另一端 `bus.post` 的消息。 |\n| `ui.mount` | `{ slot, widthClass: 'compact' ¦ 'wide' }` | worker | 原生视图首次显示或恢复可见。**收到后应推一次最新 `ui.render`。** |\n| `ui.unmount` | `{ slot }` | worker | 视图被关闭。`slot` 可为槽位名，也可为 `'sheet'` / `'detail'`（用户侧关闭浮层/详情页）。你自己调用 `ui.closeSheet` / `ui.closeDetail` 时不会重复派发。 |\n| `ui.action` | `{ actionId, value?, payload? }` | worker | 用户交互，详见 「交互事件」。 |\n| `ui.queryChanged` | `{ fieldId, query }` | worker | 搜索框/文本输入变化，已做 150 ms 防抖。 |\n| `ui.refresh` | `{ slot }` | worker | 宿主页面（如校园页）下拉刷新时，向挂载在该卡片槽的插件发出。 |"
      }
    ]
  },
  {
    "id": "native-ui",
    "label": "原生声明式 UI",
    "title": "原生声明式 UI",
    "desc": "设置 uiMode 为 native，让 worker 管理状态，由宿主渲染界面。",
    "sections": [
      {
        "title": "工作流",
        "body": "```text\nworker ──ui.render(page)──▶ 宿主校验/解析 ──▶ Flutter 原生渲染\n   ▲                                                │\n   └────── ui.action / ui.queryChanged / ui.mount ◀─┘\n```\n\n要点：\n\n- **单向数据流**：每次状态变化，你重新构造完整的 `page` 并 `ui.render`。宿主只更新数据，**保留滚动位置与输入焦点**，所以放心整页重发。\n- 视图未挂载时 `ui.render` 会被缓存，挂载后立即显示。\n- 解析是**宽容**的：未知 `type` 的积木、缺少必填字段的子项会被**静默跳过**而不报错；超过数量上限的项被截断。如果界面上少了东西，先检查必填字段和 `type` 拼写。\n- 只有整个载荷超限（512 KB）才会返回 `payload_too_large` 错误。"
      },
      {
        "title": "`ui.*` 方法",
        "body": "| 方法 | 参数 | 说明 |\n|---|---|---|\n| `ui.render` | `{ slot?, page }` | 渲染主视图（`slot` 缺省为 `main`）或已声明的卡片槽。声明之外的槽 → `slot_denied`。 |\n| `ui.openDetail` | `{ detail }` | 推入原生二级详情页。 |\n| `ui.closeDetail` | — | 关闭详情页。 |\n| `ui.openSheet` | `{ sheet }` | 弹出原生半屏浮层。 |\n| `ui.closeSheet` | — | 关闭浮层。 |\n| `ui.openMain` | — | 由卡片槽触发，打开本插件主视图页。 |\n| `ui.openWebPage` | `{ title? }` | 推入插件自带 `uiHtml` 的沙箱网页二级页。无 `uiHtml` → `web_ui_missing`。 |\n| `ui.closeWebPage` | — | 关闭该二级页。 |\n| `ui.confirm` | `{ title?, message?, confirmLabel?, cancelLabel?, tone? }` | 居中确认弹窗，返回 `{ confirmed: boolean }`。`title` 与 `message` 至少一个。需 native 界面前台可见（webview 模式不可用）。`tone` 为 `danger` 时确认按钮为破坏性样式。 |"
      },
      {
        "title": "页面模型 `page`",
        "body": "```jsonc\n{\n  \"title\": \"页面标题\",\n  \"headerActions\": [                      // 顶栏按钮，最多 4 个\n    { \"id\": \"refresh\", \"icon\": \"refresh\", \"tooltip\": \"刷新\", \"loading\": false },\n    { \"id\": \"compose\", \"icon\": \"add\", \"label\": \"新建\", \"tone\": \"accent\" }\n  ],\n  \"segmented\": {                          // 分段控件，选项 ≥ 2 才生效\n    \"id\": \"tab\", \"selected\": \"a\", \"expanded\": true,\n    \"options\": [{ \"value\": \"a\", \"label\": \"板块一\" }, { \"value\": \"b\", \"label\": \"板块二\" }]\n  },\n  \"searchBar\": { \"id\": \"search\", \"placeholder\": \"搜索…\", \"value\": \"\" },\n  \"filterBar\": {\n    \"equalWidth\": true,\n    \"controls\": [\n      { \"type\": \"select\", \"id\": \"sort\", \"label\": \"排序\", \"icon\": \"sort\", \"value\": \"rating\",\n        \"searchable\": false, \"fullWidth\": false, \"options\": [{ \"value\": \"rating\", \"label\": \"按评分\" }] },\n      { \"type\": \"chip\", \"id\": \"high\", \"label\": \"4分以上\", \"selected\": false }\n    ],\n    \"resetActionId\": \"reset_filters\", \"resetLabel\": \"重置\"\n  },\n  \"refreshable\": true,\n  \"refreshActionId\": \"refresh\",           // 缺省为 \"refresh\"\n  \"loading\": false,\n  \"loadingText\": \"加载中…\",\n  \"error\": null,                          // 与 blocks 为空同时成立时渲染错误态\n  \"retryActionId\": \"retry\",\n  \"keepBright\": false,\n  \"blocks\": [ /* 积木，≤ 200 */ ],\n  \"footer\": { \"label\": \"加载更多\", \"actionId\": \"load_more\", \"loading\": false, \"disabled\": false }\n}\n```\n\n行为说明：\n\n- `loading: true` 且 `blocks` 为空 → 自动渲染加载态；`error` 非空且 `blocks` 为空 → 自动渲染错误态与\"重试\"按钮（触发 `retryActionId`）。**有 `blocks` 时不会盖住已有内容**，此时应改用 `banner` 积木提示。\n- 下拉刷新触发 `refreshActionId`（缺省 `refresh`），宿主等待你**下一次 `ui.render`** 后收起刷新指示，最长 6 秒。因此刷新动作完成后务必重新 `ui.render`。\n- `filterBar`：`controls` 最多 16 个；`select` 的 `selected` 缺省取 `value` 是否非空；`fullWidth: true` 的控件独占一行。\n- `segmented.expanded: false` 时，筛选条的\"重置\"按钮会上移到分段控件同一行。"
      },
      {
        "title": "积木（`blocks[]`）",
        "body": "每个积木是带 `type` 的对象。所有 `tone` 取值：`neutral` / `accent` / `success` / `warning` / `danger` / `info`（未知值回退到默认值）。\n\n| `type` | 必填 | 主要字段 | 用途 |\n|---|---|---|---|\n| `status_card` | `title` | `subtitle`, `tone`, `icon`, `badge`, `tags[]`, `metrics[]`(≤4, `{label,value}`), `primaryAction`, `cardActionId`, `cardActionPayload`, `cardActionMode`(`card`¦`chevron`), `cardActionTooltip`, `highlight`(`{title,subtitle?,badge?,badgeTone?,centered?}`), `media`, `actions[]`(≤4), `footerSearch`, `footerItems[]`(≤10), `footerEmptyText`, `footerNote` | 通用大卡片：状态、指标、高亮区、内嵌图、卡内按钮栏、卡内搜索与列表 |\n| `section_header` | `title` | `trailingText`, `prominent`（或 `style:\"section\"`） | 分组标题 |\n| `section_group` | `items`（≥1） | 见下方\"分组项\" | 设置式列表：开关/选择/动作/键值 |\n| `chips_card` | `actionId`, `options`（≥1） | `title`, `selected`, `note`, `disabled` | 一组互斥 Chip（间隔、模式、标签） |\n| `feed_card` | `title` | `id`, `subtitle`, `badge`, `badgeTone`, `tags[]`, `meta`, `footnote`, `favorited`, `actionId`, `payload` | 列表项/资讯卡 |\n| `review_card` | — | `body`, `badge`, `badgeTone`, `meta`, `tags[]` | 正文展示卡 |\n| `banner` | `message` | `title`, `tone`(默认 `info`), `action` | 提示条 |\n| `log_box` | — | `title`(默认\"运行日志\"), `subtitle`, `lines[]`(≤200), `emptyText`, `actions[]`(≤4) | 等宽日志块 |\n| `button_row` | `buttons`（≥1，≤6） | 每个按钮 `{id,label,tone,icon,disabled,loading,payload}` | 横排按钮组 |\n| `empty_state` | `title` | `subtitle`, `icon`, `action` | 空列表引导 |\n| `text_field` | `id` | `label`, `placeholder`, `value`, `maxLines`(1~6), `autofocus` | 文本输入（主要用于浮层表单） |\n| `image` | `dataUri` | `caption`, `size`(64~320), `lightCanvas`, `actionId`, `tooltip`, `payload` | 图片，**仅接受 `data:image/*;base64,…`**；二维码/条码建议 `lightCanvas: true`（固定白底） |\n| `grid_map` | — | `cells[]`(≤2500), `selectedKey`, `focusKey`, `onlyAvailable`, `statsText`, `selectActionId`, `emptyText`, `loading` | 二维网格点位图（座位图），可缩放、点选 |\n\n通用约束：`tags` 每项最多 12 个；`options` 最多 200 个；`status_card.media.size` 取值 64~260。\n\n**动作对象 `action`**（用于 `headerActions`、`primaryAction`、`actions`、`buttons`、`banner.action`、`empty_state.action` 等）：\n\n```json\n{ \"id\": \"go\", \"label\": \"文案\", \"icon\": \"play\", \"tooltip\": \"提示\", \"tone\": \"accent\",\n  \"loading\": false, \"disabled\": false, \"payload\": { \"any\": \"json\" } }\n```\n\n`id` 为空的动作会被丢弃。\n\n**选项 `option`**：`{ \"value\": \"a\", \"label\": \"显示文案\", \"secondary\": \"副标题\" }`，`label` 不可为空。\n\n**分组项（`section_group.items[]`）**：\n\n| `kind` | 字段 | 交互 |\n|---|---|---|\n| `switch` | `id`, `title`, `subtitle`, `icon`, `value`(bool), `disabled`, `busy`, `payload` | 点击 → `ui.action { actionId: id, value: <新布尔值>, payload }` |\n| `select` | 同上 + `options`, `valueText`, `searchable` | 选定 → `value: <选中option.value>` |\n| `action`（默认） | `id`, `title`, `subtitle`, `icon`, `valueText`, `destructive`, `disabled`, `busy`, `payload` | 点击 → `actionId: id, payload` |\n| `kv` | `title`, `valueText` | 只读键值行 |\n\n`title` 必填；`id` 缺省取 `title`。\n\n**`grid_map` 单元格**：数组 `[x, y, kind, status, key, label]` 或对象 `{x,y,kind,status,key,label}`。`kind`：`1` 可点选格位，`2` 桌面/区域底块。`status` 可为字符串 `available` / `occupied` / `mine` / `disabled`，或数字 `0` 空闲、`2` mine、`3` disabled、其它为 occupied。点选触发 `selectActionId`。"
      },
      {
        "title": "交互事件",
        "body": "所有交互统一以 `ui.action { actionId, value?, payload? }` 到达 worker：\n\n| 触发源 | `actionId` | `value` | `payload` |\n|---|---|---|---|\n| 按钮/顶栏按钮/卡内按钮/banner·empty_state 动作 | 动作的 `id` | — | 动作的 `payload` |\n| `status_card.cardActionId` / `media.actionId` / `image.actionId` | 对应 id | — | 对应 `payload` |\n| `feed_card` | `actionId` | 卡片 `id` | `payload`（缺省为 `{ id }`） |\n| `segmented` | `segmented.id` | 选中的 `option.value` | — |\n| `filterBar` 的 `select` | `control.id` | 选中的 `option.value` | — |\n| `filterBar` 的 `chip` | `control.id` | **取反后的布尔值**（`!selected`） | — |\n| `filterBar.resetActionId` | 该 id | — | — |\n| `chips_card` | `actionId` | 选中的 `option.value` | — |\n| `section_group` 的 `switch` | 项 `id` | 新布尔值 | 项 `payload` |\n| `section_group` 的 `select` | 项 `id` | 选中的 `option.value` | 项 `payload` |\n| `section_group` 的 `action` | 项 `id` | — | 项 `payload` |\n| `grid_map` | `selectActionId` | — | `{ key, label, status, available }`（仅 `kind: 1` 格位可点选） |\n| 下拉刷新 | `refreshActionId`（缺省 `refresh`） | — | — |\n| 页脚 | `footer.actionId` | — | — |\n| 错误态重试 | `retryActionId` | — | — |\n\n`ui.queryChanged { fieldId, query }`：`searchBar`（`id`）、`status_card.footerSearch`（带 `fieldId` 时为卡内直接输入）、`text_field`（`id`）输入变化时触发，宿主持有 `TextEditingController` 并做 150 ms 防抖（保护中文输入法组合态）。**文本内容只通过该事件到达 worker**，请在内存里缓存每个 `fieldId` 的最新值，在用户点\"提交\"时使用。\n\n推荐的 worker 骨架：\n\n```js\nconst state = { fields: {} };\n\nasync function render() { /* 根据 state 构造 page 并 ui.render */ }\n\nB.on('ui.mount', render);\nB.on('ui.queryChanged', ({ fieldId, query }) => { state.fields[fieldId] = query; /* 搜索类字段重新渲染 */ });\nB.on('ui.action', async ({ actionId, value, payload }) => {\n  try {\n    switch (actionId) {\n      case 'refresh': await reload(); break;\n      case 'tab': state.tab = value; break;\n      // …\n    }\n  } catch (err) {\n    state.error = err.message;         // 参见四级反馈\n  }\n  await render();\n});\n```"
      },
      {
        "title": "详情页 `detail` 与浮层 `sheet`",
        "body": "**`ui.openDetail({ detail })`**\n\n```jsonc\n{\n  \"id\": \"optional\", \"title\": \"详情\",         // title 缺省为 \"详情\"\n  \"headerActions\": [], \"segmented\": {}, \"searchBar\": {}, \"filterBar\": {},\n  \"loading\": false, \"error\": null, \"retryActionId\": \"retry\", \"keepBright\": false,\n  \"blocks\": [],                               // 含 grid_map 时自动铺满剩余高度\n  \"bottomActions\": [ { \"id\": \"fav\", \"label\": \"收藏\" }, { \"id\": \"ok\", \"label\": \"确认\", \"tone\": \"accent\" } ]  // ≤4\n}\n```\n\n自动支持返回键、桌面端 `Esc` / `Alt+Left` / 鼠标侧键；可在其上再叠 `ui.openSheet` 与 `ui.confirm`。详情页内的交互同样走 `ui.action`。详情页打开期间再次调用 `ui.openDetail` 不会重复入栈，而是更新当前详情页的内容（宿主以最新 `detail` 为准）。\n\n**`ui.openSheet({ sheet })`**\n\n```jsonc\n{\n  \"id\": \"optional\", \"title\": \"操作\",           // title 缺省为 \"操作\"\n  \"searchBar\": {}, \"segmented\": {},\n  \"notice\": { \"message\": \"提示\", \"tone\": \"info\", \"title\": \"\", \"action\": {} },\n  \"loading\": false, \"loadingText\": \"\", \"keepBright\": false,\n  \"blocks\": [],                               // 常用：section_group / chips_card / text_field / banner\n  \"footerActions\": []                         // ≤4\n}\n```\n\n浮层关闭后（用户侧）worker 收到 `ui.unmount { slot: 'sheet' }`，应清理临时状态。"
      },
      {
        "title": "图标白名单",
        "body": "`icon` 只接受下列名称；**未知名称回退为 `extension`**：\n\n`rate_review` `forum` `map` `refresh` `add` `bookmark` `bookmark_outline` `search` `sync` `tune` `check` `info` `warning` `location` `notifications` `apps` `explore` `star` `star_outline` `storefront` `restart` `copy` `delete` `open_in_new` `school` `restaurant` `play` `shield` `pin` `radar` `schedule` `sort` `filter` `qr_code` `credit_card` `local_library` `event_seat` `receipt` `pause` `logout` `close` `extension`\n\n`navSlot.icon` 的白名单更小，见 「导航槽位」。"
      },
      {
        "title": "屏幕自动提亮",
        "body": "`page` / `detail` / `sheet` 设 `keepBright: true`，该界面前台可见且 App 处于前台时屏幕自动调到最亮，关闭或退到后台立刻恢复。适合展示二维码。"
      },
      {
        "title": "大屏与桌面适配",
        "body": "可用宽度 ≥ 720 dp 时，原生页面与详情页的主体自动居中，最大宽度为 840 dp。`ui.openSheet` 在同一断点改为 520 dp 宽的居中弹窗。"
      }
    ]
  },
  {
    "id": "slots-theme",
    "label": "挂载点与主题",
    "title": "挂载点与主题皮肤",
    "desc": "接管导航、嵌入信息卡片，或为整个应用提供配色。",
    "sections": [
      {
        "title": "导航槽位 navSlot",
        "body": "```json\n{ \"navSlot\": { \"slot\": \"nav.slot3\", \"label\": \"社区\", \"icon\": \"rate_review\" } }\n```\n\n| `slot` | 效果 |\n|---|---|\n| `nav.slot3` | 接管主导航第 4 格（默认是\"地图\"）。接管后今日页右上角恢复地图快捷入口。 |\n| `nav.todayAction` | 当用户**已处于第 3 个 Tab（今日）时再次点击它**，改为打开本插件（例如二维码）。 |\n\n- `label`：1~8 个字符。\n- `icon`：仅限 `rate_review` `forum` `extension` `apps` `explore` `bookmark` `star` `qr_code`。\n- 插件必须**已启用且有界面**（native 需 `workerHtml`；webview 需 `uiHtml`）才生效。\n- 同一槽位只有一个插件生效（按安装顺序，取第一个已启用的）。\n- native 模式的槽位直接挂载原生视图进 Tab 栈，无 PlatformView，Tab 切换无闪烁。\n- 省略图标时默认使用 `extension`。"
      },
      {
        "title": "嵌入式卡片槽 cardSlots",
        "body": "```json\n{ \"cardSlots\": [\"profile.cards\"] }\n```\n\n| 槽位 | 位置 |\n|---|---|\n| `life.topCards` | 校园服务页顶部 |\n| `life.middleCards` | 校园服务页中部（课程之后、电费之前） |\n| `life.cards` | 校园服务页 |\n| `profile.cards` | 「我的」页（\"网页入口\"与\"其他\"之间） |\n\n用法：\n\n```js\n// 向声明过的槽位推送卡片页\nawait B.call('ui.render', { slot: 'profile.cards', page: { blocks: [ /* 通常是 section_header + status_card */ ] } });\n\n// 用户点卡片后，在 ui.action 里打开主视图\nawait B.call('ui.openMain');\n```\n\n- 只能渲染到**已在 manifest 声明**的槽位，否则 `slot_denied`。\n- 没有任何插件投递时，槽位零高度零开销。\n- 宿主页面下拉刷新会给挂在该槽位的插件推送 `ui.refresh { slot }`，在其中刷新卡片数据。\n- 槽位内卡片的 `section_header` 建议用 `prominent: true`，与宿主页面一级标题对齐。\n- 槽位挂载同样会触发 `ui.mount { slot }`。\n- 卡片槽嵌在宿主页面列表里，没有独立顶栏，请把内容放在 `blocks` 中（标题用 `section_header`）；不要依赖 `page.title` / `headerActions` 在槽位内显示。"
      },
      {
        "title": "WebView 模式",
        "body": "适用于必须自绘界面、或只想快速迁移旧 HTML 的场景。**优先用 native。** 已知代价：\n\n- 嵌进主导航 Tab 时，PlatformView 与 Flutter 交叉淡化不同步，可能出现残影/闪烁；\n- 输入法、滚动手感、弹窗转场与宿主不完全一致；\n- 要自己适配深浅色。\n\n要点：\n\n- 提供 `uiHtml`（可同时提供 `workerHtml`）。`ui` 端 SDK 与 worker 完全相同，`B.source === 'ui'`。\n- 订阅 `theme` 事件拿到调色板并据此设置 CSS 变量；也可在 `host.info` 的返回值里读取 `theme`。\n- 通过 `bus.post` 在 `ui` 与 `worker` 间通信（`channel` + 任意 JSON `payload`）。\n- 可用 `scanner.scanQr`（移动端）、`browser.open`、`web.openAuthFlow` 等 `ui` 端能力。\n- CSP 同样严格：内联脚本样式、`data:` 图片，无任何联网。"
      },
      {
        "title": "主题配置 theme.json",
        "body": "在 `manifest.json` 中设置 `minHostApi: 5`、`uiMode: \"theme\"` 和 `theme: \"theme.json\"`。主题包只包含声明式配置，零权限、零脚本、零 WebView，省略 `worker` 和 `ui`。\n\n`theme.json` 顶层包含 `displayName`、`style`、`previewSwatches`、`light` 和 `dark`。`light` 与 `dark` 分别定义浅色与深色方案，每套包含 `palette`、`noticeKind`、`roleAccents` 和 `coursePalettes`。颜色支持 `#RRGGBB` 与 `#AARRGGBB`。\n\n| 字段 | 规则 |\n|---|---|\n| displayName | 可选，最多 32 字 |\n| style | 布尔开关默认均为 true。`usesMultiAccent` 多强调色、`cardBordered` 卡片描边、`navPillIndicator` 导航胶囊、`searchFilled` 搜索框填充 |\n| previewSwatches | 最多 8 个预览色值 |\n| light / dark | 至少一侧提供有效配色。八位颜色的前两位表示透明度。 |\n\n```json\n{\n  \"displayName\": \"鸢尾\",\n  \"previewSwatches\": [\n    \"#6241B5\",\n    \"#C7B5FF\"\n  ],\n  \"light\": {\n    \"palette\": {\n      \"usstRed\": \"#6241B5\",\n      \"usstRedText\": \"#503596\",\n      \"bg\": \"#F8F6FF\"\n    }\n  },\n  \"dark\": {\n    \"palette\": {\n      \"usstRed\": \"#C7B5FF\",\n      \"usstRedText\": \"#DBCFFF\",\n      \"bg\": \"#151222\"\n    }\n  }\n}\n```"
      },
      {
        "title": "明暗色板字段",
        "body": "以下字段分别位于 light 和 dark 对象中。\n\n| 字段 | 结构与限制 |\n|---|---|\n| palette | 颜色键值对象。省略时也可在当前层直接写颜色键。 |\n| noticeKind | 通知类别名到颜色的映射，最多 32 项 |\n| roleAccents | 角色名到配色对象的映射。必填 fg 前景、bg 背景，border 默认取前景色的 28% 不透明度。 |\n| coursePalettes | 最多 32 个对象，每个均需 bg、border、text、subText、accent 五个颜色。 |\n\n**palette 可用键**\n\n`usstRed` `usstRedText` `bg` `card` `textPrimary` `textSecondary` `textMuted` `border` `borderStrong` `divider` `surfaceMuted` `surfaceSubtle` `surfaceFaint` `redTint` `redTintBg` `redWash` `fill` `label` `iconMuted` `scrim` `pressOverlay` `shadow` `segmentSelected` `hud` `success` `successText` `successBg` `successFaint` `successBorder` `successBorderSoft` `warning` `warningText` `warningBg` `warningFaint` `warningBorder` `danger` `dangerBg` `dangerBorder` `info` `infoBg` `star` `mapAccent`\n\n**roleAccents 角色名**\n\n`navNotice` `navLife` `navToday` `navMap` `navProfile` `space` `classroom` `rollcall` `exam` `todo` `course` `dorm` `grades` `academic` `rank` `sport` `xuegong` `jwgl` `scheduleToday`"
      },
      {
        "title": "Catppuccin 示例",
        "body": "下载后拖入打包器，即可查看两套风味的完整配置。",
        "action": "cat"
      }
    ]
  },
  {
    "id": "reference",
    "label": "调试与参考",
    "title": "调试与最佳实践",
    "desc": "定位调用失败的原因，检查界面与资源上限。",
    "sections": [
      {
        "title": "调试与测试",
        "body": "- **快速迭代**：改代码 → 提版本 → 打包 → 在 App 里重新导入（或从剪贴板导入）。\n- **看日志**：宿主日志前缀为 `[ext]` / `[ext.bridge]`（`debugPrint`）。插件加载失败、worker 启动失败都会在此输出。为避免泄露，Bridge 对底层异常只记录类型，不记录细节。\n- **JS 报错**：worker 里未捕获的异常不会弹给用户。你应自己 `try/catch` 并通过 `banner` / `log_box` / `toast.show` 反馈。"
      },
      {
        "title": "错误码",
        "body": "Bridge 失败统一返回 `{ ok:false, code, error }`；SDK 将其转为抛出的 `Error`（`err.code`、`err.message`）。`error` 为面向用户的中文，不含 Dart 异常信息或堆栈。\n\n| `code` | 含义 |\n|---|---|\n| `permission_denied` | 未在 `permissions` 声明所需权限 |\n| `invalid_args` | 缺少必填参数（如 `key`、`channel`、`intervalSeconds`，确认弹窗缺标题与内容） |\n| `unknown_method` | 方法名不存在 |\n| `host_denied` | 域名不在 `allowedHosts`（含重定向目标） |\n| `invalid_url` | 不是合法 HTTPS 链接，或带 userInfo |\n| `invalid_method` | `net.fetch` 不支持的 HTTP 方法 |\n| `too_many_redirects` | 重定向超过 5 跳 |\n| `response_too_large` | `net.fetch` 响应超过 2 MB |\n| `ui_required` | 该能力只能在 `ui` 端（或前台可见的 native 界面）调用 |\n| `ui_inactive` | native 界面当前不在前台 |\n| `worker_required` | 该能力只能在 `worker` 端调用 |\n| `native_ui_required` | 插件未启用 `uiMode: \"native\"` |\n| `slot_denied` | `ui.render` 的槽位未在 `cardSlots` 声明 |\n| `web_ui_missing` | 调用 `ui.openWebPage` 但没有 `uiHtml` |\n| `payload_too_large` | `ui.*` 载荷超过 512 KB |\n| `unsupported_platform` | 当前平台不支持（如桌面端扫码） |\n| `unavailable` | 当前上下文不支持该操作 |\n| `auth_required` | 宿主登录态失效，需回到「我的」重新登录 |\n| `network_error` | 网络超时或连接失败 |\n| `parse_error` | 返回数据格式异常 |\n| `server_error` | 服务端错误 |\n| `internal_error` | 其它内部错误 |"
      },
      {
        "title": "限制常量",
        "body": "| 项 | 值 |\n|---|---|\n| `.ltplug` 体积 | 2 MB |\n| `net.fetch` 响应体 | 2 MB |\n| 单次 `ui.*` 载荷 | 512 KB |\n| 单页 `blocks` | 200 |\n| `tags`（每项） | 12 |\n| `options`（每组） | 200 |\n| `log_box.lines` | 200 |\n| `grid_map.cells` | 2500 |\n| `filterBar.controls` | 16 |\n| `headerActions` | 4 |\n| `status_card.actions` / `log_box.actions` / `bottomActions` / `footerActions` | 4 |\n| `button_row.buttons` | 6 |\n| `status_card.metrics` | 4 |\n| `status_card.footerItems` | 10 |\n| `text_field.maxLines` | 1~6 |\n| `image.size` | 64~320（`status_card.media`：64~260） |\n| `timer.set` 间隔 | 5~3600 秒 |\n| 重定向跳数 | 5 |\n| 钩子调用超时 | 1500 ms |\n| 搜索输入防抖 | 150 ms |\n| 导航槽位名称长度 | 1~8 字符 |\n| `theme.displayName` 长度 | 32 字符 |\n| `theme.previewSwatches` | 8 |\n| `theme.*.noticeKind` | 32 |\n| `theme.*.coursePalettes` | 32 |"
      },
      {
        "title": "四级反馈",
        "body": "| 场景 | 做法 |\n|---|---|\n| 一句话轻提示（\"已复制\"） | `toast.show` |\n| **整页无数据且加载失败** | `ui.render({ page: { error: '…', retryActionId: 'retry' } })`，宿主渲染错误态 + 重试按钮 |\n| 已有数据/局部失败/提醒 | `banner`（`tone: 'warning'` / `'danger'`），保留已有列表 |\n| 后台轮询/自动任务异常 | 写入 `log_box` 精简原因；仅在需要用户介入时 `notify.show` |\n\n铁律：**取不到数据绝不能显示成\"没有数据\"**。接口失败不要渲染成 `empty_state`。向用户展示的文案要过滤 `TypeError`、`SyntaxError`、`Exception:` 等技术字样，给出可执行的下一步（如\"请回到「我的」重新登录\"）。"
      },
      {
        "title": "上线自检",
        "body": "- 每次 `B.call` 都 `try/catch`，按 `err.code` 分支。\n- `ui.mount` 里重新 `ui.render`；`ui.action` 处理完也重新 `ui.render`。\n- 学生相关缓存用 `accountScoped: true`；监听 `account` 事件，`cleared` 时清内存。\n- 周期任务用 `timer.set`，不用 `setInterval`；在 worker 启动时重新注册。\n- 后台里调用 `location.getCurrent` 传 `prompt: false`；不要在后台调 `browser.open` / `web.openAuthFlow` / `ui.confirm`。\n- 用 `allowedHosts` 精确列出所需域名（重定向目标域名也要列）。\n- 凭据类数据（token、票据等）只存 `storage`，并显式传 `secure: true`（键名含 `token`/`session` 等字样时宿主也会强制加密，但不要依赖这一点）；不要写进日志、`log_box` 或通知。\n- 大数据（图片、长列表）注意 512 KB 载荷上限：图片压缩后再 `dataUri`，长列表分页并用 `footer` 加载更多。\n- 不要尝试在原生 UI 描述 里传颜色、字号。\n- 不要硬编码用户学号、姓名等；用 `host.info` / `data.courses` 获取。\n- 不要假设 worker 一直在后台运行；它会随 App 暂停、随升级重启。"
      }
    ]
  }
];
