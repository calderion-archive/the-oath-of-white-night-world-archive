/* Calderion atlas: independent layers, geometry and map navigation. */
const mapScene = document.getElementById('atlasScene');
const mapSvg = document.getElementById('atlasSvg');
const mapHelp = document.getElementById('atlasHelp');
const detailScene = document.getElementById('atlasDetail');
const characterScene = document.getElementById('characterScene');
const SVG_NS = 'http://www.w3.org/2000/svg';
const MAP_W=1440, MAP_H=1000, MIN_Z=1, MAX_Z=5;
let mapState={z:1,x:0,y:0};
const atlasSingle=window.matchMedia("(orientation:portrait) and (min-width:1px), (max-width:599px)");
let activeRegion=null, pinned=null, visibleAtlasInfo=null, selectedHouse=null, characterOrigin='map', characterReturnHouse=null, selectedPerson=null;
let pointers=new Map(), gesture=null, blockClickUntil=0;
const S=(tag,attrs={},text)=>{const el=document.createElementNS(SVG_NS,tag);for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);if(text!==undefined)el.textContent=text;return el;};
const H=(tag,attrs={},text)=>{const el=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')el.className=v;else el.setAttribute(k,v);}if(text!==undefined)el.textContent=text;return el;};
const setHidden=(el,hidden)=>{el.hidden=hidden;el.setAttribute('aria-hidden',String(hidden));};
function atlasIsInitial(){return mapState.z===1&&(atlasSingle.matches||mapState.x===0&&mapState.y===0);}
function atlasViewSize(z=mapState.z){
 if(!atlasSingle.matches)return {w:MAP_W/z,h:MAP_H/z};
 const r=mapSvg.getBoundingClientRect();
 const ratio=r.width>0&&r.height>0?r.width/r.height:2/3;
 return {w:Math.min(MAP_W,MAP_H*ratio)/z,h:MAP_H/z};
}
function clampMap(){
 const d=atlasViewSize();
 mapState.x=clamp(mapState.x,0,Math.max(0,MAP_W-d.w));
 mapState.y=clamp(mapState.y,0,Math.max(0,MAP_H-d.h));
}
const worldScene=document.getElementById('worldScene');
const worldPaper=worldScene.querySelector('.world-folio');
function showWorld(){
  if(archiveTurnActive()||isAnimating)return;
  const fromMap=currentPage==='map';
  const oldPaper=fromMap?captureArchivePaper(mapScene.querySelector('.atlas-sheet')):currentPage==='toc'?captureArchivePaper(tocScene.querySelector('.book-spread')):null;
  if(fromMap)clearAtlasInfo();
  setHidden(mapScene,true);setHidden(detailScene,true);setHidden(characterScene,true);setHidden(document.getElementById('chronicle'),true);
  sectionNotice.classList.remove('is-visible');tocScene.classList.remove('is-visible');tocScene.setAttribute('aria-hidden','true');
  setHidden(worldScene,false);currentPage='world';gestureStart=null;
  const sc=document.getElementById('worldScroll');sc.scrollTop=0;sc.focus({preventScroll:true});
  if(oldPaper)animateArchiveTurn(oldPaper,worldPaper,fromMap?-1:1);
}
function hideWorld(){
  if(archiveTurnActive())return;
  const oldPaper=captureArchivePaper(worldPaper);
  setHidden(worldScene,true);showToc();gestureStart=null;
  if(oldPaper)animateArchiveTurn(oldPaper,tocScene.querySelector('.book-spread'),-1);
  document.querySelector('[data-section="world"]').focus({preventScroll:true});
}
document.getElementById('worldPrev').addEventListener('click',hideWorld);
document.getElementById('worldNext').addEventListener('click',()=>showAtlas());
function showAtlas(){
  if(archiveTurnActive())return;
  const fromWorld=currentPage==='world';
  const oldPaper=fromWorld?captureArchivePaper(worldPaper):currentPage==='characters'?captureArchivePaper(characterScene.querySelector('.character-volume')):null;
  setHidden(worldScene,true);
  sectionNotice.classList.remove('is-visible');
  tocScene.classList.remove('is-visible');
  tocScene.setAttribute('aria-hidden','true');
  setHidden(detailScene,true);setHidden(characterScene,true);setHidden(document.getElementById('chronicle'),true);
  setHidden(mapScene,false);currentPage='map';gestureStart=null;renderMapState();
  if(oldPaper)animateArchiveTurn(oldPaper,mapScene.querySelector('.atlas-sheet'),fromWorld?1:-1);
}
function hideAtlas(){
  if(archiveTurnActive()||!atlasIsInitial())return;
  showWorld();
}
function clearAtlasInfo(){
  pinned=null;visibleAtlasInfo=null;setActiveRegion(null);mapHelp.classList.remove('is-visible','is-upper','is-upper-right');
  document.getElementById('crestDetailHint').hidden=true;
  document.querySelectorAll('.atlas-crest.is-preview').forEach(el=>el.classList.remove('is-preview'));
}
function setActiveRegion(id){
  activeRegion=id;
  document.querySelectorAll('.atlas-territory').forEach(el=>el.classList.toggle('is-active',el.dataset.region===id));
}
const ATLAS_UPPER_INFO_REGIONS=new Set(['marenos','blanche','valtern','arvelos','sanctia']);
function positionAtlasInfo(item,regionId){
  const upper=ATLAS_UPPER_INFO_REGIONS.has(regionId)||['black','aurelia'].includes(item?.id);
  mapHelp.classList.toggle('is-upper',upper);
  mapHelp.classList.remove('is-upper-right');
  if(!upper||atlasSingle.matches||!mapHelp.classList.contains('is-visible'))return;
  // On a panned/zoomed desktop view, choose the opposite top corner if needed.
  const marker=regionId?document.querySelector('.atlas-crest[data-region="'+regionId+'"]'):document.querySelector('.atlas-label[aria-label="'+(item?.mapName||item?.name)+' 정보"]');
  if(!marker)return;
  const target=marker.getBoundingClientRect(),card=mapHelp.getBoundingClientRect(),viewport=mapSvg.getBoundingClientRect();
  const overlaps=(l,r,t,b)=>target.left<r&&target.right>l&&target.top<b&&target.bottom>t;
  if(overlaps(card.left,card.right,card.top,card.bottom)){
    const right=viewport.right-10,left=right-card.width;
    if(!overlaps(left,right,card.top,card.bottom))mapHelp.classList.add('is-upper-right');
  }
}
function showInfo(item,regionId=null,pin=false,crest=false){
  if(pin)pinned={item,regionId,crest};
  const confirmed=!!(pinned?.item===item);
  const preview=confirmed&&pinned.crest;
  setActiveRegion(regionId);
  document.getElementById('mapInfoTitle').textContent=item.name;
  const infoText=document.getElementById('mapInfoText');
  infoText.textContent=item.tip;
  if(item.redaction)infoText.append(H('span',{class:'atlas-redaction','aria-label':'검열된 기록'},item.redaction));
  const hint=document.getElementById('crestDetailHint');hint.hidden=!preview;
  hint.textContent=item.id==='tower'?'같은 마탑을 한 번 더 누르면 상세 기록을 열람합니다.':item.id==='temple'?'같은 대신전을 한 번 더 누르면 상세 기록을 열람합니다.':'같은 문장을 한 번 더 누르면 상세 기록을 열람합니다.';
  document.querySelectorAll('.atlas-crest').forEach(el=>el.classList.toggle('is-preview',preview&&el.dataset.region===regionId));
  mapHelp.classList.add('is-visible');
  visibleAtlasInfo={item,regionId};
  positionAtlasInfo(item,regionId);
}
function restoreInfo(){
  if(pinned)showInfo(pinned.item,pinned.regionId,true,!!pinned.crest);
  else clearAtlasInfo();
}
const touchAtlas=window.matchMedia('(hover: none) and (pointer: coarse)');
function bindInfo(el,item,id,open){
  let lastTouch=-Infinity;
  el.addEventListener('pointerdown',ev=>{if(ev.pointerType==='touch')lastTouch=performance.now();else lastTouch=-Infinity;});
  el.addEventListener('pointerenter',ev=>{if(ev.pointerType!=='touch'&&!gesture&&!touchAtlas.matches)showInfo(item,id);});
  el.addEventListener('pointerleave',ev=>{if(ev.pointerType!=='touch'&&!gesture&&!touchAtlas.matches)restoreInfo();});
  el.addEventListener('focus',()=>{if(performance.now()-lastTouch>750&&!touchAtlas.matches)showInfo(item,id);});
  el.addEventListener('blur',()=>{if(!touchAtlas.matches)restoreInfo();});
  const act=(e,keyboard=false)=>{
    if(performance.now()<blockClickUntil)return;
    if(open){
      const tap=!keyboard&&(e.pointerType==='touch'||performance.now()-lastTouch<1200||touchAtlas.matches);
      if(tap&&!(pinned?.item===item&&pinned.crest)){showInfo(item,id,true,true);return;}
      clearAtlasInfo();open();return;
    }
    if(pinned?.item===item)clearAtlasInfo();else showInfo(item,id,true);
  };
  el.addEventListener('click',e=>{e.stopPropagation();act(e);});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act(e,true);}});
}
// Text remains screen-fixed; illustrated markers scale with the terrain beyond 130%.
const ATLAS_ART_SCALE_LIMIT=1.3;
const atlasFixedMarkers=[],atlasLandmarkArtGroups=[];
let atlasRibbonsMeasured=false;
function registerAtlasMarker(g,x,y,kind='text'){
  atlasFixedMarkers.push({g,x,y,kind});
  g.setAttribute('data-fixed-map-marker','');
  return g;
}
const ATLAS_RIBBON_TOP=-36,ATLAS_RIBBON_HEIGHT=81;
function sizeAtlasRibbon(g,textWidth){
  const width=Math.max(112,Math.ceil((textWidth+17)/.84));
  const ribbon=g.querySelector('.atlas-name-ribbon'),hit=g.querySelector('.atlas-label-hit');
  if(ribbon){
    ribbon.setAttribute('x',-width/2);ribbon.setAttribute('width',width);ribbon.setAttribute('y',ATLAS_RIBBON_TOP);ribbon.setAttribute('height',ATLAS_RIBBON_HEIGHT);
    hit.setAttribute('x',-width/2);hit.setAttribute('width',width);hit.setAttribute('y',ATLAS_RIBBON_TOP);hit.setAttribute('height',ATLAS_RIBBON_HEIGHT);
  }
}
function measureAtlasRibbons(){
  // Hidden SVGs cannot report font metrics. Refit on first visible render and after fonts load.
  if(atlasRibbonsMeasured||!mapSvg.getBoundingClientRect().width)return;
  for(const g of document.querySelectorAll('#atlasLabels .atlas-label.region')){
    const widths=[...g.querySelectorAll('text')].map(t=>t.getComputedTextLength());
    const max=Math.max(...widths);
    if(max>0)sizeAtlasRibbon(g,max);
  }
  atlasRibbonsMeasured=true;
}
function label(group,x,y,title,en,type='region',icon=null){
  const g=registerAtlasMarker(S('g',{class:'atlas-label '+type,transform:`translate(${x} ${y})`,tabindex:'0',role:'button','aria-label':title+' 정보'}),x,y);
  const isRegion=type==='region',koSize=isRegion?23:type==='site'?19:type==='sea'?25:21;
  const labelW=Math.max([...title].reduce((n,c)=>n+(c===' '?koSize*.34:c==='·'?koSize*.46:koSize),0),en.length*(type==='sea'?9.2:8),75);
  const half=labelW/2+7;
  g.append(S('rect',{class:'atlas-label-hit',x:-half-5,y:-25,width:half*2+10,height:57,rx:4,fill:'transparent'}));
  if(isRegion){
    g.append(S('image',{class:'atlas-name-ribbon',href:'assets/archive-art/map-parchment-ribbon.webp',x:-half-5,y:ATLAS_RIBBON_TOP,width:half*2+10,height:ATLAS_RIBBON_HEIGHT,preserveAspectRatio:'none','aria-hidden':'true'}));
    sizeAtlasRibbon(g,labelW);
  }
  const artGroup=icon?S('g',{class:'atlas-landmark-art-group'}):null;
  if(icon==='tower'){
    // The winged academy and hovering magic circle are intentionally behind the front spire.
    artGroup.append(S('image',{class:'map-landmark-art map-academy-art',href:'assets/archive-art/map-magic-academy.webp',x:-50,y:-185,width:172,height:130,preserveAspectRatio:'xMidYMax meet','aria-hidden':'true'}));
    artGroup.append(S('image',{class:'map-landmark-art map-tower-art',href:'assets/archive-art/map-magic-tower.webp',x:-35,y:-108,width:98,height:85,preserveAspectRatio:'xMidYMax meet','aria-hidden':'true'}));
  }else if(icon==='temple'){
    artGroup.append(S('image',{class:'map-landmark-art',href:'assets/archive-art/map-grand-temple.webp',x:-49,y:-108,width:98,height:85,preserveAspectRatio:'xMidYMax meet','aria-hidden':'true'}));
  }else if(icon){
    const i=S('g',{class:'map-site-icon',transform:'translate(0 -31)'});
    if(icon==='castle'){i.append(S('path',{d:'M-13 6V-11H-7V-2H-2V-15H5V-2H10V-11H14V6Z M-3 6v-7h6v7'}));}
    artGroup.append(i);
  }
  if(artGroup){g.append(artGroup);atlasLandmarkArtGroups.push(artGroup);}
  g.append(S('text',{class:'map-label-ko','text-anchor':'middle',y:0},title),S('text',{class:'map-label-en','text-anchor':'middle',y:20},en));
  group.append(g);return g;
}
// Estate architecture stays independent from terrain, labels, and heraldry.
const ATLAS_ESTATE_MARKERS = {
  frost:{x:535,y:236,w:102,h:109},
  rosenheim:{x:265,y:415,w:91,h:91},
  aster:{x:558,y:402,w:110,h:109},
  arden:{x:1016,y:332,w:98,h:98},
  verkain:{x:1260,y:265,w:102,h:108},
  marenos:{x:280,y:704,w:106,h:100},
  blanche:{x:629,y:633,w:77,h:58},
  valtern:{x:1000,y:709,w:102,h:91}
};
function initAtlas(){
  document.getElementById('atlasTerrain').setAttribute('href',archiveAsset('assets/calderion-terrain.svg'));
  const territories=document.getElementById('atlasTerritories'),labels=document.getElementById('atlasLabels'),crests=document.getElementById('atlasCrests'),buildings=document.getElementById('atlasBuildings');
  for(const r of ATLAS.regions){
    const region=S('path',{d:r.path,class:'atlas-territory','data-region':r.id,style:`--territory-color:${r.color}`,tabindex:'0',role:'button','aria-label':r.name+' 영토 정보'});
    territories.append(region);bindInfo(region,r,r.id);
    const lg=label(labels,...r.label,r.name,r.en,'region');
    bindInfo(lg,r,r.id);
    const estate=ATLAS_ESTATE_MARKERS[r.id];
    if(estate){
      const {x,y,w,h}=estate;
      const name=r.seat.split(' (')[0];
      const g=registerAtlasMarker(S('g',{class:'atlas-building','data-region':r.id,tabindex:'0',role:'button','aria-label':name+' 정보'}),x,y,'art');
      g.append(S('image',{href:archiveAsset('assets/archive-art/estates/'+(r.id==='verkain'?'verkain-peony':r.id)+'.webp'),x:-w/2,y:-h/2,width:w,height:h,preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'}));
      buildings.append(g);
      bindInfo(g,{name:r.seat,tip:r.tip},r.id);
    }
  }
  for(const p of ATLAS.places){
    const l=label(labels,p.x,p.y,p.mapName||p.name,p.mapEn||p.en,p.type,p.icon);bindInfo(l,p,null,p.detail?()=>showHouse(p.id):undefined);
  }
  for(const r of ATLAS.regions){
    const [x,originalY]=r.crest,size=r.crestSize||(r.id==='blanche'?122:142),y=r.crestSize?originalY:originalY-(size-(r.id==='blanche'?102:118))/2;
    const g=registerAtlasMarker(S('g',{class:'atlas-crest','data-region':r.id,transform:`translate(${x} ${y})`,tabindex:'0',role:'button','aria-label':r.name+' 문장 정보 및 상세 페이지'}),x,y,'art');
    g.append(S('rect',{x:-size/2-4,y:-size/2-4,width:size+8,height:size+8,rx:8,fill:'transparent'}),S('image',{href:r.crestAsset||archiveAsset('assets/crests/map/'+r.id+'.webp'),x:-size/2,y:-size/2,width:size,height:size,preserveAspectRatio:'xMidYMid meet'}));
    crests.append(g);bindInfo(g,r,r.id,()=>showHouse(r.id));
  }
  renderMapState();
}
function clamp(v,min,max){return Math.min(max,Math.max(min,v));}
function renderMapState(){
  clampMap();const {z,x,y}=mapState,d=atlasViewSize();
  mapSvg.setAttribute('viewBox',`${x} ${y} ${d.w} ${d.h}`);
  // Cancel map zoom for labels at every scale, and for crests/buildings only up to 130%.
  const artGrowth=Math.max(1,z/ATLAS_ART_SCALE_LIMIT);
  for(const marker of atlasFixedMarkers){
    const scale=(marker.kind==='art'?artGrowth:1)/z;
    marker.g.setAttribute('transform',`translate(${marker.x} ${marker.y}) scale(${scale})`);
  }
  // Keep tower, academy and shrine art together, growing around the foot next to the fixed-size text.
  for(const group of atlasLandmarkArtGroups){
    group.setAttribute('transform',`translate(0 -23) scale(${artGrowth}) translate(0 23)`);
  }
  measureAtlasRibbons();
  if(visibleAtlasInfo)positionAtlasInfo(visibleAtlasInfo.item,visibleAtlasInfo.regionId);
  mapSvg.classList.toggle('is-zoomed',z>1||atlasSingle.matches);
  const initial=atlasIsInitial();
  document.getElementById('mapZoom').textContent=Math.round(z*100)+'%';
  document.getElementById('mapZoomOut').disabled=z<=MIN_Z;
  document.getElementById('mapZoomIn').disabled=z>=MAX_Z;
  document.getElementById('mapReset').disabled=z===1&&x===0&&y===0;
  document.querySelectorAll('[data-map-nav]').forEach(el=>el.disabled=!initial);
  document.querySelector('.atlas-pagination').classList.toggle('is-locked',!initial);
  document.getElementById('mapStatus').textContent=initial?(atlasSingle.matches?'지도를 밀어 탐색 · 양끝 또는 버튼으로 책장 이동':'휠·두 손가락으로 확대 · 좌우로 페이지 이동'):'지도 확대 중 · 초기화하면 페이지 이동 가능';
  const numbers=[...mapScene.querySelectorAll('.atlas-book-footer span')];
  numbers.forEach((el,i)=>el.classList.toggle('is-current',atlasSingle.matches&&(x+d.w/2>=MAP_W/2?1:0)===i));
}
function changeMap(z,x,y){
 z=clamp(z,MIN_Z,MAX_Z);
 if(z<1.0001)z=1;
 mapState={z,x,y};clampMap();renderMapState();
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
 if(pointers.size===1){gesture={firstX:e.clientX,firstY:e.clientY,lastX:e.clientX,lastY:e.clientY,base:atlasIsInitial(),startX:mapState.x,startZ:mapState.z,rightLimit:Math.max(0,MAP_W-atlasViewSize().w),moved:false,hadPinch:false};}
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
 if(gesture.moved&&(mapState.z>1||atlasSingle.matches)){
  if(pinned)clearAtlasInfo();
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
  if(!atlasSingle.matches){if(dx>0)hideAtlas();else showCharacters(null,'map');}
  else if(dx>0&&g.startX<2)hideAtlas();
  else if(dx<0&&g.startX>g.rightLimit-2)showCharacters(null,'map');
 }
}
window.addEventListener('pointerup',e=>endPointer(e));
window.addEventListener('pointercancel',e=>endPointer(e,true));
mapSvg.addEventListener('click',()=>{if(performance.now()>=blockClickUntil)clearAtlasInfo();});
// Location illustrations are separate from heraldry and map markers.
const ATLAS_DETAIL_ART = {
  "aster": "아스테르 황궁",
  "frost": "프로스트 북부대공성",
  "arden": "아르덴 변경백성",
  "rosenheim": "로젠하임 황도 저택의 장미정원",
  "valtern": "발테른 황도 저택",
  "blanche": "블랑셰 황도 저택",
  "marenos": "마레노스 공작성",
  "verkain": "베르카인 왕궁",
  "arvelos": "아르벨로스 원로원 의사당",
  "sanctia": "산크티아 교황청",
  "temple": "루미나르 대신전",
  "tower": "마탑",
  "academy": "루미나르 마법 아카데미",
  "rosenheim-castle": "로젠하임성",
  "valtern-castle": "발테른성",
  "blanche-manor": "블랑셰 영지 저택"
};
const ATLAS_SEAT_ART = {rosenheim:"rosenheim-castle",valtern:"valtern-castle",blanche:"blanche-manor"};
function atlasDetailIllustration(id,lazy=false){
 const caption=ATLAS_DETAIL_ART[id];if(!caption)return null;
 const figure=H('figure',{class:'atlas-detail-illustration'});
 figure.append(H('img',{src:archiveAsset('assets/locations/'+id+'.webp'),alt:caption,width:'1200',height:'675',decoding:'async',...(lazy?{loading:'lazy'}:{})}),H('figcaption',{},caption));
 return figure;
}
function showHouse(id,institutionView='tower'){
 if(archiveTurnActive())return;
 const isTower=id==='tower',isTemple=id==='temple',isInstitution=isTower||isTemple;
 const site=isInstitution?ATLAS.places.find(p=>p.id===id):null;
 const r=site&&site.detail?{...site,...site.detail}:ATLAS.regions.find(r=>r.id===id);if(!r)return;
 const isAcademy=isTower&&institutionView==='academy';
 selectedHouse=id;
 const next=document.getElementById('detailNext');next.hidden=!(id==='sanctia'||isInstitution);next.textContent=id==='sanctia'?'대신전 ›':isTemple?'마탑 ›':'등장인물 ›';document.getElementById('detailSpacer').hidden=!next.hidden;
 document.querySelector('#atlasDetail .atlas-detail-top span').textContent=isTower?(isAcademy?'WORLD ARCHIVE · MAGIC ACADEMY':'WORLD ARCHIVE · MAGIC TOWER'):isTemple?'WORLD ARCHIVE · GRAND TEMPLE':'WORLD ARCHIVE · COAT OF ARMS';
 setHidden(mapScene,true);setHidden(characterScene,true);setHidden(detailScene,false);currentPage='house';gestureStart=null;
 const root=document.getElementById('detailContent');root.replaceChildren();
 if(isTower){
   const tabs=H('nav',{class:'institution-tabs','aria-label':'기관 선택'});
   for(const [view,label] of [['tower','마탑'],['academy','마법 아카데미']]){
      const button=H('button',{type:'button','aria-pressed':String(institutionView===view)},label);
      button.addEventListener('click',()=>showHouse(id,view));tabs.append(button);
   }
   root.append(tabs);
 }
 const illustration=atlasDetailIllustration(isAcademy?'academy':ATLAS_SEAT_ART[id]||id);if(illustration)root.append(illustration);
 const familyName=isAcademy?r.academy.name:isTower?'마탑':isTemple?r.name:{aster:'아스테르 황가',frost:'프로스트 대공가',rosenheim:'로젠하임 후작가',arden:'아르덴 변경백가',valtern:'발테른 공작가',blanche:'블랑셰 백작가',marenos:'마레노스 공작가',verkain:'베르카인 왕국',arvelos:'아르벨로스 공화국',sanctia:'산크티아 교황령',tower:'마탑 · 마법 아카데미'}[id];
 const hero=H('div',{class:'house-hero'});hero.append(H('img',{src:isInstitution?archiveAsset(isTemple?'assets/archive-art/map-grand-temple.webp':isAcademy?'assets/archive-art/map-magic-academy.webp':'assets/archive-art/map-magic-tower.webp'):(r.crestAsset||archiveAsset('assets/crests/detail/'+id+'.webp')),alt:isInstitution?(isTemple?r.name:isAcademy?r.academy.name:'마탑'):r.name+' 문장'}));
 const intro=H('div');intro.append(H('p',{class:'english'},isAcademy?r.academy.en:['verkain','arvelos'].includes(id)?r.en:r.house),H('h1',{},familyName),H('p',{class:'territory-name'},isInstitution?r.seat:r.en));
 if(r.motto)intro.append(H('p',{class:'motto'},'“'+r.motto+'”'));
 if(id==='sanctia')intro.append(H('p',{class:'motto'},'교황 요한 24세 · 독립 신정국가'));
 hero.append(intro);root.append(hero);
 const info=H('dl',{class:'house-info'});
 for(const [k,v] of (isAcademy?[['위치',r.seat],...r.academy.details]:isInstitution?[['위치',r.seat],['기관 개요',r.history],['주요 활동',r.economy],['역할과 전통',r.politics]]:[...(r.capital?[['수도',r.capital]]:[]),[id==='sanctia'?'주요 기관':'본성·거처',id==='sanctia'?'교황청 · 성기사단 본부':r.seat],['영지·지리',r.tip],[id==='sanctia'?'경제·재정':'경제·산업',r.economy],['역사',r.history],['오늘의 모습',r.politics],...(r.motto?[['가문 문구',r.motto]]:[])])){const item=H('div');item.append(H('dt',{},k),H('dd',{},v));info.append(item);}root.append(info);
 if(ATLAS_SEAT_ART[id]){const mansion=atlasDetailIllustration(id,true);if(mansion)root.append(mansion);}
 if(r.familyCrest){
  const family=H('div',{class:'family-inset'}),description=H('div');
  family.append(H('img',{src:archiveAsset('assets/crests/detail/'+r.familyCrest+'.webp'),alt:r.house+' 문장'}));
  description.append(H('strong',{},r.house),H('p',{},id==='verkain'?'바토리 왕가 · 현 왕조의 가문 문장':'콘티니 가문 · 공화국의 유력 정치·상업 가문'));
  family.append(description);root.append(family);
 }
 if(r.sealAsset){
  const seal=H('div',{class:'family-inset sanctia-seal'}),description=H('div');
  seal.append(H('img',{src:r.sealAsset,alt:'산크티아 교황령의 백금색 인장',loading:'lazy'}));
  description.append(H('strong',{},'교황령 인장'),H('p',{},'백금색 인장 · 금색 십자가 문장과 구분되는 공식 인장.'));
  seal.append(description);root.append(seal);
 }
 if(r.institutions && !isAcademy){
   const section=H('section',{class:'sanctia-institutions'});
   section.append(H('h2',{class:'house-subtitle'},isTower?'마탑 조직 및 전공':isTemple?'대신전 조직 및 역할':'신전 조직 및 상징'));
   const list=H('dl',{class:'house-info'});
   for(const [title,text] of r.institutions){const item=H('div');item.append(H('dt',{},title),H('dd',{},text));list.append(item);}section.append(list);root.append(section);
 }
 if(isAcademy){
   const a=r.academy, section=H('section',{class:'academy-section'});
   section.append(H('h2',{class:'house-subtitle academy-curriculum-heading'},'학년별 교육과정'));
   const table=H('table',{class:'academy-curriculum','aria-label':'학년별 교육과정'});
   const head=H('thead'),header=H('tr');
   for(const title of ['학년','교육 단계','주요 내용'])header.append(H('th',{scope:'col'},title));
   head.append(header);const body=H('tbody');
   for(const [grade,stage,content] of a.curriculum){const row=H('tr');row.append(H('th',{scope:'row'},grade),H('td',{},stage),H('td',{},content));body.append(row);}
   table.append(head,body);section.append(table);root.append(section);
 }
 root.append(H('h2',{class:'house-subtitle'},isAcademy?'아카데미 주요 인물':isTower?'마탑 주요 인물':'주요인물'));
 const members=H('div',{class:'house-members'});
 for(const [name,role,personId,portraitAsset,appearance] of (isAcademy?r.academy.members:r.members)){
  const portrait=portraitAsset || (personId && ATLAS.people[personId] ? archiveAsset('assets/characters/'+personId+'.webp') : null);
  const isCollective=['아르덴 변경백가','추기경단'].includes(name);
  const hasPortraitFrame=Boolean(portrait)||!isCollective;
  const card=H(personId?'button':'div',{class:'member-card'+(hasPortraitFrame?' member-card--portrait':''),...(personId?{type:'button'}:{})});
  const copy=hasPortraitFrame?H('div',{class:'member-card__copy'}):card;
  if(hasPortraitFrame){
   const thumbnail=portrait?H('img',{class:'member-card__portrait',src:portrait,alt:name,loading:'lazy',width:'60',height:'60'}):H('div',{class:'member-card__portrait member-card__portrait--unassigned',role:'img','aria-label':'초상화 미등록',title:'초상화 미등록'});
   card.append(thumbnail,copy);
  }
  copy.append(H('strong',{},name),H('span',{},role));
  if(appearance)copy.append(H('small',{},appearance));
  if(personId){copy.append(H('small',{},'인물 상세 보기'));card.addEventListener('click',()=>showCharacters(personId,'house'));}
  members.append(card);
 }
 root.append(members);
 if(isTower&&!isAcademy&&r.historicalMembers?.length){
  root.append(H('h2',{class:'house-subtitle'},'역사적 인물'));
  const historical=H('div',{class:'house-members'});
  for(const [name,description] of r.historicalMembers){
   const card=H('div',{class:'member-card'});
   card.append(H('strong',{},name),H('span',{},description));
   historical.append(card);
  }
  root.append(historical);
 }
 updateHousePageNumber(id);root.scrollTop=0;root.focus({preventScroll:true});
}
function backFromHouse(){showAtlas();}
window.addEventListener('resize',()=>{if(currentPage==='map')renderMapState();},{passive:true});
atlasSingle.addEventListener('change',()=>{if(currentPage==='map')renderMapState();});
document.getElementById('detailBack').addEventListener('click',backFromHouse);
document.getElementById('detailNext').addEventListener('click',()=>{if(selectedHouse==='sanctia')showHouse('temple');else if(selectedHouse==='temple')showHouse('tower');else if(selectedHouse==='tower')showCharacters(null,'house');});
initAtlas();
if(document.fonts&&document.fonts.ready){
  document.fonts.ready.then(()=>{atlasRibbonsMeasured=false;if(currentPage==='map')measureAtlasRibbons();});
}

