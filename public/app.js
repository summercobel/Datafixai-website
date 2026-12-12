const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const parts = [
  {
    key:'bearing', name:'深沟球轴承', code:'6204', spec:'6204  /  20 × 47 × 14 mm',
    raw:['轴承 6204 深沟球','BEARING 6204 20*47*14','深沟球轴承 6204  d20'],
    fields:[['内径','20 mm'],['外径','47 mm'],['宽度','14 mm']],
    extra:'通过型号 6204 补齐内径、外径和宽度，并统一尺寸单位。'
  },
  {
    key:'bolt', name:'外六角螺栓', code:'M10 × 30', spec:'M10 × 30  /  8.8  /  DIN 933',
    raw:['外六角 M10*30 8.8 DIN933','HEX BOLT DIN933 M10X30 8.8','DIN 933 六角螺栓 10×30 8.8级'],
    fields:[['公称直径','10 mm'],['长度','30 mm'],['性能等级','8.8 级']],
    extra:'统一 M10 × 30 的不同写法，分别提取直径、长度和性能等级。'
  },
  {
    key:'gear', name:'直齿圆柱齿轮', code:'M2 / Z24', spec:'m 2  /  Z 24  /  Ø16 mm',
    raw:['直齿轮 2模 24齿 内孔16','SPUR GEAR M2 Z24 bore16','圆柱直齿轮 m=2 z=24 孔φ16'],
    fields:[['模数','2 mm'],['齿数','24 齿'],['孔径','16 mm']],
    extra:'把中英文混写的模数、齿数和孔径分别归入标准字段。'
  }
];
let selected = 0;
function records(part){return part.raw.map((text,j)=>'<div class="raw-row"><b>00'+(j+1)+'</b><span>'+text+'</span></div>').join('')}
function properties(part){return part.fields.map(([name,value])=>'<div><dt>'+name+'</dt><dd>'+value+'</dd></div>').join('')}
function selectPart(index){
  selected=(index+parts.length)%parts.length;
  const part=parts[selected];
  $('#objectName').textContent=part.name;
  $('#model').textContent=part.code;
  $('.showcase').dataset.object=part.key;
  $('#art').setAttribute('aria-label','数据颗粒汇聚成'+part.name+'，'+part.code);
  $('#counter').textContent='0'+(selected+1);
  $('.slide-count').style.setProperty('--pos',selected*100+'%');
  $$('#examples button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
  $('#thumb').src='./assets/'+part.key+'.webp';
  $('#rawRows').innerHTML=records(part);
  $('#partName').textContent=part.name;
  $('#spec').textContent=part.spec;
  $('#specList').innerHTML=properties(part);
  window.showSpecimen?.(part.key);
}
$('#previous').onclick=()=>selectPart(selected-1);
$('#next').onclick=()=>selectPart(selected+1);
$$('#examples button').forEach((btn,index)=>btn.onclick=()=>selectPart(index));
$('.showcase').addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();selectPart(selected+(e.key==='ArrowRight'?1:-1));
  }
});
let touchX,touchY;
$('.showcase').addEventListener('touchstart',e=>{touchX=e.touches[0].clientX;touchY=e.touches[0].clientY},{passive:true});
$('.showcase').addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)selectPart(selected+(dx<0?1:-1));
},{passive:true});
selectPart(0);
const mainLinks=$$('.nav a'), menu=$('#openNav');
function navOpen(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'收起菜单':'打开菜单');
  $('.mast').classList.toggle('expanded',open);
}
menu.onclick=()=>navOpen(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))navOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){navOpen(false); menu.focus()}});
function trackSection(){
  let active=mainLinks[0];
  for(const a of mainLinks)if($(a.hash).getBoundingClientRect().top<innerHeight*.35)active=a;
  mainLinks.forEach(a=>{a.classList.toggle('current',a===active);if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
trackSection();
window.addEventListener('scroll',trackSection,{passive:true});
window.addEventListener('resize',trackSection,{passive:true});
$$('dialog').forEach(dialog=>{
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog){
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  }});
});
const contact=$('#contact');
const qr=$('#qr');
qr.onerror=()=>{$('.qr').innerHTML='<a class="text-btn" href="https://datafixai.com/code.jpg" target="_blank" rel="noopener">查看官方微信二维码</a>'};
$$('[data-contact]').forEach(btn=>btn.onclick=()=>{
  $('#copyStatus').textContent='';
  if(!qr.hasAttribute('src'))qr.src='https://datafixai.com/code.jpg';
  contact.showModal();
});
$$('[data-copy]').forEach(btn=>btn.onclick=async()=>{
  try{await navigator.clipboard.writeText(btn.dataset.copy);$('#copyStatus').textContent='已复制 '+btn.dataset.copy}
  catch{const range=document.createRange();range.selectNodeContents(btn.previousElementSibling);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);$('#copyStatus').textContent='已选中，请复制所选内容'}
});
const film=$('.film'), demo=$('#demo'), toggle=$('#toggleDemo'), steps=$$('.timeline button');
let step=0,start=0,elapsed=0,auto=false,timer,ended=false;
const duration=4700;
function showFrame(){
  const part=parts[selected];
  const titles=['导入原始物料清单','提取属性，统一规格','比对物料指纹','导出标准记录'];
  const descriptions=['从 Excel 中读取三条物料描述，保留原始行号以便复核。',part.extra,'三条描述的关键属性一致，另外两条标记为疑似重复，等待人工复核。','复核确认后，保留一条主记录。下载这份示例，查看整理后的字段。'];
  const clean='<div class="part-info"><img src="./assets/'+part.key+'.webp" alt=""><div><h3>'+part.name+'</h3><p>'+part.spec+'</p></div></div>';
  const frames=[
    '<div class="table-title"><b>物料清单.xlsx</b><span>示例数据</span></div>'+records(part),
    clean+'<dl class="properties">'+properties(part)+'</dl>',
    '<div class="match">'+part.raw.map((row,i)=>'<div><span>'+row+'</span><b>'+(i?'疑似重复':'推荐保留')+'</b></div>').join('')+'</div>',
    clean+'<button class="btn outline compact" id="download">下载示例 CSV</button>'
  ];
  $('#demotitle').textContent=titles[step];
  film.innerHTML=frames[step];
  $('.summary').textContent=descriptions[step];
  if(step===3)$('#download').onclick=()=>{
    const csv=[['物料名称','规格',...part.fields.map(f=>f[0])],[part.name,part.spec,...part.fields.map(f=>f[1])]].map(row=>row.join(',')).join('\r\n');
    const link=document.createElement('a');link.download='DataFix-'+part.name+'-示例.csv';
    link.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
  };
  steps.forEach((b,i)=>{b.classList.toggle('past',i<step);b.setAttribute('aria-pressed',String(i===step));b.style.setProperty('--pct','0%')});
}
function runDemo(){
  cancelAnimationFrame(timer);
  start=performance.now()-elapsed;
  toggle.textContent=ended?'重新播放':auto?'暂停':'继续播放';
  if(!auto)return;
  function play(now){
    elapsed=Math.max(0,now-start);
    steps[step].style.setProperty('--pct',Math.min(100,elapsed/duration*100)+'%');
    if(elapsed>=duration){
      if(step===3){auto=false;ended=true;toggle.textContent='重新播放';return}
      step++;elapsed=0;start=now;showFrame();
    }
    timer=requestAnimationFrame(play);
  }
  timer=requestAnimationFrame(play);
}
$('#openDemo').onclick=()=>{step=0;elapsed=0;auto=true;ended=false;showFrame();demo.showModal();runDemo()};
toggle.onclick=()=>{
  if(ended){step=0;elapsed=0;ended=false;showFrame()}
  auto=!auto;runDemo();
};
steps.forEach((b,i)=>b.onclick=()=>{step=i;elapsed=0;ended=false;showFrame();runDemo()});
demo.onclose=()=>{auto=false;cancelAnimationFrame(timer)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&demo.open&&auto){auto=false;runDemo()}});
// Orthographic drawing of the bearing. The selected business scenario highlights one assembly.
function technical(active){
  let svg='<defs><radialGradient id="ball" cx="30%" cy="25%" r="85%"><stop stop-color="#44494e"/><stop offset="1" stop-color="#181a1d"/></radialGradient></defs>';
  const steel='#b4babf',highlight='#ff5139',ink='#191b1e';
  const line=(x1,y1,x2,y2,c='#73777f',dash='')=> '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" fill="none" stroke="'+c+'" stroke-width=".85" stroke-dasharray="'+dash+'"/>';
  svg+='<g transform="translate(16 -9) rotate(-20 280 230) scale(.94)">';
  svg+=line(-5,230,565,230,'#8e939b','13 4 2 4');
  for(let v of [106,274,447])svg+=line(v,43,v,417,'#62666a','8 4 2 4');
  const ellipse=(x,r,c,stroke=1,dash='')=>'<ellipse cx="'+x+'" cy="230" rx="'+r*.43+'" ry="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+stroke+'" stroke-dasharray="'+dash+'"/>';
  function ring(x,r,ri,t,c){
    const path=(p,a)=>'M'+p+' '+(230-a)+'a'+a*.43+' '+a+' 0 1 0 .01 0Z';
    let result='<path fill-rule="evenodd" d="'+path(x+t,r)+path(x,ri)+'" fill="'+ink+'"/>';
    result+='<path d="M'+x+' '+(230-r)+'h'+t+'a'+r*.43+' '+r+' 0 0 1 0 '+2*r+'h-'+t+'" stroke="'+c+'" fill="'+ink+'"/>';
    result+=ellipse(x+t,ri,c,.75,'4 4')+ellipse(x+t,r,c,.65,'4 4');
    result+=ellipse(x,r,c,1.5)+ellipse(x,r-4,c,.6)+ellipse(x,ri,c,1.2)+ellipse(x,ri+4,c,.6);
    for(let d of [-.88,-.82,-.75,.62,.7,.74])result+=line(x+Math.sqrt(1-d*d)*.43*r,230+r*d,x+t+Math.sqrt(1-d*d)*.43*r,230+r*d,c);
    return result;
  }
  for(let v of [110,350])svg+=line(88,v,475,v,'#62666a','4 5');
  svg+=ring(85,157,125,66,active===0?highlight:steel);
  svg+=ellipse(274,106,steel,.65,'4 5');
  for(let i=0;i<8;i++){
    let a=2*Math.PI*i/8;let x=274+Math.cos(a)*45.58,y=230+Math.sin(a)*106;
    let c=active===1?highlight:steel;
    svg+='<circle cx="'+x+'" cy="'+y+'" r="21" fill="url(#ball)" stroke="'+c+'" stroke-width="1.2"/><path d="M'+(x-15)+' '+y+'q1-12 13-15" fill="none" stroke="'+c+'"/>';
  }
  svg+=ring(412,88,64,67,active===2?highlight:steel);
  svg+=line(-5,73,96,73)+line(-5,387,96,387)+line(2,73,2,387)+line(-2,78,6,68)+line(-2,392,6,382);
  svg+='<g font-family="DM,monospace" font-size="15" fill="#ccc"><text x="-8" y="230" text-anchor="middle" transform="rotate(-90 -8 230)">Ø47</text></g></g>';
  svg+=line(330,402,455,402)+line(330,402,296,351)+line(361,47,470,47)+line(361,47,316,91);
  svg+='<g fill="#b4babf" font-family="DM,monospace" font-size="14"><text x="406" y="392">6204</text><text x="380" y="37">20×47×14</text></g>';
  $('#technical').innerHTML=svg;
}
technical(0);
$$('#cases details').forEach((d,i)=>d.addEventListener('toggle',()=>{if(d.open)technical(i)}));
