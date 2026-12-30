'use strict';
const $=s=>document.querySelector(s);
const P=window.LitangPacker, docs=window.LitangDocs;
const modes=['native','theme','webview'], names=['Native','Theme','WebView'];
const packer={id:'packer',label:'在线校验与打包器',title:'在线校验与打包器',desc:'所有处理都在本地完成，支持 schemaVersion 2（Host API v8–v10）单文件 JSON 扩展包校验与打包。多文件 ZIP 扩展包（v9+）请使用仓库 tools/plugin/pack.mjs。',sections:['选择模板或导入','编辑源文件','校验与导出'].map(title=>({title,body:''}))};
const pages=[...docs,packer];
const paths={
 menu:'M3 6h18M3 12h18M3 18h18', search:'M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 moon:'M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z',
 overview:'M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 1-4-3-9-1zM12 5v16',
 quickstart:'M14 2 4 14h7l-1 8 10-12h-7z',
 manifest:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 5h4',
 sandbox:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',
 bridge:'M6 7 1 12l5 5M18 7l5 5-5 5M14 4l-4 16',
 'native-ui':'M3 3h18v18H3zM3 9h18M10 9v12',
 'slots-theme':'M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 reference:'M4 4h16v16H4zM8 9l3 3-3 3m5 0h3',
 packer:'M3 7 12 2l9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 5l9 4',
 arrow:'M4 12h16m-6-6 6 6-6 6', download:'M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6',
 copy:'M8 8h13v13H8zM16 5V3H3v13h2', toc:'M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1',
 native:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 theme:'M12 2a10 10 0 0 0 0 20c6 0-2-7 5-7 8 0 6-13-5-13ZM7 10h.6M11 6h.6M16 8h.6M7 15h.6',
 webview:'M2 4h20v16H2zM2 9h20M6 6.5h.2M9 6.5h.2M10 12l-3 2.5 3 2.5m4-5 3 2.5-3 2.5'
};
const icon=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const clean=s=>s.replace(/[\x60*]/g,'').replaceAll('¦','|');
const inline=s=>esc(s.replaceAll('¦','|')).replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
function markdown(src){
  const lines=src.split('\n');
  let out='';
  while(lines.length){
    const line=lines.shift().trim();
    if(!line)continue;
    if(line.startsWith('```')){
      const code=[];
      while(lines.length&&lines[0]!=='```')code.push(lines.shift());
      lines.shift();
      out+=`<div class="snippet"><div>${esc(line.slice(3))}<button data-copy>${icon('copy')}复制</button></div><pre><code>${esc(code.join('\n'))}</code></pre></div>`;
    }else if(line.startsWith('|')){
      const row=(l,t)=>'<tr>'+l.slice(1,-1).split('|').map(c=>`<${t}>${inline(c.trim())}</${t}>`).join('')+'</tr>';
      out+='<div class="table"><table><thead>'+row(line,'th')+'</thead><tbody>';
      lines.shift();
      while(lines[0]?.startsWith('|'))out+=row(lines.shift(),'td');
      out+='</tbody></table></div>';
    }else if(line.startsWith('- ')){
      out+='<ul><li>'+inline(line.slice(2))+'</li>';
      while(lines[0]?.trim().startsWith('- '))out+='<li>'+inline(lines.shift().trim().slice(2))+'</li>';
      out+='</ul>';
    }else if(line.startsWith('> '))out+='<blockquote>'+inline(line.slice(2))+'</blockquote>';
    else out+='<p>'+inline(line)+'</p>';
  }
  return out;
}
const system=matchMedia('(prefers-color-scheme: dark)');
let manual;
try{manual=localStorage.getItem('litang-mode')}catch{}
function scheme(){
  const dark=manual?manual==='dark':system.matches;
  document.documentElement.dataset.mode=dark?'dark':'light';
  $('#scheme').innerHTML=icon(dark?'sun':'moon');
  $('#scheme').title=dark?'切换至浅色':'切换至深色';
}
scheme();
system.onchange=scheme;
$('#scheme').onclick=()=>{
  manual=document.documentElement.dataset.mode==='dark'?'light':'dark';
  try{localStorage.setItem('litang-mode',manual)}catch{}
  scheme();
};
$('#menu').innerHTML=icon('menu');
$('#magnify').innerHTML=icon('search');
$('#direct').insertAdjacentHTML('afterbegin',icon('packer'));
const groups={0:'开发指南',3:'核心概念',5:'界面与外观',7:'资源与工具'};
$('#sidebar').innerHTML=pages.map((p,i)=>(groups[i]?'<h3>'+groups[i]+'</h3>':'')+
  `<a href="#${p.id}">${icon(p.id)}${p.label}</a>`).join('');
