(function () {
'use strict';
const limit = 2097152;
const schemaVersion = 2;
const minHostApi = 8;
const minArchiveHostApi = 9;
const maxHostApi = 10;
const maxIconBytes = 65536;
const maxIconDataUriLength = 98304;
const permissions = [
  'net:public',
  'net:fetch',
  'auth:sso',
  'web:auth',
  'storage',
  'notify',
  'location',
  'scanner',
  'data:profile',
  'data:calendar',
  'data:places',
  'data:notices',
  'data:courses',
  'data:schedule',
  'data:courseHistory',
  'browser:open',
];
const high = ['auth:sso', 'web:auth', 'net:fetch', 'location', 'data:courseHistory'];
const slots = ['home.top', 'life.top', 'life.bottom', 'profile.cards'];
const navSlots = [
  'nav.slot3',
  'nav.reselect.home',
  'nav.reselect.life',
  'nav.reselect.today',
  'nav.reselect.profile',
];
const icons = [
  'home', 'dashboard', 'apps', 'widgets', 'layers', 'explore', 'list',
  'grid_view', 'menu', 'more_horiz', 'arrow_forward', 'open_in_new', 'extension',
  'add', 'edit', 'delete', 'search', 'filter', 'sort', 'refresh', 'sync',
  'check', 'close', 'copy', 'share', 'download', 'upload', 'send', 'play',
  'pause', 'restart', 'tune', 'settings',
  'calendar', 'event', 'today', 'schedule', 'timer', 'alarm', 'history',
  'school', 'book', 'article', 'local_library', 'assignment', 'calculate',
  'science', 'translate', 'rate_review',
  'restaurant', 'coffee', 'storefront', 'shopping_bag', 'wallet', 'credit_card',
  'receipt', 'event_seat', 'building', 'wifi', 'bolt',
  'forum', 'chat', 'mail', 'phone', 'notifications', 'person', 'group',
  'bookmark', 'bookmark_outline', 'star', 'star_outline', 'favorite',
  'favorite_border', 'thumb_up',
  'description', 'folder', 'link', 'tag', 'label', 'code', 'terminal',
  'palette', 'brush', 'sparkles', 'qr_code', 'photo', 'videocam', 'music_note',
  'cloud', 'wb_sunny',
  'map', 'location', 'pin', 'radar', 'directions_bus', 'directions_walk',
  'info', 'warning', 'help', 'feedback', 'bug_report', 'visibility', 'lock',
  'key', 'shield', 'logout', 'trending_up', 'analytics',
];
const roles = 'navNotice navLife navToday navMap navProfile space classroom rollcall exam todo course dorm grades academic rank sport xuegong jwgl scheduleToday'.split(' ');
const palette = 'usstRed usstRedText bg card textPrimary textSecondary textMuted border borderStrong divider surfaceMuted surfaceSubtle surfaceFaint redTint redTintBg redWash fill label iconMuted scrim pressOverlay shadow segmentSelected hud success successText successBg successFaint successBorder successBorderSoft warning warningText warningBg warningFaint warningBorder danger dangerBg dangerBorder info infoBg star mapAccent'.split(' ');
const hostPattern = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/;
const ipv4Pattern = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const validTldPattern = /\.[a-z]{2,}$/;
const controlChars = /[\x00-\x1f\x7f]/;
const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const trim = v => String(v ?? '').trim();
const size = s => new TextEncoder().encode(s).length;
const modeOf = m => trim(m.uiMode).toLowerCase() || 'webview';

function isValidAllowedHostEntry(raw) {
  const host = trim(raw).toLowerCase();
  if (!host || host === 'localhost' || ipv4Pattern.test(host) || !validTldPattern.test(host)) {
    return false;
  }
  if (host.startsWith('*.')) {
    const suffix = host.slice(2);
    if (!suffix || suffix.includes('*') || suffix === 'localhost' ||
        ipv4Pattern.test(suffix) || !validTldPattern.test(suffix) || !hostPattern.test(suffix)) {
      return false;
    }
    return suffix.split('.').length >= 3;
  }
  return hostPattern.test(host);
}

function checkImageDataUri(raw, path, fail) {
  const s = trim(raw);
  if (!s || s.length > maxIconDataUriLength) {
    fail(path + ' Data URI 为空或超过 96 KB 上限');
    return;
  }
  const isPng = s.startsWith('data:image/png;base64,');
  const isWebp = s.startsWith('data:image/webp;base64,');
  if (!isPng && !isWebp) {
    fail(path + ' 仅支持 PNG 或 WebP 的 Base64 Data URI（不支持外链或 SVG）');
    return;
  }
  const comma = s.indexOf(',');
  const b64 = s.slice(comma + 1).replace(/\s+/g, '');
  if (!b64) {
    fail(path + ' Base64 内容为空');
    return;
  }
  try {
    const rawBytes = typeof atob === 'function'
      ? atob(b64)
      : Buffer.from(b64, 'base64').toString('binary');
    if (rawBytes.length < 1 || rawBytes.length > maxIconBytes) {
      fail(path + ' 图标解码体积须在 1 B ~ 64 KB 之间');
      return;
    }
    const b = i => rawBytes.charCodeAt(i);
    if (isPng && !(rawBytes.length >= 8 && b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47 && b(4) === 0x0d && b(5) === 0x0a && b(6) === 0x1a && b(7) === 0x0a)) {
      fail(path + ' 文件头与 PNG 格式不符');
    }
    if (isWebp && !(rawBytes.length >= 12 && b(0) === 0x52 && b(1) === 0x49 && b(2) === 0x46 && b(3) === 0x46 && b(8) === 0x57 && b(9) === 0x45 && b(10) === 0x42 && b(11) === 0x50)) {
      fail(path + ' 文件头与 WebP 格式不符');
    }
  } catch {
    fail(path + ' Base64 编码损坏');
  }
}

function checkIcon(icon, fail) {
  if (icon == null) return;
  if (typeof icon === 'string') {
    const v = trim(icon);
    if (!v) return fail('icon 不能为空');
    if (v.startsWith('data:image/')) {
      checkImageDataUri(v, 'icon', fail);
      return;
    }
    if (!icons.includes(v)) {
      fail('不支持的 icon 名称或格式：' + v + '（ZIP 包本地 .png/.webp 路径请使用 tools/plugin/pack.mjs）');
    }
    return;
  }
  if (!obj(icon)) return fail('icon 须为字符串或对象');
  if (icon.role != null && trim(icon.role) && !roles.includes(trim(icon.role))) {
    fail('不支持的 icon.role 语义色角色：' + trim(icon.role));
  }
  const hasDataUri = icon.dataUri != null || icon.image != null;
  const hasEmoji = icon.emoji != null;
  const hasName = icon.name != null;
  const provided = (hasDataUri ? 1 : 0) + (hasEmoji ? 1 : 0) + (hasName ? 1 : 0);
  if (provided !== 1) {
    fail('icon 对象须在 dataUri/image、emoji、name 中恰好指定一项（ZIP 包 file 字段请使用 tools/plugin/pack.mjs）');
    return;
  }
  if (hasDataUri) {
    const uri = icon.dataUri ?? icon.image;
    if (typeof uri !== 'string') fail('icon.dataUri 必须为字符串');
    else checkImageDataUri(uri, 'icon.dataUri', fail);
  } else if (hasEmoji) {
    const emoji = trim(icon.emoji);
    if (!emoji || [...emoji].length > 8 || controlChars.test(emoji)) {
      fail('icon.emoji 须为 1~8 个可见字符');
    }
  } else if (hasName) {
    const name = trim(icon.name);
    if (!icons.includes(name)) fail('不支持的 icon.name：' + name);
  }
}

function checkTheme(t, fail) {
  function dict(v, path) {
    if (obj(v)) return v;
    fail(path + ' 必须为对象');
    return {};
  }
  function list(v, path, max) {
    if (!Array.isArray(v)) { fail(path + ' 必须为数组'); return []; }
    if (v.length > max) fail(path + ' 最多 ' + max + ' 项');
    return v.slice(0, max);
  }
  function color(v, path) {
    if (!/^#(?:[\da-f]{6}|[\da-f]{8})$/i.test(trim(v))) fail(path + ' 颜色须为 #RRGGBB 或 #AARRGGBB');
  }
  if (!obj(t)) return fail('主题模式需要 theme 配置对象');
  if ([...trim(t.displayName)].length > 32) fail('displayName 最多 32 字');
  const style = dict(t.style ?? {}, 'style');
  for (const k of ['usesMultiAccent', 'cardBordered', 'navPillIndicator', 'searchFilled'])
    if (style[k] != null && typeof style[k] !== 'boolean') fail('style.' + k + ' 必须为布尔值');
  list(t.previewSwatches ?? [], 'previewSwatches', 8).forEach((v, i) => color(v, 'previewSwatches[' + i + ']'));
  let count = 0;
  for (const side of ['light', 'dark']) {
    const f = dict(t[side] ?? {}, side);
    const p = dict(f.palette ?? f, side + '.palette');
    for (const key of palette) if (p[key] != null) {
      count++;
      color(p[key], side + '.' + key);
    }
    const notices = Object.entries(dict(f.noticeKind ?? {}, side + '.noticeKind'));
    if (notices.length > 32) fail(side + '.noticeKind 最多 32 项');
    for (const [k, v] of notices) if (k.trim()) {
      count++;
      color(v, side + '.noticeKind.' + k);
    }
    for (const [k, v] of Object.entries(dict(f.roleAccents ?? {}, side + '.roleAccents'))) {
      const path = side + '.roleAccents.' + k;
      if (!roles.includes(k.trim())) { fail('未知主题角色 ' + path); continue; }
      count++;
      const r = dict(v, path);
      for (const key of ['fg', 'bg', 'border']) if (key !== 'border' || r.border != null) color(r[key], path + '.' + key);
    }
    list(f.coursePalettes ?? [], side + '.coursePalettes', 32).forEach((v, i) => {
      count++;
      const path = side + '.coursePalettes[' + i + ']';
      const c = dict(v, path);
      for (const k of ['bg', 'border', 'text', 'subText', 'accent']) color(c[k], path + '.' + k);
    });
  }
  if (!count) fail('theme 至少要定义一项有效的 light 或 dark 配色');
}

function pack(input = {}) {
  const errors = [], warnings = [];
  const fail = msg => errors.push(msg);
  const m = obj(input?.manifest) ? input.manifest : {};
  if (m !== input?.manifest) fail('manifest.json 必须为对象');
  function array(k, lower = false) {
    const a = m[k] ?? [];
    if (!Array.isArray(a)) { fail(k + ' 必须为数组'); return []; }
    return [...new Set(a.map(x => lower ? trim(x).toLowerCase() : trim(x)).filter(Boolean))];
  }
  const id = trim(m.id), name = trim(m.name), version = trim(m.version), uiMode = modeOf(m);
  const declaredApi = m.minHostApi;
  const effectiveMinHostApi = declaredApi === undefined ? minHostApi : declaredApi;
  if ('schemaVersion' in m && m.schemaVersion !== schemaVersion) {
    if (typeof m.schemaVersion === 'number' && m.schemaVersion < schemaVersion) {
      fail('扩展包协议版本已过旧（当前需要 schemaVersion ' + schemaVersion + '），请升级清单后重新打包');
    } else {
      fail('schemaVersion 必须为数字 ' + schemaVersion);
    }
  }
  if (!Number.isInteger(effectiveMinHostApi) || effectiveMinHostApi < minHostApi || effectiveMinHostApi > maxHostApi) {
    fail('schemaVersion ' + schemaVersion + ' 要求 minHostApi 为 ' + minHostApi + ' 至 ' + maxHostApi + ' 的整数');
  }
  if (!/^[a-z0-9][a-z0-9._-]{2,63}$/.test(id)) fail('id 需为 3～64 位小写字母、数字、点、下划线或短横线，且以字母或数字开头');
  if (!name) fail('name 不能为空');
  if (!version) fail('version 不能为空');
  const perms = array('permissions'), hosts = array('allowedHosts', true), cards = array('cardSlots');
  if (Array.isArray(m.hooks) && m.hooks.length > 0) {
    warnings.push('schemaVersion 2 已移除 hooks / registerHook，该字段不会写入输出载荷');
  }
  for (const x of perms) if (!permissions.includes(x)) fail('未知权限 permissions：' + x);
  for (const x of hosts) if (!isValidAllowedHostEntry(x)) {
    fail('allowedHosts 包含非法域名（支持完整域名或后缀至少 3 段的安全通配符 *.a.b.c，禁止 IP、localhost 与过宽域）：' + x);
  }
  for (const x of cards) if (!slots.includes(x)) fail('未知 cardSlots 槽位：' + x);
  if (cards.length && uiMode !== 'native') fail('cardSlots 仅限 native 模式');
  const nav = m.navSlot;
  if (nav != null) {
    if (!obj(nav)) fail('navSlot 必须为对象');
    else {
      if (!navSlots.includes(trim(nav.slot))) fail('navSlot.slot 仅支持 ' + navSlots.join('、'));
      if (!trim(nav.label) || [...trim(nav.label)].length > 8) fail('navSlot.label 需为 1～8 字');
      if (!icons.includes(trim(nav.icon ?? 'extension'))) fail('navSlot.icon 不在统一图标白名单中：' + trim(nav.icon ?? 'extension'));
    }
  }
  checkIcon(m.icon, fail);

  const data = {
    schemaVersion,
    id,
    name,
    version,
    minHostApi: effectiveMinHostApi,
    description: trim(m.description),
    permissions: perms,
  };
  if (hosts.length) data.allowedHosts = hosts;
  if (nav != null) data.navSlot = nav;
  if (m.icon != null) data.icon = m.icon;
  if (m.uiMode !== undefined && trim(m.uiMode)) data.uiMode = uiMode;
  if (cards.length) data.cardSlots = cards;
  for (const key of ['workerHtml', 'uiHtml']) {
    const v = input?.[key] ?? m[key];
    if (v != null && typeof v !== 'string') fail(key + ' 必须为字符串');
    else if (trim(v)) data[key] = v;
  }
  const theme = input?.theme ?? (typeof m.theme === 'string' ? undefined : m.theme);
  if (theme != null) data.theme = theme;
  if (uiMode === 'theme') {
    checkTheme(theme, fail);
    if (data.workerHtml || data.uiHtml || m.worker || m.ui) fail('theme 不允许包含 workerHtml 或 uiHtml');
    for (const k of ['permissions', 'allowedHosts', 'cardSlots']) if (data[k]?.length) fail('theme 不允许声明 ' + k);
    if (nav != null) fail('theme 不允许声明 navSlot');
  } else {
    if (!['native', 'webview'].includes(uiMode)) fail('uiMode 仅支持 native、webview、theme');
    if (theme != null || m.theme != null) fail('只有 theme 模式可包含 theme 配置');
    if (uiMode === 'native' && !data.workerHtml) fail('native 必须提供 workerHtml');
    else if (!data.workerHtml && !data.uiHtml) fail('请填写 workerHtml 或 uiHtml');
    if (nav != null && uiMode === 'webview' && !data.uiHtml) fail('webview 声明 navSlot 时必须有 uiHtml');
  }
  if (perms.includes('data:schedule') && Number.isInteger(effectiveMinHostApi) && effectiveMinHostApi < 10) {
    warnings.push('使用了 Host API v10 新增的 data:schedule 权限，建议将 minHostApi 设为 10');
  }
  if (!hosts.length && perms.some(p => ['net:public', 'net:fetch', 'auth:sso', 'web:auth'].includes(p))) {
    warnings.push('请在 allowedHosts 中列出请求或回调域名');
  }
  const highRiskPermissions = perms.filter(p => high.includes(p));
  if (highRiskPermissions.length) warnings.push('高敏权限默认关闭，需用户逐项授权');
  const payload = JSON.stringify(data), envelope = JSON.stringify({ format: 'ltplug', payload });
  const bytes = size(envelope);
  if (bytes > limit) fail('单文件 JSON 包体超过 2 MB；如需携带多文件静态资源，请使用 tools/plugin/pack.mjs --format zip（上限 64 MB，minHostApi >= 9）');
  return {
    ok: !errors.length,
    errors,
    warnings,
    payload,
    envelope,
    ltplug: envelope,
    bytes,
    highRiskPermissions,
    permissions: perms.filter(x => permissions.includes(x)),
  };
}

function parse(raw) {
  if (typeof raw !== 'string') raw = JSON.stringify(raw);
  if (size(raw) > limit) throw Error('文件超过 2 MB（多文件 ZIP 归档包请使用 tools/plugin/pack.mjs 校验）');
  function read(s) {
    try { return JSON.parse(s.trim()); }
    catch { throw Error('无法解析 JSON，请检查引号、逗号和文件编码（在线打包器仅解析 JSON 信封，暂不解压 ZIP 归档）'); }
  }
  let p = read(raw);
  if (obj(p) && ('payload' in p || 'format' in p)) {
    if (p.format !== 'ltplug' || typeof p.payload !== 'string') throw Error('信封需要 format 为 ltplug 且 payload 为 JSON 字符串');
    p = read(p.payload);
  }
  if (!obj(p) || p.schemaVersion !== schemaVersion) {
    if (obj(p) && typeof p.schemaVersion === 'number' && p.schemaVersion < schemaVersion) {
      throw Error('扩展包协议版本已过旧（当前需要 schemaVersion ' + schemaVersion + '）');
    }
    throw Error('载荷 schemaVersion 必须为数字 ' + schemaVersion);
  }
  const { workerHtml, uiHtml, theme, ...manifest } = p;
  return { manifest, workerHtml, uiHtml, theme };
}

// Source manifests can omit schemaVersion. Serialized payloads cannot.
function validate(raw) {
  try {
    if (obj(raw) && 'manifest' in raw) return pack(raw);
    const text = typeof raw === 'string' ? raw : JSON.stringify(raw);
    const input = parse(text);
    const report = pack(input);
    return { ...report, input, sourceBytes: size(text) };
  } catch (error) {
    return { ok: false, errors: [error.message], warnings: [], permissions: [], highRiskPermissions: [] };
  }
}

const base = { version: '1.0.0', minHostApi: 8, permissions: [] };
const templates = {
  native: {
    manifest: { ...base, id: 'com.example.counter', name: '随手计数', uiMode: 'native', icon: { name: 'star', role: 'academic' } },
    workerHtml: `<!doctype html>
<html><head><meta charset="utf-8"></head><body>
<script>
const B = window.LitangBridge;
let count = 0;
async function render() {
  try {
    await B.call('ui.render', { page: {
      title: '随手计数',
      blocks: [{
        type: 'status_card', title: '计数器',
        subtitle: '当前值 ' + count, icon: 'star',
        actions: [{ id: 'inc', label: '+1', tone: 'accent' }]
      }]
    } });
  } catch (err) { console.warn(err.code); }
}
B.on('ui.mount', render);
B.on('ui.action', ({ actionId }) => {
  if (actionId === 'inc') { count++; render(); }
});
render();
</script></body></html>`,
  },
  theme: {
    manifest: { ...base, id: 'com.example.iris', name: '鸢尾', uiMode: 'theme', icon: { emoji: '🌸', role: 'grades' } },
    theme: {
      displayName: '鸢尾',
      previewSwatches: ['#6241B5', '#C7B5FF'],
      light: { palette: { usstRed: '#6241B5', usstRedText: '#503596', bg: '#F8F6FF' } },
      dark: { palette: { usstRed: '#C7B5FF', usstRedText: '#DBCFFF', bg: '#151222' } },
    },
  },
  webview: {
    manifest: { ...base, id: 'com.example.hello', name: '沙箱问候', uiMode: 'webview', icon: { name: 'code', role: 'academic' } },
    uiHtml: `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>body { font: 16px system-ui; padding: 24px; color-scheme: light dark }</style>
</head><body>
<h1>你好，理堂</h1>
<button>查看宿主版本</button><p></p>
<script>
const B = window.LitangBridge;
B.on('theme', ({ palette }) => {
  document.body.style.background = palette.bg;
  document.body.style.color = palette.textPrimary;
});
document.querySelector('button').onclick = async () => {
  const out = document.querySelector('p');
  try { out.textContent = 'Host API v' + (await B.call('host.info')).apiVersion; }
  catch (err) { out.textContent = err.message; }
};
</script></body></html>`,
  },
};
const api = {
  pack,
  parse,
  unpack: parse,
  validate,
  templates,
  limit,
  schemaVersion,
  minHostApi,
  minArchiveHostApi,
  maxHostApi,
  permissions,
  highRiskPermissions: high,
  slots,
  navSlots,
  icons,
  modeOf,
  palette,
  roles,
  isValidAllowedHostEntry,
};
if (typeof window !== 'undefined') window.LitangPacker = api;
if (typeof module !== 'undefined') {
  module.exports = api;
  module.exports.pack = pack;
  module.exports.parse = parse;
  module.exports.validate = validate;
  module.exports.unpack = parse;
  module.exports.templates = templates;
}
})();
