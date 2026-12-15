(function () {
'use strict';
const limit = 2097152;
const permissions = 'net:public storage notify location scanner data:courses browser:open net:fetch auth:sso web:auth'.split(' ');
const high = ['auth:sso','web:auth','net:fetch','location'];
const slots = ['life.topCards','life.middleCards','life.cards','profile.cards'];
const icons = 'rate_review forum extension apps explore bookmark star qr_code'.split(' ');
const roles = 'navNotice navLife navToday navMap navProfile space classroom rollcall exam todo course dorm grades academic rank sport xuegong jwgl scheduleToday'.split(' ');
const palette = 'usstRed usstRedText bg card textPrimary textSecondary textMuted border borderStrong divider surfaceMuted surfaceSubtle surfaceFaint redTint redTintBg redWash fill label iconMuted scrim pressOverlay shadow segmentSelected hud success successText successBg successFaint successBorder successBorderSoft warning warningText warningBg warningFaint warningBorder danger dangerBg dangerBorder info infoBg star mapAccent'.split(' ');
const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const trim = v => String(v ?? '').trim();
const size = s => new TextEncoder().encode(s).length;
const modeOf = m => trim(m.uiMode).toLowerCase() || 'webview';

function checkTheme(t, fail) {
  function dict(v,path) {
    if (obj(v)) return v;
    fail(path+' 必须为对象');
    return {};
  }
  function list(v,path,max) {
    if (!Array.isArray(v)) { fail(path+' 必须为数组'); return []; }
    if (v.length>max) fail(path+' 最多 '+max+' 项');
    return v.slice(0,max);
  }
  function color(v,path) {
    if (!/^#(?:[\da-f]{6}|[\da-f]{8})$/i.test(trim(v))) fail(path+' 颜色须为 #RRGGBB 或 #AARRGGBB');
  }
  if (!obj(t)) return fail('主题模式需要 theme 配置对象');
  if ([...trim(t.displayName)].length>32) fail('displayName 最多 32 字');
  const style = dict(t.style ?? {},'style');
  for (const k of ['usesMultiAccent','cardBordered','navPillIndicator','searchFilled'])
    if (style[k]!=null && typeof style[k]!=='boolean') fail('style.'+k+' 必须为布尔值');
  list(t.previewSwatches ?? [],'previewSwatches',8).forEach((v,i)=>color(v,'previewSwatches['+i+']'));
  let count = 0;
  for (const side of ['light','dark']) {
    const f = dict(t[side] ?? {},side);
    const p = dict(f.palette ?? f,side+'.palette');
    for (const key of palette) if (p[key]!=null) {
      count++;
      color(p[key],side+'.'+key);
    }
    const notices = Object.entries(dict(f.noticeKind ?? {},side+'.noticeKind'));
    if (notices.length>32) fail(side+'.noticeKind 最多 32 项');
    for (const [k,v] of notices) if (k.trim()) {
      count++;
      color(v,side+'.noticeKind.'+k);
    }
    for (const [k,v] of Object.entries(dict(f.roleAccents ?? {},side+'.roleAccents'))) {
      const path = side+'.roleAccents.'+k;
      if (!roles.includes(k.trim())) { fail('未知主题角色 '+path); continue; }
      count++;
      const r = dict(v,path);
      for (const key of ['fg','bg','border']) if (key!=='border'||r.border!=null) color(r[key],path+'.'+key);
    }
    list(f.coursePalettes ?? [],side+'.coursePalettes',32).forEach((v,i)=>{
      count++;
      const path = side+'.coursePalettes['+i+']';
      const c = dict(v,path);
      for (const k of ['bg','border','text','subText','accent']) color(c[k],path+'.'+k);
    });
  }
  if (!count) fail('theme 至少要定义一项有效的 light 或 dark 配色');
}

function pack(input={}) {
  const errors=[], warnings=[];
  const fail = msg => errors.push(msg);
  const m = obj(input?.manifest) ? input.manifest : {};
  if (m!==input?.manifest) fail('manifest.json 必须为对象');
  function array(k,lower=false) {
    const a = m[k] ?? [];
    if (!Array.isArray(a)) { fail(k+' 必须为数组'); return []; }
    return [...new Set(a.map(x=>lower?trim(x).toLowerCase():trim(x)))];
  }
  const id=trim(m.id), name=trim(m.name), version=trim(m.version), uiMode=modeOf(m);
  const minHostApi=m.minHostApi ?? (uiMode==='theme'?5:1);
  if ('schemaVersion' in m && m.schemaVersion!==1) fail('schemaVersion 必须为数字 1');
  if (!Number.isInteger(minHostApi)||minHostApi<1||minHostApi>5) fail('minHostApi 必须是 1 至 5 的整数');
  if (!/^[a-z0-9][a-z0-9._-]{2,63}$/.test(id)) fail('id 需为 3～64 位小写字母、数字、点、下划线或短横线，且以字母或数字开头');
  if (!name) fail('name 不能为空');
  if (!version) fail('version 不能为空');
  const perms=array('permissions'), hooks=array('hooks'), hosts=array('allowedHosts',true), cards=array('cardSlots');
  for (const x of perms) if (!permissions.includes(x)) fail('未知权限 permissions：'+x);
  for (const x of hooks) if (!/^[a-zA-Z0-9._-]{2,64}$/.test(x)) fail('hooks 名称不合法：'+x);
  for (const x of hosts) if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(x)||!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(x))
    fail('allowedHosts 需填写完整域名，禁止 IP、localhost、通配符及路径：'+x);
  for (const x of cards) if (!slots.includes(x)) fail('未知 cardSlots 槽位：'+x);
  if (cards.length && uiMode!=='native') fail('cardSlots 仅限 native 模式');
  const nav=m.navSlot;
  if (nav!=null) {
    if (!obj(nav)) fail('navSlot 必须为对象');
    else {
      if (!['nav.slot3','nav.todayAction'].includes(trim(nav.slot))) fail('navSlot.slot 仅支持 nav.slot3 或 nav.todayAction');
      if (!trim(nav.label)||[...trim(nav.label)].length>8) fail('navSlot.label 需为 1～8 字');
      if (!icons.includes(trim(nav.icon ?? 'extension'))) fail('navSlot.icon 仅支持 '+icons.join('、'));
    }
  }
  const data={schemaVersion:1,id,name,version,minHostApi,description:trim(m.description),permissions:perms,hooks,uiMode};
  if (hosts.length) data.allowedHosts=hosts;
  if (cards.length) data.cardSlots=cards;
  if (nav!=null) data.navSlot=nav;
  for (const key of ['workerHtml','uiHtml']) {
    const v=input?.[key] ?? m[key];
    if (v!=null && typeof v!=='string') fail(key+' 必须为字符串');
    else if (trim(v)) data[key]=v;
  }
  const theme=input?.theme ?? (typeof m.theme==='string'?undefined:m.theme);
  if (theme!=null) data.theme=theme;
  if (uiMode==='theme') {
    checkTheme(theme,fail);
    if (data.workerHtml||data.uiHtml||m.worker||m.ui) fail('theme 不允许包含 workerHtml 或 uiHtml');
    for (const k of ['permissions','hooks','allowedHosts','cardSlots']) if (data[k]?.length) fail('theme 不允许声明 '+k);
    if (nav!=null) fail('theme 不允许声明 navSlot');
  } else {
    if (!['native','webview'].includes(uiMode)) fail('uiMode 仅支持 native、webview、theme');
    if (theme!=null||m.theme!=null) fail('只有 theme 模式可包含 theme 配置');
    if (uiMode==='native'&&!data.workerHtml) fail('native 必须提供 workerHtml');
    else if (!data.workerHtml&&!data.uiHtml) fail('请填写 workerHtml 或 uiHtml');
    if (nav!=null&&uiMode==='webview'&&!data.uiHtml) fail('webview 声明 navSlot 时必须有 uiHtml');
  }
  if (minHostApi<(uiMode==='theme'?5:uiMode==='native'?3:1)) warnings.push('请按使用的特性提高 minHostApi');
  if (!hosts.length && perms.some(p=>['net:public','net:fetch','auth:sso','web:auth'].includes(p))) warnings.push('请在 allowedHosts 中列出请求或回调域名');
  const highRiskPermissions=perms.filter(p=>high.includes(p));
  if (highRiskPermissions.length) warnings.push('高敏权限默认关闭，需用户逐项授权');
  const payload=JSON.stringify(data), envelope=JSON.stringify({format:'ltplug',payload});
  const bytes=size(envelope);
  if (bytes>limit) fail('包体超过 2 MB，请压缩资源');
  return {ok:!errors.length,errors,warnings,payload,envelope,ltplug:envelope,bytes,highRiskPermissions,permissions:perms.filter(x=>permissions.includes(x))};
}

function parse(raw) {
  if (typeof raw!=='string') raw=JSON.stringify(raw);
  if (size(raw)>limit) throw Error('文件超过 2 MB');
  function read(s) {
    try { return JSON.parse(s.trim()); }
    catch { throw Error('无法解析 JSON，请检查引号、逗号和文件编码'); }
  }
  let p=read(raw);
  if (obj(p)&&('payload' in p||'format' in p)) {
    if (p.format!=='ltplug'||typeof p.payload!=='string') throw Error('信封需要 format 为 ltplug 且 payload 为 JSON 字符串');
    p=read(p.payload);
  }
  if (!obj(p)||p.schemaVersion!==1) throw Error('载荷 schemaVersion 必须为数字 1');
  const {workerHtml,uiHtml,theme,...manifest}=p;
  return {manifest,workerHtml,uiHtml,theme};
}

// Source manifests can omit schemaVersion. Serialized payloads cannot.
function validate(raw) {
  try {
    if (obj(raw) && 'manifest' in raw) return pack(raw);
    const text=typeof raw==='string'?raw:JSON.stringify(raw);
    const input=parse(text);
    const report=pack(input);
    return {...report,input,sourceBytes:size(text)};
  } catch (error) {
    return {ok:false,errors:[error.message],warnings:[],permissions:[],highRiskPermissions:[]};
  }
}

const base={version:'1.0.0',permissions:[],hooks:[]};
const templates={
  native:{
    manifest:{...base,id:'com.example.counter',name:'随手计数',minHostApi:3,uiMode:'native'},
    workerHtml:`<!doctype html>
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
</script></body></html>`
  },
  theme:{
    manifest:{...base,id:'com.example.iris',name:'鸢尾',minHostApi:5,uiMode:'theme'},
    theme:{displayName:'鸢尾',previewSwatches:['#6241B5','#C7B5FF'],
      light:{palette:{usstRed:'#6241B5',usstRedText:'#503596',bg:'#F8F6FF'}},
      dark:{palette:{usstRed:'#C7B5FF',usstRedText:'#DBCFFF',bg:'#151222'}}}
  },
  webview:{
    manifest:{...base,id:'com.example.hello',name:'沙箱问候',minHostApi:1,uiMode:'webview'},
    uiHtml:`<!doctype html>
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
</script></body></html>`
  }
};
const api={pack,parse,unpack:parse,validate,templates,limit,modeOf,palette,roles};
if (typeof window!=='undefined') window.LitangPacker=api;
if (typeof module!=='undefined') {
  module.exports=api;
  module.exports.pack=pack;
  module.exports.parse=parse;
  module.exports.validate=validate;
  module.exports.unpack=parse;
  module.exports.templates=templates;
}
})();