function drawer(open){
  document.body.classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',open);
  $('#shade').hidden=!open;
}
$('#menu').onclick=()=>drawer($('#shade').hidden);
$('#shade').onclick=()=>drawer(false);
$('#sidebar').onclick=()=>drawer(false);
matchMedia('(min-width:960px)').onchange=()=>drawer(false);

const copyLabel='复制纯 JSON';
function extra(action){
  if(action==='modes')return '<div class="cards">'+modes.map((k,i)=>`<a href="#quickstart/${i+1}"><span>${icon(k)}</span><strong>${names[i]}${i===0?'<small>推荐</small>':''}</strong><p>${['用声明式积木构建原生界面与信息卡片。','用 JSON 定义浅色与深色配色，无需脚本。','用内联 HTML、CSS 和 JS 自绘交互页面。'][i]}</p><em>查看示例 ${icon('arrow')}</em></a>`).join('')+'</div>';
  if(action==='cat')return `<a class="btn" href="templates/catppuccin-theme.ltplug" download>${icon('download')}下载 Catppuccin 主题包</a>`;
  if(modes.includes(action))return `<div class="actions"><button class="primary" data-open="${action}">在打包器中打开 ${icon('arrow')}</button><button data-json="${action}">${icon('copy')}${copyLabel}</button></div>`;
  return '';
}
const main=$('#content');
let current,sections=[];
function spy(){
  const idx=window.scrollY+innerHeight>=document.documentElement.scrollHeight-2?sections.length-1:Math.max(0,sections.filter(s=>s.getBoundingClientRect().top<=145).length-1);
  document.querySelectorAll('#toc a').forEach((a,i)=>a.classList.toggle('active',i===idx));
}
window.addEventListener('scroll',spy,{passive:true});
function render(){
  const [id,n]=location.hash.slice(1).split('/');
  const p=pages.find(x=>x.id===id)||docs[0], i=pages.indexOf(p);
  if(current!==p){
    current=p;
    document.title=p.title+' · 理堂扩展开发文档';
    document.querySelectorAll('#sidebar a').forEach(a=>{
      if(a.hash==='#'+p.id)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    $('#toc').innerHTML='<h3>'+icon('toc')+'本页目录</h3>'+p.sections.map((s,j)=>`<a href="#${p.id}/${j}">${esc(clean(s.title))}</a>`).join('');
    const hero=`<div class="intro"><span class="version">Host API v10</span><h1>${p.title}</h1><p>${p.desc}</p>`+(i===0?`<a class="btn primary" href="#quickstart">快速上手 ${icon('arrow')}</a>${$('#art').innerHTML}`:'')+'</div>';
    main.className=p.id;
    main.innerHTML=hero+p.sections.map((s,j)=>`<section class="${s.action||''}"><h2>${s.action==='risk'||s.action==='danger'?icon('sandbox'):''}${esc(clean(s.title))}</h2>${p===packer?editor(j):markdown(s.body)+extra(s.action)}</section>`).join('')+
      '<footer>'+[pages[i-1],pages[i+1]].map((x,j)=>x?`<a href="#${x.id}">${j?'下一章 · '+x.label+' →':'← '+x.label}</a>`:'<span></span>').join('')+'</footer>';
    if(p===packer)bindEditor();
    sections=[...main.querySelectorAll('section')];
  }
  if(sections[Number(n)])sections[Number(n)].scrollIntoView();
  else window.scrollTo(0,0);
  spy();
}
let timer;
function toast(s){
  clearTimeout(timer);
  $('#toast').textContent=s;
  $('#toast').hidden=false;
  timer=setTimeout(()=>$('#toast').hidden=true,2600);
}
async function copy(text){
  try{await navigator.clipboard.writeText(text)}
  catch{
    const box=document.createElement('textarea');
    box.value=text;
    document.body.append(box);
    box.select();
    let ok=false;
    try{ok=document.execCommand('copy')}catch{}
    if(!ok){toast('请手动复制所选内容');box.onblur=()=>box.remove();return}
    box.remove();
  }
  toast('已复制到剪贴板');
}
main.onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.hasAttribute('data-copy'))copy(b.closest('.snippet').querySelector('code').textContent);
  if(b.dataset.json)copy(P.pack(P.templates[b.dataset.json]).payload);
  if(b.dataset.open&&replaceDraft(P.templates[b.dataset.open]))location.hash='packer';
};

