const fs=require('fs'), vm=require('vm');
const A=vm.runInNewContext(fs.readFileSync(__dirname+'/atlas-data.js','utf8')+'\nATLAS');
const main=A.regions.filter(r=>r.id!=='arvelos'&&r.id!=='sanctia');
const coastalRegions=A.regions.filter(r=>r.id==='arvelos'||r.id==='sanctia');
const wild="M 1010 592 L 1124 580 1175 604 1238 630 1292 592 1346 618 1361 661 1312 713 1258 716 1190 751 1150 733 1097 720 1050 676 1073 618 Z";
const land=main.map(r=>'<path d="'+r.path+'"/>').join('')+'<path d="'+wild+'"/>'+coastalRegions.map(r=>'<path d="'+r.path+'"/>').join('');
const solea="M 716 125 C 698 172 736 204 697 235 S 636 285 657 318 C 674 355 720 383 682 420 C 649 450 594 418 557 443 S 495 478 452 460 C 411 442 373 465 329 481 S 249 464 215 480 S 142 484 105 501";
const ernos="M 1176 625 C 1134 633 1124 665 1070 674 S 1010 649 961 675 C 907 704 877 639 828 642 S 787 663 765 635 C 745 609 716 566 686 562 S 627 588 602 633 C 575 678 540 662 494 655 S 422 632 381 654 321 683 277 671 S 197 690 138 692";
let seed=8301;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
const mountain=(x,y,s,snow)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-28 18 -5 -28 4 -12 18 -37 43 18Z" fill="'+(snow?'#aaa9a0':'#ab9f83')+'" stroke="#6f6959" stroke-width="1.2"/><path d="M-5 -28 -2 -4 -12 -9 -16 0 M18 -37 24 -5 15 -12 9 6" fill="none" stroke="#726e60" stroke-width="1.3"/><path d="M-5 -28 4 -12 18 -37 29 -13 20 -16 15 -7 7 -15 0 -8 -6 -16 -12 -13Z" fill="'+(snow?'#f1eee1':'#d7cbb0')+'"/><path d="M-19 18 0 6 8 17 M20 18 34 10" stroke="#8b8064" fill="none"/></g>';
const tree=(x,y,s,black=false)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 -20 -11 -2 -6 -3 -14 9 -2 9 -2 15 2 15 2 9 14 9 6 -3 11 -2Z" fill="'+(black?'#39483d':'#78836a')+'" stroke="'+(black?'#28382d':'#505b48')+'" stroke-width="1.1"/><path d="M0 -15 -4 1 1 0" fill="none" stroke="'+(black?'#768071':'#a6ad8d')+'" stroke-width="1"/></g>';
let m='',f='',fields='',hills='';
for(let i=0;i<52;i++){const x=260+i*14.5+rnd()*28,y=160+Math.sin(i*.36)*20+rnd()*48;m+=mountain(x,y,.55+rnd()*.58,true)}
for(let i=0;i<24;i++){const x=870+rnd()*155,y=300+rnd()*230;m+=mountain(x,y,.36+rnd()*.43,false)}
for(let i=0;i<105;i++){const x=1050+rnd()*245,y=555+rnd()*140;if(((x-1160)/130)**2+((y-620)/80)**2<1)f+=tree(x,y,.50+rnd()*.50,true)}
for(let i=0;i<95;i++){let x=260+rnd()*650,y=260+rnd()*600;if(rnd()>.52&&x>520&&x<820&&y>355&&y<540)continue;f+=tree(x,y,.28+rnd()*.3)}
for(let i=0;i<35;i++){const x=230+rnd()*760,y=430+rnd()*410;fields+='<g transform="translate('+x+' '+y+') rotate('+(-15+rnd()*30)+')" opacity=".32"><path d="M0 0h30v17H0Z M3 4h24 M3 8h24 M3 12h24" stroke="#92845e" stroke-width="1" fill="none"/></g>'}
for(let i=0;i<85;i++){const x=245+rnd()*1125,y=210+rnd()*650;hills+='<path d="M'+x+' '+y+' q8 -11 17 0 q7 -8 14 0" stroke="#8e876b" stroke-width="1.2" fill="none" opacity=".25"/>'}
const wave=(x,y)=>'<path d="M'+x+' '+y+'q12 -5 24 0t24 0 m-34 6q10 -4 20 0t20 0" fill="none" stroke="#85a0a2" stroke-width="1" opacity=".5"/>';
let waves='';for(let i=0;i<92;i++){waves+=wave(rnd()*1440,rnd()*1000)}
const canals=["M 980 679 L 1000 734 958 771 987 813","M 915 666 L 904 731 947 761 955 799","M 1000 734 L 904 731 872 774","M 479 655 L 470 709 520 742","M 379 654 L 373 703 420 735","M 373 703 L 470 709"];
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 1000" width="1440" height="1000">
<defs><linearGradient id="sea" x2="0.8" y2="1"><stop stop-color="#a6baba"/><stop offset=".65" stop-color="#789c9e"/><stop offset="1" stop-color="#547b82"/></linearGradient><linearGradient id="sand" x2=".2" y2="1"><stop stop-color="#e3ded0"/><stop offset=".37" stop-color="#d9d0b1"/><stop offset="1" stop-color="#c9c29e"/></linearGradient><pattern id="grid" width="76" height="76" patternUnits="userSpaceOnUse"><path d="M76 0H0V76" stroke="#705f48" opacity=".1" fill="none"/></pattern><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="8"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".075"/></feComponentTransfer><feBlend in="SourceGraphic" mode="multiply"/></filter><clipPath id="land">${land}</clipPath><clipPath id="seaonly"><path fill-rule="evenodd" d="M0 0H1440V1000H0Z ${main.map(r=>r.path).join(' ')} ${wild} ${coastalRegions.map(r=>r.path).join(" ")}"/></clipPath></defs>
<rect width="1440" height="1000" fill="url(#sea)"/><g clip-path="url(#seaonly)">${waves}</g>
<g fill="#c0c4a7" stroke="#55797e" stroke-width="10" stroke-linejoin="round" opacity=".8">${land}</g><g fill="#e1d0a7" stroke="#9c9a7d" stroke-width="3" stroke-linejoin="round">${land}</g>
<g clip-path="url(#land)"><rect width="1440" height="1000" fill="url(#sand)"/><path d="M 180 80 H 1060 L 1090 230 960 315 800 320 640 292 500 330 180 330Z" fill="#dfe1d8" opacity=".85"/>
<path d="M 220 360 Q 420 275 520 386 T 690 575 L 540 650 200 570Z" fill="#c9c59c" opacity=".55"/>
<path d="M 750 545 Q 860 570 1070 635 T 1100 850 L 760 855Z" fill="#bfc29a" opacity=".7"/>
<path d="M 1060 495 Q 1150 530 1300 600 L 1270 690 1100 745 1020 654Z" fill="#8e9b7b" opacity=".65"/>
<path d="M 860 265 Q 940 330 1000 470 T 982 620L 848 590 800 363Z" fill="#c3b496" opacity=".5"/>
${hills}${fields}${m}${f}
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${solea}" stroke="#e7e0bd" stroke-width="9"/><path d="${solea}" stroke="#719c9e" stroke-width="5.8"/><path d="${ernos}" stroke="#e7e0bd" stroke-width="9"/><path d="${ernos}" stroke="#719c9e" stroke-width="6.2"/>${canals.map(d=>'<path d="'+d+'" stroke="#719c9e" stroke-width="2.9"/>').join('')}<path d="M650 315 L602 333 548 375 M660 215 L610 222 565 261 M1078 672L1120 716" stroke="#719c9e" stroke-width="2"/></g>
</g>
<path d="M215 480 Q155 482 105 501 M247 680 Q192 690 138 692" fill="none" stroke="#7a9da1" stroke-width="6" stroke-linecap="round"/>
<rect x="14" y="14" width="1412" height="972" fill="url(#grid)" stroke="#665d49" stroke-width="2" opacity=".45"/><rect x="21" y="21" width="1398" height="958" fill="none" stroke="#ded1aa" stroke-width="1.6"/><rect width="1440" height="1000" fill="none" filter="url(#grain)"/>
<g transform="translate(110 116)" stroke="#4d544b" fill="none"><circle r="54" stroke-width="1"/><circle r="43" stroke-width=".7"/><path d="M0 -69 8 -7 69 0 8 7 0 69 -8 7 -69 0 -8 -7Z" fill="#d9d1ae" stroke-width="1.5"/><path d="M0 -69 0 0 -8 -7Z M69 0 0 0 8 -7Z M0 69 0 0 8 7Z M-69 0 0 0 -8 7Z" fill="#4d544b"/><path d="M-35 -35 35 35 M35 -35 -35 35" stroke-width=".9"/><text y="-77" text-anchor="middle" font-family="Georgia, serif" font-size="16" fill="#46534d" stroke="none">N</text><text y="88" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="#46534d" stroke="none">S</text></g>
<g transform="translate(105 900)" font-family="Georgia, serif" fill="#38555a"><text font-size="16" letter-spacing="2">CALDERION</text><path d="M0 15H126 M0 10v10 M63 10v10 M126 10v10" stroke="#38555a" fill="none"/><text y="37" font-size="11" letter-spacing="1">CARTOGRAPHIC ARCHIVE</text></g>
</svg>`;
fs.writeFileSync(__dirname+'/calderion-terrain.svg',svg);
