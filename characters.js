/* The Oath of White Night — the character leaves of the world archive.
   All page numbers are assigned from the same ordered manifest. */
const CHARACTER_ORDER = ['luciel','cailus','serena','rosalind','adrian','leonel','edwin','yurian','ilona','perla','maria','konrad','gabriel'];
const CHARACTER_INDEX = [CHARACTER_ORDER.slice(0,4), CHARACTER_ORDER.slice(4)];
const ORIGINAL_STORY_ROLES = {luciel:'서브남주',cailus:'남주인공',serena:'여주인공',rosalind:'악녀'};
const PREFERRED_HOUSE_ORDER = ['aster','frost','arden','rosenheim','valtern','blanche','marenos','verkain','arvelos','sanctia','temple','tower'];
const HOUSE_ORDER = [...PREFERRED_HOUSE_ORDER, ...ATLAS.regions.map(r=>r.id).filter(id=>!PREFERRED_HOUSE_ORDER.includes(id))];
const BOOK_PAGE_ORDER = [
  'toc', 'world', 'map-left', 'map-right',
  ...HOUSE_ORDER.filter(id=>['tower','temple'].includes(id)||ATLAS.regions.some(r=>r.id===id)).map(id=>'house:'+id),
  ...CHARACTER_INDEX.map((_,i)=>'directory:'+i),
  ...CHARACTER_ORDER.map(id=>'person:'+id), 'timeline'
];
function bookPageNumber(key) {
  const position = BOOK_PAGE_ORDER.indexOf(key);
  return position === -1 ? null : 3 + position;
}
function bookPageLabel(key) {
  const n = bookPageNumber(key);
  return n === null ? '' : '- '+ n +' -';
}
document.querySelectorAll('[data-page-key]').forEach(el=>{
  el.textContent=bookPageLabel(el.dataset.pageKey);
});
function updateHousePageNumber(id){
  document.getElementById('housePageNumber').textContent=bookPageLabel('house:'+id);
}

/* Additional PUBLIC character details. Heights and unconfirmed ages are editable
   suggestions, not hidden lore. No meta knowledge or changed-world plot. */