const query=$('#query'),results=$('#results');
function hideSearch(){results.hidden=true}
function search(){
  const term=query.value.trim().toLowerCase();
  if(!term)return hideSearch();
  const hits=[];
  for(const p of pages){
    for(const [i,s] of p.sections.entries()){
      const title=(p.title.includes(p.label)?p.title:p.label+' / '+p.title)+' · '+clean(s.title);
      const body=clean((i===0?p.desc+' ':'')+s.body+' '+(s.action==='modes'?names.join(' '):'')).replace(/\s+/g,' ');
      const pos=body.toLowerCase().indexOf(term);
      const rank=title.toLowerCase().includes(term)||p.label.toLowerCase().includes(term)?0:1;
      if(pos<0&&rank)continue;
      const mark=t=>{
        const a=t.toLowerCase().indexOf(term);
        return a<0?esc(t):esc(t.slice(0,a))+'<mark>'+esc(t.slice(a,a+term.length))+'</mark>'+esc(t.slice(a+term.length));
      };
      const start=Math.max(0,pos-22);
      hits.push({rank,html:`<a href="#${p.id}/${i}"><strong>${mark(title)}</strong><span>${start?'…':''}${mark(body.slice(start,start+92))}</span></a>`});
    }
  }
  results.innerHTML=hits.sort((a,b)=>a.rank-b.rank).map(h=>h.html).join('')||'<p>没有匹配内容，请换个关键词。</p>';
  results.hidden=false;
}
query.oninput=query.onfocus=search;
document.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(a||!e.target.closest('.search'))hideSearch();
  if(a?.hash&&a.hash===location.hash)render();
});
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();query.focus();query.select()}
  if(e.key==='Escape'){hideSearch();drawer(false);query.blur()}
  if(results.hidden||!e.target.closest('.search'))return;
  if(e.key==='Enter'&&e.target===query){e.preventDefault();results.querySelector('a')?.click()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    const items=[query,...results.querySelectorAll('a')];
    items[(items.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();
  }
});

