/* Calderion atlas: independent layers, geometry and map navigation. */
const mapScene = document.getElementById('atlasScene');
const mapSvg = document.getElementById('atlasSvg');
const mapHelp = document.getElementById('atlasHelp');
const detailScene = document.getElementById('atlasDetail');
const characterScene = document.getElementById('characterScene');
const SVG_NS = 'http://www.w3.org/2000/svg';
const MAP_W=1440, MAP_H=1000, MIN_Z=1, MAX_Z=5;
let mapState={z:1,x:0,y:0};
let activeRegion=null, pinned=null, selectedHouse=null, characterOrigin='map', characterReturnHouse=null, selectedPerson=null;
let pointers=new Map(), gesture=null, blockClickUntil=0;
const S=(tag,attrs={},text)=>{const el=document.createElementNS(SVG_NS,tag);for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);if(text!==undefined)el.textContent=text;return el;};
const H=(tag,attrs={},text)=>{const el=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')el.className=v;else el.setAttribute(k,v);}if(text!==undefined)el.textContent=text;return el;};
const setHidden=(el,hidden)=>{el.hidden=hidden;el.setAttribute('aria-hidden',String(hidden));};
function atlasIsInitial(){return mapState.z===1&&mapState.x===0&&mapState.y===0;}
function showAtlas(){
  sectionNotice.classList.remove('is-visible');
  tocScene.classList.remove('is-visible');
  tocScene.setAttribute('aria-hidden','true');
  setHidden(detailScene,true);setHidden(characterScene,true);setHidden(document.getElementById('chronicle'),true);
  setHidden(mapScene,false);currentPage='map';gestureStart=null;renderMapState();
}
function hideAtlas(){
  if(!atlasIsInitial())return;
  clearAtlasInfo();setHidden(mapScene,true);showToc();gestureStart=null;
  document.querySelector('[data-section="map"]').focus({preventScroll:true});
}
function clearAtlasInfo(){
  pinned=null;setActiveRegion(null);mapHelp.classList.remove('is-visible');document.getElementById('mapInfoClose').hidden=true;
}
function setActiveRegion(id){
  activeRegion=id;
  document.querySelectorAll('.atlas-territory').forEach(el=>el.classList.toggle('is-active',el.dataset.region===id));
}
function showInfo(item,regionId=null,pin=false){
  if(pin)pinned={item,regionId};
  setActiveRegion(regionId);
  document.getElementById('mapInfoTitle').textContent=item.name;
  document.getElementById('mapInfoText').textContent=item.tip;
  document.getElementById('mapInfoClose').hidden=!pin;
  mapHelp.classList.add('is-visible');
}
function restoreInfo(){
  if(pinned)showInfo(pinned.item,pinned.regionId,true);
  else clearAtlasInfo();
}
function bindInfo(el,item,id,open){
  el.addEventListener('pointerenter',ev=>{if(ev.pointerType!=='touch'&&!gesture)showInfo(item,id);});
  el.addEventListener('pointerleave',ev=>{if(ev.pointerType!=='touch'&&!gesture)restoreInfo();});
  el.addEventListener('focus',()=>showInfo(item,id));
  el.addEventListener('blur',()=>restoreInfo());
  const act=()=>{if(performance.now()<blockClickUntil)return;if(open)open();else {if(pinned?.item===item)clearAtlasInfo();else showInfo(item,id,true);}};
  el.addEventListener('click',e=>{e.stopPropagation();act();});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act();}});
}
function label(group,x,y,title,en,type='region',icon=null){
  const g=S('g',{class:'atlas-label '+type,transform:`translate(${x} ${y})`,tabindex:'0',role:'button','aria-label':title+' 정보'});
  const labelW=Math.max(title.length*18,en.length*6.7,75);
  g.append(S('rect',{x:-labelW/2-6,y:-19,width:labelW+12,height:42,rx:4,fill:'transparent'}));
  if(icon){
    const i=S('g',{class:'map-site-icon',transform:'translate(0 -28)'});
    if(icon==='tower'){i.append(S('path',{d:'M-8 6 L-6 -16 -3 -16 0 -23 3 -16 6 -16 8 6Z M-3 -7H3 M0 -23V-28'}));}
    if(icon==='castle'){i.append(S('path',{d:'M-13 6V-11H-7V-2H-2V-15H5V-2H10V-11H14V6Z M-3 6v-7h6v7'}));}
    if(icon==='temple'){i.append(S('path',{d:'M-15 -7 0 -20 15 -7Z M-13 -5H13 M-10 -4V7 M-4 -4V7 M4 -4V7 M10 -4V7 M-15 9H15'}));}
    g.append(i);
  }
  g.append(S('text',{class:'map-label-ko','text-anchor':'middle',y:0},title),S('text',{class:'map-label-en','text-anchor':'middle',y:18},en));
  group.append(g);return g;
}
function initAtlas(){
  const territories=document.getElementById('atlasTerritories'),labels=document.getElementById('atlasLabels'),crests=document.getElementById('atlasCrests');
  for(const r of ATLAS.regions){
    const region=S('path',{d:r.path,class:'atlas-territory','data-region':r.id,style:`--territory-color:${r.color}`,tabindex:'0',role:'button','aria-label':r.name+' 영토 정보'});
    territories.append(region);bindInfo(region,r,r.id);
    const lg=label(labels,...r.label,r.name,r.en,'region');
    bindInfo(lg,r,r.id);
  }
  for(const p of ATLAS.places){
    const name=p.small?'솔레아 대하':p.name;
    const l=label(labels,p.x,p.y,name,p.small?'Solea':p.en,p.type,p.icon);bindInfo(l,p,null);
  }
  for(const r of ATLAS.regions){
    const [x,y]=r.crest,size=r.id==='blanche'?102:118;
    const g=S('g',{class:'atlas-crest',transform:`translate(${x} ${y})`,tabindex:'0',role:'button','aria-label':r.name+' 문장 상세 페이지'});
    g.append(S('rect',{x:-size/2-4,y:-size/2-4,width:size+8,height:size+8,rx:8,fill:'transparent'}),S('image',{href:'assets/crests/map/'+r.id+'.webp',x:-size/2,y:-size/2,width:size,height:size,preserveAspectRatio:'xMidYMid meet'}));
    crests.append(g);bindInfo(g,r,r.id,()=>showHouse(r.id));
  }
  document.getElementById('mapInfoClose').addEventListener('click',clearAtlasInfo);
  renderMapState();
}
function clamp(v,min,max){return Math.min(max,Math.max(min,v));}
function renderMapState(){
  const {z,x,y}=mapState;
  mapSvg.setAttribute('viewBox',`${x} ${y} ${MAP_W/z} ${MAP_H/z}`);
  mapSvg.classList.toggle('is-zoomed',z>1);
  const initial=atlasIsInitial();
  document.getElementById('mapZoom').textContent=Math.round(z*100)+'%';
  document.getElementById('mapZoomOut').disabled=z<=MIN_Z;
  document.getElementById('mapZoomIn').disabled=z>=MAX_Z;
  document.getElementById('mapReset').disabled=initial;
  document.querySelectorAll('[data-map-nav]').forEach(el=>el.disabled=!initial);
  document.querySelector('.atlas-pagination').classList.toggle('is-locked',!initial);
  document.getElementById('mapStatus').textContent=initial?'휠·두 손가락으로 확대 · 좌우로 페이지 이동':'지도 확대 중 · 초기화하면 페이지 이동 가능';
}
function changeMap(z,x,y){
 z=clamp(z,MIN_Z,MAX_Z);
 if(z<1.0001){mapState={z:1,x:0,y:0};}
 else {mapState={z,x:clamp(x,0,MAP_W-MAP_W/z),y:clamp(y,0,MAP_H-MAP_H/z)};}
 renderMapState();
}
function mapPoint(clientX,clientY){
  const p=mapSvg.createSVGPoint();p.x=clientX;p.y=clientY;return p.matrixTransform(mapSvg.getScreenCTM().inverse());
}
function zoomAt(z,cx,cy){
 const old=mapState.z;z=clamp(z,MIN_Z,MAX_Z);
 const p=mapPoint(cx,cy);
 changeMap(z,p.x-(p.x-mapState.x)*old/z,p.y-(p.y-mapState.y)*old/z);
}
function centerZoom(factor){
 const b=mapSvg.getBoundingClientRect();zoomAt(mapState.z*factor,b.left+b.width/2,b.top+b.height/2);
}
function resetMap(){changeMap(1,0,0);clearAtlasInfo();}
document.getElementById('mapZoomIn').addEventListener('click',()=>centerZoom(1.35));
document.getElementById('mapZoomOut').addEventListener('click',()=>centerZoom(1/1.35));
document.getElementById('mapReset').addEventListener('click',resetMap);
document.getElementById('mapPrev').addEventListener('click',hideAtlas);
document.getElementById('mapNext').addEventListener('click',()=>{if(atlasIsInitial())showCharacters(null,'map');});
mapSvg.addEventListener('wheel',e=>{if(currentPage!=='map')return;e.preventDefault();e.stopPropagation();zoomAt(mapState.z*Math.exp(-clamp(e.deltaY,-140,140)*.004),e.clientX,e.clientY);},{passive:false});
function getPair(){const ps=[...pointers.values()];const [a,b]=ps;return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};}
mapSvg.addEventListener('pointerdown',e=>{
 if(e.button!==0&&e.pointerType==='mouse')return;
 if(currentPage!=='map')return;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===1){gesture={firstX:e.clientX,firstY:e.clientY,lastX:e.clientX,lastY:e.clientY,base:atlasIsInitial(),moved:false,hadPinch:false};}
 else if(pointers.size===2){gesture.hadPinch=true;gesture.moved=true;gesture.pair=getPair();mapSvg.classList.add('is-dragging');}
});
window.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId)||!gesture||currentPage!=='map')return;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size>=2){
  const next=getPair(),prev=gesture.pair;
  if(prev&&prev.d>0&&next.d>0){
    const old=mapState.z,newZ=clamp(old*next.d/prev.d,MIN_Z,MAX_Z);
    const anchor=mapPoint(prev.x,prev.y),actual=mapPoint(next.x,next.y);
    changeMap(newZ,anchor.x-(actual.x-mapState.x)*old/newZ,anchor.y-(actual.y-mapState.y)*old/newZ);
  }
  gesture.pair=next;gesture.hadPinch=true;gesture.moved=true;e.preventDefault();return;
 }
 const dx=e.clientX-gesture.lastX,dy=e.clientY-gesture.lastY;
 if(Math.hypot(e.clientX-gesture.firstX,e.clientY-gesture.firstY)>7)gesture.moved=true;
 if(gesture.moved&&mapState.z>1){
  const matrix=mapSvg.getScreenCTM();
  changeMap(mapState.z,mapState.x-dx/matrix.a,mapState.y-dy/matrix.d);
  mapSvg.classList.add('is-dragging');
  if(!mapSvg.hasPointerCapture(e.pointerId)){try{mapSvg.setPointerCapture(e.pointerId);}catch{}}
  e.preventDefault();
 }
 gesture.lastX=e.clientX;gesture.lastY=e.clientY;
},{passive:false});
function endPointer(e,cancel=false){
 if(!pointers.has(e.pointerId))return;
 pointers.delete(e.pointerId);
 if(!gesture)return;
 if(pointers.size>=2){gesture.pair=getPair();return;}
 if(pointers.size===1){const p=[...pointers.values()][0];gesture.lastX=p.x;gesture.lastY=p.y;gesture.pair=null;return;}
 const g=gesture;gesture=null;mapSvg.classList.remove('is-dragging');
 if(g.moved||g.hadPinch)blockClickUntil=performance.now()+400;
 const dx=e.clientX-g.firstX,dy=e.clientY-g.firstY;
 if(!cancel&&!g.hadPinch&&g.base&&atlasIsInitial()&&Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5){
  if(dx>0)hideAtlas();else showCharacters(null,'map');
 }
}
window.addEventListener('pointerup',e=>endPointer(e));
window.addEventListener('pointercancel',e=>endPointer(e,true));
mapSvg.addEventListener('click',()=>{if(performance.now()>=blockClickUntil)clearAtlasInfo();});
document.addEventListener('keydown',e=>{
 if(currentPage!=='map'||!atlasIsInitial()||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft'){e.preventDefault();hideAtlas();}
 if(e.key==='ArrowRight'){e.preventDefault();showCharacters(null,'map');}
});
function showHouse(id){
 const r=ATLAS.regions.find(r=>r.id===id);if(!r)return;
 selectedHouse=id;setHidden(mapScene,true);setHidden(characterScene,true);setHidden(detailScene,false);currentPage='house';gestureStart=null;
 const root=document.getElementById('detailContent');root.replaceChildren();
 const familyName={aster:'아스테르 황가',frost:'프로스트 대공가',rosenheim:'로젠하임 후작가',arden:'아르덴 변경백가',valtern:'발테른 공작가',blanche:'블랑셰 백작가',marenos:'마레노스 공작가',verkain:'베르카인 왕국',arvelos:'아르벨로스 공화국'}[id];
 const hero=H('div',{class:'house-hero'});hero.append(H('img',{src:'assets/crests/'+id+'.png',alt:r.name+' 문장'}));
 const intro=H('div');intro.append(H('p',{class:'english'},['verkain','arvelos'].includes(id)?r.en:r.house),H('h1',{},familyName),H('p',{class:'territory-name'},r.en),H('p',{class:'motto'},'“'+r.motto+'”'));
 hero.append(intro);root.append(hero);
 const info=H('dl',{class:'house-info'});
 for(const [k,v] of [['본성·거처',r.seat],['영지·지리',r.tip],['경제·산업',r.economy],['역사',r.history],['정치적 위상',r.politics],['가문 문구',r.motto]]){const item=H('div');item.append(H('dt',{},k),H('dd',{},v));info.append(item);}root.append(info);
 if(r.familyCrest){
  const family=H('div',{class:'family-inset'}),description=H('div');
  family.append(H('img',{src:'assets/crests/'+r.familyCrest+'.png',alt:r.house+' 문장'}));
  description.append(H('strong',{},r.house),H('p',{},id==='verkain'?'바토리 왕가 · 현 왕조의 가문 문장':'콘티니 가문 · 공화국의 유력 정치·상업 가문'));
  family.append(description);root.append(family);
 }
 root.append(H('h2',{class:'house-subtitle'},'가문 및 주요 인물'));
 const members=H('div',{class:'house-members'});
 for(const [name,role,personId] of r.members){
  const card=H(personId?'button':'div',{class:'member-card',...(personId?{type:'button'}:{})});
  card.append(H('strong',{},name),H('span',{},role));
  if(personId){card.append(H('small',{},'인물 상세 보기'));card.addEventListener('click',()=>showCharacters(personId,'house'));}
  members.append(card);
 }
 root.append(members);root.scrollTop=0;root.focus({preventScroll:true});
}
function backFromHouse(){showAtlas();}
document.getElementById('detailBack').addEventListener('click',backFromHouse);
function showCharacters(id=null,origin='map'){
 if(origin!=='directory'){characterOrigin=origin;characterReturnHouse=origin==='house'?selectedHouse:null;}
 selectedPerson=id;
 setHidden(mapScene,true);setHidden(detailScene,true);setHidden(characterScene,false);
 tocScene.classList.remove('is-visible');tocScene.setAttribute('aria-hidden','true');
 currentPage='characters';gestureStart=null;
 const root=document.getElementById('characterContent');root.replaceChildren();
 const back=document.getElementById('characterBack');back.textContent=id&&origin==='directory'?'‹ 인물 도감':characterOrigin==='house'?'‹ 가문':characterOrigin==='toc'?'‹ 목차':'‹ 지도';
 if(id&&ATLAS.people[id]){
  const [name,en,role,desc,house,gem]=ATLAS.people[id];
  const p=H('article',{class:'character-profile'});p.append(H('p',{class:'english'},en),H('h1',{},name),H('p',{},desc));
  const facts=H('div',{class:'profile-facts'});for(const [k,v] of [['직위',role],['소속',house],['개인 상징',gem]]){const box=H('div');box.append(H('small',{},k),H('strong',{},v));facts.append(box);}p.append(facts);root.append(p);
 }else{
  root.append(H('h1',{class:'directory-title'},'인물 도감'));
  const grid=H('div',{class:'character-directory'});
  Object.entries(ATLAS.people).forEach(([pid,p])=>{const b=H('button',{class:'member-card',type:'button'});b.append(H('strong',{},p[0]),H('span',{},p[1]+' · '+p[2]));b.addEventListener('click',()=>showCharacters(pid,'directory'));grid.append(b);});root.append(grid);
 }
 root.scrollTop=0;root.focus({preventScroll:true});
}
function backFromCharacters(){
 if(selectedPerson&&document.getElementById('characterBack').textContent.includes('인물 도감')){showCharacters(null,'directory');return;}
 if(characterOrigin==='house'&&characterReturnHouse){showHouse(characterReturnHouse);return;}
 if(characterOrigin==='toc'){setHidden(characterScene,true);showToc();return;}
 showAtlas();
}
document.getElementById('characterBack').addEventListener('click',backFromCharacters);
document.getElementById('characterTimeline').addEventListener('click',()=>{setHidden(characterScene,true);showChronicle();});
initAtlas();