const CHARACTER_PROFILES = {
  luciel: {short:'루시엘',rank:'오러 엑스퍼트 (Aura Expert)',age:24,height:188,appearance:'백금발, 맑은 벽안',personality:'여유롭고 예의 바르며 판단력이 빠르다.',description:'오토 황제와 엘레오노라 황후의 장남으로, 장차 아스테르의 황위를 이을 황태자이다. 예의 바르고 여유로운 모습으로 황실의 공적인 자리에 나서며, 제후들과 각국의 인사들을 만나 제국의 미래를 준비하고 있다.'},
  cailus: {short:'카일러스',rank:'오러 마스터 (Aura Master)',age:27,height:192,appearance:'흑발, 회흑안',personality:'무뚝뚝하고 현실적이며 결단력과 책임감이 강하다.',description:'끝없는 설원을 지키는 프로스트의 대공. 검은빛 검기를 자유롭게 다루는 희귀한 오러 마스터로, 마수와 맞서는 북방의 군대를 이끈다. 백성과 병사들의 안전을 무엇보다 중시하며, 아스테르와 협력하면서도 프로스트의 독립을 굳건히 지킨다.'},
  serena: {short:'세레나',rank:'서클 미측정 · 치유마법 특화',age:20,height:164,appearance:'금발, 연보랏빛 눈',personality:'다정하고 올곧으며 어려움 속에서도 당차다.',description:'쇠락한 명문 블랑셰 백작가의 영애이자 『백야의 서약』의 여주인공. 열아홉에 치유마법을 깨우친 뒤 남부 영지에서 도움이 필요한 이들을 돌보았다. 어느 기관에도 소속되지 않은 치유마법 능력자인 그녀는 황궁의 봄 대연회에서 데뷔탕트를 치른다.'},
  rosalind: {short:'로잘린드',age:21,height:168,appearance:'적발, 적안',personality:'자신감 있고 재치 있으며 사교에 능하다.',description:'제국 서부의 풍요로운 로젠하임 후작가에서 태어난 영애. 자신감과 재치로 사교계에서 두각을 드러낸다. 붉은 장미와 루비, 검은 레이스 부채는 그녀를 떠올리게 하는 상징이다.'},
  adrian: {short:'에드리안',age:25,height:189,appearance:'백발, 녹안',personality:'온화하고 세심하며 예의를 중시한다.',description:'황실 방계 3대손이자 남부의 명문 발테른 공작가를 이을 장남이다. 풍요로운 들판과 에르노스 대하를 품은 영지에서 가문의 일을 익혀 왔으며, 온화하고 세심한 태도로 국정의 여러 사안에도 참여한다.'},
  leonel: {short:'레오넬',rank:'오러 엑스퍼트 (Aura Expert)',age:29,height:190,appearance:'짙은 청색 머리, 푸른 눈',personality:'호쾌하고 친화적이며 현장 실무에 밝다.',description:'푸른 바다를 품은 마레노스 공작가의 현 가주. 제국 해군의 제독으로서 항로와 바다를 지키는 한편 자신의 영지도 돌본다. 고모 엘레오노라가 현 황후로, 황실과도 가까운 인연을 맺고 있다.'},
  edwin: {short:'에드윈',rank:'7서클',age:28,height:186,appearance:'은빛 장발, 보랏빛 눈',personality:'지적 호기심이 강하고 논리와 연구를 중시한다.',description:'보랏빛 마력을 지닌 마도공학자이자 마탑의 수장. 열여덟에 루미나르 마법 아카데미에 조기입학하여 스물두 살에 졸업했다. 뛰어난 연구 성과로 840년, 스물여섯의 나이에 역대 최연소 마탑주가 되었다.'},
  yurian: {short:'유리안',rank:'은총급 신성력 보유 (Grace)',age:31,height:187,appearance:'금빛 장발, 금안',personality:'온화하고 통찰력 있으며 자비와 책임을 중시한다.',description:'평민 출신으로 루미나르 대신전의 대신관이 된 인물. 제국 각지의 신전과 성직자들을 살피며 구휼, 신성재판, 종교 외교를 맡고 있다. 백금색 신성력은 축성·정화·방호에 뛰어나며 축복과 치유에도 쓰인다. 매년 황제의 신년 및 건국 기념 축성을 집전하고, 재난이 닥치면 성기사단과 힘을 모은다.'},
  ilona: {short:'일로나',age:29,height:163,appearance:'더스티 로즈빛 머리, 올리브 녹안',personality:'사교적이고 능숙하며 협상에 밝다.',description:'베르카인 왕실의 방계 출신으로, 외교대신이자 아스테르에 머무는 특명전권대사이다. 뛰어난 사교 감각과 협상 수완으로 두 나라를 오가는 외교의 가교 역할을 하며 왕국의 이익을 지키기 위해 교섭에 나선다.'},
  perla: {short:'페를라',age:26,height:160,appearance:'갈색 머리, 회갈색 눈',personality:'이성적이고 꼼꼼하며 원칙을 중시한다.',description:'해상 상업으로 번영한 아르벨로스의 명문 콘티니 가문 출신. 젊은 원로원 의원으로서 대평의회 아래서 나라의 여러 현안을 살피며 동료 의원들과 논의하고 결정에 참여한다. 원칙과 이성을 중시하는 태도가 깊은 인상을 남긴다.'},
  maria: {short:'마리어 1세',age:50,accession:'제국력 821년',portrait:'maria_i.webp',description:'베르카인의 왕관을 쓰고 21년간 왕국을 이끌어 온 여왕. 821년, 스물아홉의 나이에 즉위했다. ‘위대한 마리어(Maria the Magnificent)’, ‘작약의 여왕(The Peony Queen)’으로 불리며, 페르난도 2세와의 혼인으로 인접 독립 공국과 왕조연합을 이루었다. 아스테르와 우호를 지키면서 베르카인만의 외교와 교역망을 넓히고 학술과 예술, 궁정 문화를 후원한다. 신식 체스의 강력한 퀸은 그녀에게서 영감을 얻었다는 일화가 전해진다.'},
  konrad: {short:'콘라트',rank:'3서클',age:22,birthday:'4월 28일',portrait:'konrad.webp',appearance:'푸른 머리, 옅은 회색 눈',description:'오토 황제와 엘레오노라 황후의 차남이자 루시엘의 동생. 현재 루미나르 마법 아카데미 2학년으로, 청람색 마력을 지닌 원소마법 전공생이다. 황궁에서는 제2황자이지만, 아카데미에서는 여느 학생처럼 밀려드는 과제와 시험에 치여 지낸다.'},
  gabriel: {short:'가브리엘',rank:'은총급 신성력 보유 (Grace)',age:28,portrait:'gabriel.webp',appearance:'은발, 청안',description:'교황을 섬기는 성기사단을 이끄는 기사단장이다. 은총급 신성력을 지녔으며, 특히 전투와 무기 강화에 뛰어나다. 성기사들과 함께 신앙과 성지, 순례자들을 지키며 마수로 인한 재난이 닥치면 각국의 신전과 협력해 피해를 입은 이들을 돕는다.'},
};
const CHARACTER_LEAVES = [
  ...CHARACTER_INDEX.map((ids,i)=>({key:'directory:'+i,ids,type:'directory'})),
  ...CHARACTER_ORDER.map(id=>({key:'person:'+id,id,type:'person'}))
];
const characterBook = document.getElementById('characterContent');
const characterPrevious = document.getElementById('characterPrevious');
const characterNext = document.getElementById('characterTimeline');
const characterStatus = document.getElementById('characterStatus');
const characterBack = document.getElementById('characterBack');
const characterSpread = window.matchMedia('(orientation: landscape) and (min-width: 600px)');
const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let characterLeaf = 0, characterTurning = false, characterTurnTimer=0;
let characterPointer = null, characterClickBlock = 0;