const fields={manifest:'manifest.json',workerHtml:'worker.html',uiHtml:'ui.html',theme:'theme.json'};
let draft={},dirty=false,result;
function editor(j){
  if(j===0)return '<div class="actions">'+modes.map((k,i)=>`<button data-template="${k}">${icon(k)}${names[i]}</button>`).join('')+
    '</div><button id="drop">'+icon('download')+'拖入或选择 .ltplug / .json 文件</button><input type="file" id="file" accept=".ltplug,.json" hidden><p class="bad" id="fileError" role="alert"></p>';
  if(j===1)return '<p>修改 uiMode 切换模式。切换后请清空不兼容的内容。草稿仅在本页保留。</p>'+
    Object.entries(fields).map(([k,label])=>`<label class="field">${label}<textarea spellcheck="false" id="${k}" rows="${k==='manifest'?10:13}"></textarea></label>`).join('');
  return `<div id="report" aria-live="polite"></div><div class="actions"><button id="check">重新校验</button><button id="download" class="primary">${icon('download')}下载 .ltplug</button><button id="payload">${icon('copy')}${copyLabel}（手机剪贴板直导）</button></div>`;
}
function replaceDraft(input){
  if(dirty&&!confirm('载入会替换当前编辑内容。确定继续？'))return false;
  draft={};
  for(const k in fields){
    const val=input[k];
    draft[k]=val==null?'':k.endsWith('Html')&&typeof val==='string'?val:JSON.stringify(val,null,2);
  }
  dirty=false;
  if(current===packer)populate();
  return true;
}
function populate(){
  for(const k in fields)$('#'+k).value=draft[k];
  $('#fileError').textContent='';
  check();
}
function check(){
  let file='manifest.json';
  try{
    const manifest=JSON.parse(draft.manifest);
    const mode=P.modeOf(manifest??{});
    for(const k of ['workerHtml','uiHtml','theme']){
      const active=(mode==='theme')===(k==='theme');
      const area=$('#'+k);
      area.parentElement.hidden=!active&&!draft[k].trim();
      area.rows=k==='uiHtml'&&mode==='native'&&!draft[k]?3:12;
      area.placeholder=k==='uiHtml'&&mode==='native'?'可选，用于二级网页':'请输入 '+fields[k];
    }
    file='theme.json';
    const theme=draft.theme.trim()?JSON.parse(draft.theme):undefined;
    result=P.pack({manifest,theme,workerHtml:draft.workerHtml||undefined,uiHtml:draft.uiHtml||undefined});
  }catch(err){
    result={errors:[file+' 无法解析，请检查 JSON 格式。'+err.message],warnings:[],bytes:0,permissions:[],highRiskPermissions:[]};
  }
  const {ok,errors,warnings,bytes,permissions,highRiskPermissions:high}=result;
  const tags=a=>a.map(p=>'<code>'+esc(p)+'</code>').join(' ')||'无';
  const messages=(arr,cls)=>arr.slice(0,40).map(s=>`<p class="${cls}">${esc(s)}</p>`).join('')+(arr.length>40?'另有 '+(arr.length-40)+' 项，请分批修正':'');
  $('#report').innerHTML=`<div><strong class="${ok?'good':'bad'}">${ok?'✓ 校验通过':'校验未通过 · '+errors.length+' 项'}</strong><span>${(bytes/1024).toFixed(2)} KB / 2048 KB</span></div>
    <progress max="${P.limit}" value="${bytes}"></progress><p>普通权限　${tags(permissions.filter(p=>!high.includes(p)))}</p>
    <p class="${high.length?'bad':''}">高敏权限　${tags(high)}</p>${messages(errors,'bad')}${messages(warnings,'warn')}`;
  $('#download').disabled=$('#payload').disabled=!ok;
}
async function importFile(f){
  if(!f)return;
  try{
    if(f.size>P.limit)throw Error('文件超过 2 MB');
    const raw=await f.text();
    const source=JSON.parse(raw.replace(/^\uFEFF/,''));
    let input;
    if(source?.id&&!('schemaVersion' in source)&&!('format' in source)&&!('payload' in source)&&!('workerHtml' in source)&&!('uiHtml' in source)){
      input={manifest:source};
      if(source.theme && typeof source.theme==='object'){
        input.theme=source.theme;
        delete source.theme;
      }
    }else input=P.parse(raw);
    for(const k of ['workerHtml','uiHtml'])if(input[k]!=null&&typeof input[k]!=='string')throw Error(k+' 必须是字符串');
    if(current===packer&&replaceDraft(input))toast('已载入 '+f.name);
  }catch(e){
    if(current===packer)$('#fileError').textContent='导入失败，原稿已保留。'+(e instanceof SyntaxError?'请检查 JSON 格式。':e.message);
  }
}
function bindEditor(){
  const drop=$('#drop'), file=$('#file');
  drop.onclick=()=>file.click();
  file.onchange=()=>{importFile(file.files[0]);file.value=''};
  drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
  drop.ondragleave=()=>drop.classList.remove('over');
  drop.ondrop=e=>{e.preventDefault();drop.ondragleave();importFile(e.dataTransfer.files[0])};
  document.querySelectorAll('[data-template]').forEach(b=>b.onclick=()=>replaceDraft(P.templates[b.dataset.template]));
  for(const k in fields)$('#'+k).oninput=e=>{
    draft[k]=e.target.value;
    dirty=true;
    check();
  };
  $('#check').onclick=()=>{check();toast(result.ok?'校验通过':'请检查错误列表')};
  $('#payload').onclick=()=>copy(result.payload);
  $('#download').onclick=()=>{
    const url=URL.createObjectURL(new Blob([result.envelope],{type:'application/json'}));
    const a=document.createElement('a');
    a.href=url;
    a.download=JSON.parse(result.payload).id+'.ltplug';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
  populate();
}
replaceDraft(P.templates.native);
window.addEventListener('hashchange',render);
render();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>toast('离线缓存不可用'));