function currentCharacterSpreadStart(index=characterLeaf){
  return characterSpread.matches?Math.floor(index/2)*2:index;
}
function makePortrait(id,small=false){
  const stage=H('div',{class:'portrait-wreath-stage '+(small?'directory-portrait':'profile-portrait')});
  const frame=H('div',{class:'portrait-frame'});
  frame.append(H('img',{
    src:CHARACTER_PROFILES[id].portrait || archiveAsset('assets/characters/'+id+'.webp'),
    alt:CHARACTER_PROFILES[id].short+' 초상화',
    width:'960',height:'960',draggable:'false',decoding:'async'
  }));
  stage.append(frame);
  return stage;
}
function createCharacterLeaf(leaf,index){
  const page=H('article',{class:'character-leaf '+(leaf.type==='directory'?'directory-leaf':'profile-leaf'),
    'data-leaf':String(index),'aria-label':bookPageLabel(leaf.key)+' '+(leaf.type==='directory'?'등장인물 목차':CHARACTER_PROFILES[leaf.id].short)});
  const body=H('div',{class:'character-leaf-body'});
  if(leaf.type==='directory'){
    if(index===0){const title=H('h1',{class:'directory-heading'});title.append(H('img',{class:'ink-title',src:'assets/archive-art/heading-characters.webp',alt:'등장인물'}));body.append(title);}
    const grid=H('div',{class:'portrait-grid '+(leaf.ids.length===4?'two-rows':leaf.ids.length===9?'nine-portraits':'three-rows')});
    for(const id of leaf.ids){
      const button=H('button',{class:'portrait-card',type:'button','data-person':id,'aria-label':ATLAS.people[id][0]+' 상세 페이지'});
      button.append(makePortrait(id,true));
      const storyRole=index===0?ORIGINAL_STORY_ROLES[id]:null;
      if(storyRole){button.classList.add('has-story-role');button.append(H('small',{class:'directory-story-role'},storyRole));}
      button.append(H('span',{class:'directory-character-name'},CHARACTER_PROFILES[id].short));
      button.addEventListener('click',()=>showCharacters(id,'directory'));
      grid.append(button);
    }
    body.append(grid);
  } else {
    const id=leaf.id, p=CHARACTER_PROFILES[id], person=ATLAS.people[id];
    body.append(makePortrait(id));
    const heading=H('div',{class:'profile-heading'});
    heading.append(H('h1',{tabindex:'-1'},p.short),H('p',{class:'profile-full-name'},person[0]),H('p',{class:'profile-role'},person[2]));
    body.append(heading);
    const facts=H('dl',{class:'character-facts'});
    const birthday=chronicleData.find(item=>item.type==='birthday' && item.title===p.short+'의 생일');
    const entries=[['나이',p.age+'세'],...(p.height?[['키',p.height+'cm']]:[]),...(birthday||p.birthday?[['생일',birthday?birthday.date.replace('.', '월 ')+'일':p.birthday]]:[]),...(person[5]?[['상징',person[5]]]:[]),...(p.accession?[['즉위',p.accession]]:[]),...(p.rank?[['경지',p.rank]]:[]),...(p.appearance?[['외관',p.appearance]]:[]),...(p.personality?[['성격',p.personality]]:[])];
    for(const [key,value] of entries){
      const item=H('div',{class:(key==='외관'||key==='성격'||key==='경지')?'fact-wide':''});
      item.append(H('dt',{},key),H('dd',{},value));facts.append(item);
    }
    body.append(facts,H('p',{class:'character-description'},p.description));
    const back=H('button',{type:'button',class:'directory-return'},'‹ 인물 목차로 돌아가기');
    back.addEventListener('click',()=>goCharacterLeaf(0));
    page.append(body,back,H('footer',{class:'character-page-number'},bookPageLabel(leaf.key)));
    return page;
  }
  page.append(body,H('footer',{class:'character-page-number'},bookPageLabel(leaf.key)));
  return page;
}

function renderCharacterBook(){
  const start=currentCharacterSpreadStart(), end=Math.min(start+(characterSpread.matches?2:1),CHARACTER_LEAVES.length);
  const fragment=document.createDocumentFragment();
  for(let i=start;i<end;i++)fragment.append(createCharacterLeaf(CHARACTER_LEAVES[i],i));
  characterBook.replaceChildren(fragment);
  characterBook.classList.toggle('is-spread',characterSpread.matches);
  selectedPerson=CHARACTER_LEAVES[characterLeaf].id||null;
  const first=bookPageNumber(CHARACTER_LEAVES[start].key),last=bookPageNumber(CHARACTER_LEAVES[end-1].key);
  characterStatus.replaceChildren(H('span',{},bookPageLabel(CHARACTER_LEAVES[start].key)));if(first!==last)characterStatus.append(H('span',{},bookPageLabel(CHARACTER_LEAVES[end-1].key)));characterStatus.classList.toggle('is-spread',first!==last);
  characterPrevious.textContent=start===0?'‹ 지도':'‹ 이전';
  characterPrevious.setAttribute('aria-label',start===0?'지도 페이지':'이전 페이지');
  characterNext.textContent=end===CHARACTER_LEAVES.length?'연표 ›':'다음 ›';
  characterNext.setAttribute('aria-label',end===CHARACTER_LEAVES.length?'연표 페이지':'다음 페이지');
  characterBack.textContent=selectedPerson?'인물 목차':characterOrigin==='house'?'‹ 가문':characterOrigin==='toc'?'‹ 목차':'‹ 지도';
  characterBack.hidden=!selectedPerson&&(characterOrigin==='toc'||characterBack.textContent===characterPrevious.textContent);
}
function finishCharacterTurn(){
  clearTimeout(characterTurnTimer);
  characterBook.querySelectorAll('.turning-leaf').forEach(el=>el.remove());
  characterBook.classList.remove('is-turning','is-entering');
  characterTurning=false;
}
function goCharacterLeaf(index,{animate=true,entering=false,focus=false}={}){
  index=Math.max(0,Math.min(CHARACTER_LEAVES.length-1,index));
  if(characterTurning)finishCharacterTurn();
  const oldStart=currentCharacterSpreadStart(),newStart=currentCharacterSpreadStart(index);
  const forward=newStart>=oldStart;
  const oldPages=[...characterBook.querySelectorAll(':scope > .character-leaf')];
  const outgoing=(!entering&&animate&&newStart!==oldStart&&oldPages.length&&!motionReduced.matches)
    ?oldPages[forward?oldPages.length-1:0].cloneNode(true):null;
  characterLeaf=index;renderCharacterBook();
  if(outgoing){
    outgoing.classList.add('turning-leaf',forward?'turn-forward':'turn-backward');
    outgoing.setAttribute('aria-hidden','true');outgoing.inert=true;
    characterBook.append(outgoing);characterBook.classList.add('is-turning');
    characterTurning=true;characterTurnTimer=setTimeout(finishCharacterTurn,610);
  } else if(entering&&animate&&!motionReduced.matches){
    characterBook.classList.add('is-entering');
    characterTurning=true;characterTurnTimer=setTimeout(finishCharacterTurn,480);
  }
  if(focus){
    const h=characterBook.querySelector('[data-leaf="'+index+'"] h1');
    (h||characterBook).focus({preventScroll:true});
  }
}
function showCharacters(id=null,origin='map'){
  if(archiveTurnActive()||(id&&!CHARACTER_ORDER.includes(id)))return;
  const entering=currentPage!=='characters';
  const oldPaper=currentPage==='map'?captureArchivePaper(mapScene.querySelector('.atlas-sheet')):null;
  if(origin!=='directory'){
    characterOrigin=origin;characterReturnHouse=origin==='house'?selectedHouse:null;
  }
  setHidden(mapScene,true);setHidden(detailScene,true);setHidden(document.getElementById('chronicle'),true);
  tocScene.classList.remove('is-visible');tocScene.setAttribute('aria-hidden','true');
  setHidden(characterScene,false);currentPage='characters';gestureStart=null;
  goCharacterLeaf(id?CHARACTER_ORDER.indexOf(id)+CHARACTER_INDEX.length:0,{entering,animate:!entering,focus:true});
  if(oldPaper)animateArchiveTurn(oldPaper,characterScene.querySelector('.character-volume'),1);
}
function backFromCharacters(){
  if(archiveTurnActive())return;
  if(selectedPerson){goCharacterLeaf(0,{focus:true});return;}
  finishCharacterTurn();
  if(characterOrigin==='house'&&characterReturnHouse){setHidden(characterScene,true);showHouse(characterReturnHouse);return;}
  if(characterOrigin==='toc'){setHidden(characterScene,true);showToc();return;}
  showAtlas();
}
function navigateCharacter(direction){
  if(currentPage!=='characters'||characterTurning||archiveTurnActive())return;
  const step=characterSpread.matches?2:1,start=currentCharacterSpreadStart(),target=start+direction*step;
  if(target<0){finishCharacterTurn();if(characterOrigin==='house'&&characterReturnHouse==='tower')showHouse('tower');else showAtlas();return;}
  if(target>=CHARACTER_LEAVES.length){finishCharacterTurn();setHidden(characterScene,true);showChronicle();return;}
  goCharacterLeaf(target);
}
characterPrevious.addEventListener('click',()=>navigateCharacter(-1));
characterNext.addEventListener('click',()=>navigateCharacter(1));
characterBack.addEventListener('click',backFromCharacters);
document.getElementById('characterMainContents').addEventListener('click',()=>{if(archiveTurnActive())return;finishCharacterTurn();setHidden(characterScene,true);showToc();});
document.getElementById('chroniclePrevious').addEventListener('click',()=>{
  showCharacters(CHARACTER_ORDER[CHARACTER_ORDER.length-1],'map');
});
characterSpread.addEventListener('change',()=>{if(currentPage==='characters'){finishCharacterTurn();renderCharacterBook();}});
characterBook.addEventListener('click',e=>{
  if(e.target.closest('button,a')||characterTurning)return;
  const rect=characterBook.getBoundingClientRect();
  navigateCharacter(e.clientX<rect.left+rect.width/2?-1:1);
});

