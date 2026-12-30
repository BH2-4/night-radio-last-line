'use strict';
// 同一个码头的几个瞬间。只有真的播出后，候船的人才会改变去向。
const radioArt=(()=>{
  const each=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const screw=(x,y)=>`<g transform="translate(${x} ${y})"><circle r="5.6" fill="#141413"/><circle cy="-.6" r="4.4" fill="#747169"/><path d="M-2.5-2.5l5 5" stroke="#1e201f" stroke-width="2"/></g>`;
  function crowd(x,y,s,flip,coat,bag,walk){
    return `<g transform="translate(${x} ${y})scale(${flip*s} ${s})">
    <g class="${walk?'pedestrian':''}">
      <ellipse fill="#130f19" opacity=".52" rx="19" ry="3.2"/>
      <path d="M-4-22 -6-3 -1-2 M4-22 7-3 12-3" stroke="#191729" stroke-width="6.5" stroke-linecap="round" fill="none"/>
      <path fill="#472d38" d="M-8-44l16 1 1 4-12 4z"/>
      <path d="M-6-42Q-13-47-9-52L-2-58Q7-58 8-51L11-46 7-45 6-39Z" fill="#d49473"/>
      <path d="M-10-44Q-16-60-2-61L5-60 8-55 13-52 -2-52 -5-44Z" fill="#171826"/>
      <path d="M-9-41Q-13-32-14-17L-16-10 10-12 8-30Q10-44-9-41Z" fill="${coat}" stroke="#231927" stroke-width="1.7"/>
      <path d="M5-40Q9-36 9-30L11-15" stroke="#fbb579" stroke-width="2" fill="none"/>
      <path d="M-8-43L3-39 8-40 -4-37 -15-33 -16-38Z" fill="#fdbe79"/>
      <path d="M-4-34 -8-25 -3-18" stroke="#292037" stroke-width="6" stroke-linecap="round" fill="none"/>
      ${bag?'<rect x="-14" y="-16" width="22" height="15" rx="2" stroke="#1a1a27" stroke-width="2" fill="#ea793e"/><path d="M-10-16v14M4-16v14" stroke="#cf8961" stroke-width="2"/>':''}
      <path d="M-12 2 8 4 0 5 8 7 -5 8 -15 10 5 13 -3 15Z" opacity=".45" fill="${coat}"/>
    </g></g>`;
  }
  // 窗外最后一辆班车。把橘箱子画在后窗里，让人认得是同一个人。
  function lastBus(){
    return `<g transform="translate(-32 101)">
      <ellipse cx="107" cy="99" rx="119" ry="9" fill="#0a111c" opacity=".62"/>
      <path d="M0 13 182 0 219 7Q227 10 227 19V89L182 99 0 95Z" fill="#203a42" stroke="#1b1e29" stroke-width="3"/>
      <path d="M0 12 181 0 220 7 226 13 181 9 0 20Z" fill="#eabd83"/>
      <path d="M182 10 226 14V88L182 97Z" fill="#346870"/>
      <path d="M0 60 182 56 225 55V72L182 75 0 78Z" fill="#ce974f"/>
      <path d="M0 69 182 65 225 63" stroke="#fee3a3" stroke-width="2"/>
      ${each(4,i=>`<g transform="translate(${8+42*i} ${26-i*2})">
        <path d="M0 0 37-2V30L0 31Z" stroke="#101929" stroke-width="3" fill="url(#amber)"/>
        <path d="M8 30V19L14 15Q9 1 24 6L21 9Q24 15 21 17L29 24 30 30Z" fill="#38313a"/>
        ${i===3?'<path d="M12 8Q14 0 24 5L27 8 8 10Z" fill="#171826"/><path d="M6 30V21h17v9" fill="#fa7339" stroke="#241829"/><path d="M11 21v-3h6v3" stroke="#281e27" fill="none"/>':''}
        <path d="M9 1 -2 22v7l18-29Z" fill="#fff5bb" opacity=".26"/>
      </g>`)}
      <path d="M187 19 221 21 222 50H187Z" fill="#222837" stroke="#122029" stroke-width="2"/>
      <path d="M188 19l31 2v6l-31-3Z" fill="#ffc36e"/>
      <rect x="199" y="76" width="13" height="5" fill="#ecc269"/>
      <circle cx="139" cy="90" r="15" fill="#141727"/><circle cx="139" cy="90" r="7" fill="#726866"/>
      <path d="M178 93l52-9" stroke="#222538" stroke-width="7"/>
      ${each(2,i=>`<g transform="translate(${188+i*33} ${75-i*2})">
        <circle r="16" fill="#ff332e" opacity=".24"/><rect x="-3" y="-6" width="6" height="12" rx="2" fill="#ff5340"/>
        <circle r="2.4" fill="#ffd485"/><path d="M-4 28h8l7 2-11 1 7 2-9 2 5 3-11-1 2-3-6-2Z" fill="#ff7656" opacity=".6"/>
      </g>`)}
    </g>`;
  }
  function port(key,answered=false){
    const board=key==='AB'||key==='BC';
    const away=key==='BA'||key==='CA';
    const change=key==='CB';
    const stop=key==='AC';
    const waiting=stop&&answered, gone=key==='CA'&&answered;
    const on=board||change;
    const lamp=on?'#b6eda2':away?'#ff8058':'#ffc46e';
    const xs=({AB:[295,338,367,414,460],BC:[347,397,436,465,503],BA:[45,91,130,171,240],CA:[32,88,126,225],AC:[136,186,362,245,446],CB:[75,111,141,180,207]})[key]||[138,164,207,255,312];
    // 乙丙向右登船。红衣旅客和橘箱子一起排到画面最左边的队尾。
    const queue=key==='BC'?[2,1,0,3,4]:[0,1,2,3,4];
    const cabin=on?'#fff2bb':'#d79c67';
    return `<svg class="river" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 242" width="100%" role="img" aria-label="${waiting?'父亲提着橘箱子，独自站在亮着的路灯下':gone?'父亲乘上回程车，车尾灯映在湿漉漉的路面':board?'旅客走上通往南岸渡船的栈桥':away?'旅客提着箱子离开候船室':change?'旅客走向换乘窗口':stop?'一名值班员跑向码头':'夜班渡船靠在南岸，旅客还在等候'}">
      <defs>
        <linearGradient id="night-water" x2=".15" y2="1"><stop stop-color="#14232f"/><stop offset=".42" stop-color="#566c79"/><stop offset=".58" stop-color="#c18164"/><stop offset=".62" stop-color="#3b5965"/><stop offset="1" stop-color="#192d41"/></linearGradient>
        <linearGradient id="concrete" x2="0" y2="1"><stop stop-color="#7e6861"/><stop offset=".9" stop-color="#423744"/><stop offset="1" stop-color="#262638"/></linearGradient>
        <radialGradient id="para"><stop stop-color="#fff9c1" stop-opacity=".96"/><stop offset=".2" stop-color="#ffbe52" stop-opacity=".56"/><stop offset="1" stop-color="#ff8749" stop-opacity="0"/></radialGradient>
        <linearGradient id="amber" x2=".12" y2="1"><stop stop-color="#ffcd6b"/><stop offset="1" stop-color="#a95338"/></linearGradient>
        <filter id="frosted"><feTurbulence type="fractalNoise" baseFrequency=".64" numOctaves="2" seed="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
        <linearGradient id="glass" x2="0" y2="1"><stop stop-color="#10131a" stop-opacity=".65"/><stop offset=".27" stop-color="#1a1732" stop-opacity="0"/><stop offset=".78" stop-color="#201a18" stop-opacity="0"/><stop offset="1" stop-color="#0b0a18" stop-opacity=".68"/></linearGradient>
      </defs>
      <rect width="600" height="242" fill="url(#night-water)"/>
      <circle cx="448" cy="54" r="90" fill="url(#para)" opacity=".34"/>
      <circle cx="448" cy="54" r="22" fill="#ffdf9e"/>
      <path fill="#778292" opacity=".7" d="M198 71l203-10 46-6 38 3 59 2 56 5v3zM308 42l80-5 27 1 47 5 61 5z"/>
      ${each(43,i=>{
        const h=16+(i*31%42),x=i*15-3;
        return `<path d="M${x} 128v-${h}h16v${h}" fill="${['#27374b','#34495d','#3a5060'][i%3]}"/>${each(4,j=>`<rect x="${x+(j%2)*6+2}" y="${130-h+Math.floor(j/2)*7+1}" width="3.5" height="2.9" fill="${(i+j)%3===0?'#ffce7d':'#535c6b'}"/>`)}`;
      })}
      <path d="M204 124q140-16 224 2t184-10" stroke="#dbae7f" stroke-width="2" fill="none" opacity=".65"/>
      ${each(96,i=>`<path d="M${i*73%600} ${129+i*31%59}h${5+(i*7%24)}" stroke="${i%4===0?'#fcb179':'#a9d3c6'}" opacity="${.12+.09*(i%5)}" stroke-width="${1+i%2}"/>`)}
      <g class="boat" transform="translate(${board?0:away?65:12} 0)">
        <path d="M390 143H595L562 164H417Z" fill="#131e2f"/><path fill="#c06745" d="M393 146H582L575 152H400Z"/>
        <path fill="#d2b498" d="M407 141v-21h22v-8h127l14 29Z"/>
        <path d="M452 110V91h61l10 20Z" fill="#cdc4ae"/><path d="M447 91h69l5 4h-76z" fill="#293041"/>
        <path d="M534 114l-3-24h15l5 26" fill="#754c50"/><path d="M529 90h18v6h-17zM472 91V67" stroke="#30384a" stroke-width="2.5"/>
        <path fill="#ac4041" d="M472 68l27 6-27 3z"/>
        ${each(4,i=>`<rect x="${459+i*14}" y="98" width="9" height="9" fill="${i===3?'#364554':cabin}"/>`)}
        <path d="M411 124H562V138H410Z" fill="#233042"/>
        ${each(11,i=>`<rect x="${416+i*13}" y="125" width="8" height="11" fill="${i%3===1?'#986450':cabin}"/>`)}
        ${each(5,i=>`<circle cx="${436+i*30}" cy="146" r="5" stroke="#363646" stroke-width="3" fill="none"/>`)}
      </g>
      <path d="M0 180L600 161V242H0Z" fill="url(#concrete)"/>
      ${each(54,i=>`<path d="M${i*137%599} ${186+i*31%61}h${i%9*6+8}" stroke="${i%3===0?'#fdc478':'#6c8195'}" opacity=".35" stroke-width="${1+i%3}"/>`)}
      <path d="M345 180l110-31h33l-99 33Z" fill="#ac7957"/><path d="M345 163l110-31M392 163l95-31M345 161v19m49-19v19m61-49v19m32-19v19" fill="none" stroke="#302731" stroke-width="2.7"/>
      <path d="M0 0H340l-15 18-111 16-214 5Z" fill="#121f2a"/>
      <path d="M0 42 327 18l-26 22L0 70Z" fill="#38333a"/>
      <path d="M0 43 331 18M0 68 303 39" stroke="#0f1824" fill="none" stroke-width="6"/>
      <path d="M0 70 23 68V187H0ZM197 50l10-1v137h-10ZM294 36h8v144h-8Z" fill="#18202a"/>
      <path d="M29 67 13 97 M163 53l38 32 36-40 M262 44l37 22" fill="none" stroke="#1a222b" stroke-width="5"/>
      <path d="M32 55l78-6M183 41l49-5" stroke="${away||key==='AB'?'#7b6563':'#ffe49a'}" stroke-width="4"/>
      <path d="M0 78l136-11v116L0 195Z" fill="#27313b"/>
      <path d="M6 88l119-8v73L6 159Z" fill="${key==='CA'?'#3c4352':'url(#amber)'}"/>
      ${key==='AB'?'<path d="M5 88L81 81V156L5 161Z" fill="#354250"/>':''}
      ${each(4,i=>`<path d="M${10+i*36} ${86-i*2}v71" stroke="#3a3332" stroke-width="6"/>`)}
      <path d="M0 108l132-7M0 155l138-7" stroke="#322932" stroke-width="5"/>
      <path d="M0 160l142-5v8L0 170Z" fill="#201e28"/>
      <rect x="25" y="61" width="92" height="26" rx="2" fill="#231f29" stroke="#856f63"/>
      <text x="71" y="79" fill="#ffce80" font-size="14" font-weight="700" text-anchor="middle" letter-spacing="3">${change?'换 乘':'北 岸'}</text>
      <path d="M327 171V45h47M374 45v9" fill="none" stroke="#16202f" stroke-width="5"/>
      <path d="M361 60l7-8h12l7 8Z" fill="#16202f"/>
      <circle cx="374" cy="63" fill="url(#para)" r="60"/>
      <path d="M365 62h18" stroke="#ffeaa4" stroke-width="4"/>
      <path d="M278 37V64M214 42V64" stroke="#171d27" stroke-width="2.8"/>
      <rect x="208" y="56" width="92" height="28" fill="#1d2829" stroke="#91866c" stroke-width="1.8"/>
      <text x="254" y="75" text-anchor="middle" fill="${lamp}" font-size="16" font-weight="700">南 岸 →</text>
      <path d="M323 80h8v91h-8Z" fill="#1b2736"/>
      <circle cx="327" cy="94" r="16" fill="#151725"/>
      <circle cx="327" cy="94" r="9" fill="${lamp}"/>
      <path d="M327 179H352L375 203 332 208 290 202 322 196Z" fill="#ffaf60" opacity=".3"/>
      <path d="M161 175v11m104-14v10m-124-13h127m-121-8h121" stroke="#202130" stroke-width="6"/>
      ${(waiting||gone)?`<path d="M365 64 294 192Q371 212 452 187L383 64Z" fill="#ffdc91" opacity=".17"/>
        <ellipse cx="371" cy="191" rx="92" ry="15" fill="url(#para)" opacity=".45"/>
        <path d="M301 197h57l8 4-32 4 69 4-56 2 23 7h-13" fill="#edaa55" opacity=".36"/>`:''}
      ${waiting?crowd(370,192,1.36,-1,'#b55338',true,false):gone?lastBus():xs.map((x,i)=>crowd(x,191+Math.sin(i*10)*5-(board?Math.max(0,x-350)*.216:0),1.05+(i%2)*.14,away||change?-1:1,['#234454','#554769','#a74637','#273447','#945737'][queue[i]],queue[i]===2,board||away||change||(stop&&i===4))).join('')}
      <g fill="none" stroke="#141924"><path d="M0 239l600-18" stroke-width="6"/><path d="M13 240v-50M460 242v-46M589 226v-31" stroke-width="9"/><path d="M16 199q236 53 444 3l129-1" stroke-width="3"/></g>
      <rect width="600" height="242" fill="url(#glass)"/>
      <rect width="600" height="242" filter="url(#frosted)" opacity=".105"/>
      <path fill="#cbdde1" opacity=".038" d="M74 0h73l90 242h-59ZM173 0h16l99 242h-13ZM433 0h35l91 242h-21Z"/>
      <g class="showers">${each(89,i=>`<path d="M${(59*i+71)%619} ${i*37%268-22}l-3 ${4+i%12}" stroke="#c6e3f9" stroke-width="${i%5===4?1.5:.75}" opacity="${.065+(i%4)*.055}"/>`)}</g>
    </svg>`;
  }
  return {screw,each,port};
})();
(()=>{
 const $=id=>document.getElementById(id),query=s=>document.querySelector(s);
 const {port,screw,each}=radioArt;
 const colors=['#fa774e','#71c6bd','#eab352'];
 const ids=window.RADIO_DATA?.tapes?.map(t=>t.id)||[];
 function cassette(index){
   const accent=colors[index];
   return `<svg viewBox="0 0 142 92" xmlns="http://www.w3.org/2000/svg" width="100%" aria-hidden="true">
     <rect x="1" y="1" width="140" height="90" rx="7" fill="#111512" stroke="#2a2b23" stroke-width="1.4"/>
     <rect x="3" y="3" width="136" height="83" rx="5" fill="#303532" stroke="#686a5f"/>
     <rect x="10" y="11" width="122" height="51" rx="6" fill="#ecdaba"/>
     <rect x="10" y="22" width="122" height="9" fill="${accent}"/>
     <rect x="10" y="33" width="122" height="20" fill="${accent}"/>
     <path stroke="#7c746a" stroke-width="2" d="M27 17H113"/>
     <rect x="24" y="28" width="94" height="28" rx="13" fill="#181918" stroke="#e9e0cf" stroke-width="1.6"/>
     ${[40,102].map(x=>`<g transform="translate(${x} 42)">
     <g class="hub"><circle r="11.4" fill="#a39073"/><circle r="8.7" fill="#e4ddcc"/><circle r="6.7" fill="#191b18"/>
     ${each(6,i=>`<rect width="2.4" height="4" transform="rotate(${i*60})translate(-1.2 4.4)" fill="#f3e1c3"/>`)}</g></g>`).join('')}
     <rect x="54" y="34" width="34" height="15" rx="1" fill="#d5ceab"/>
     <path fill="#402921" d="M54 34h${15+3*index}q3 7 0 15H54M88 34h-${11-2*index}q-4 7 0 15H88"/>
     <path fill="#272d2d" stroke="#626357" d="M27 88 34 68H108L115 88Z"/>
     ${[43,55,86,99].map(x=>`<circle cx="${x}" cy="79" r="4.3" fill="#161718" stroke="#7b7665"/>`).join('')}
     ${[[9,8],[133,8],[9,80],[133,80]].map(([x,y])=>screw(x,y)).join('')}
     <path d="M13 12h13v8H13Z" fill="${accent}"/>
   </svg>`;
 }
 function dial(x,channel){
   return `<g transform="translate(${x} 6)">
    <rect width="180" height="99" rx="6" stroke="#676459" fill="#151915"/><rect x="8" y="8" width="164" height="83" rx="6" fill="url(#dial-glow)"/>
    <path fill="none" d="M25 53Q88-9 155 53" stroke="#463623" stroke-width="1.6"/>
    <path fill="none" d="M123 32Q146 41 154 51" stroke="#b13f25" stroke-width="5"/>
    ${each(25,i=>`<g transform="rotate(${-44+i*3.7} 90 111)">
      <path d="M90 25v${i%4===0?-9:-4}" stroke="${i>18?'#ac3d27':'#38291d'}" stroke-width="${i%4===0?2.6:1.5}"/></g>`)}
    <g fill="#452f22" font-family="monospace" font-size="9"><text x="24" y="65">−20</text><text x="49" y="47">10</text><text x="83" y="39">3</text><text x="118" y="46">0</text><text x="140" y="65">+3</text></g>
    <text x="90" y="67" text-anchor="middle" font-size="15" font-family="monospace" font-weight="bold" fill="#302318">${channel}</text>
    <path class="needle" d="M90 89V16" stroke="#a33e27" stroke-width="2.2" style="transform-origin:90px 89px;--rest:${channel==='L'?-40:-35}deg"/>
    <path d="M72 91Q90 68 108 91" fill="#36271d"/>
    <path d="M10 13h161L10 38Z" opacity=".15" fill="#fff"/>
   </g>`;
 }
 function instrument(){
   return `<svg viewBox="0 0 560 112" xmlns="http://www.w3.org/2000/svg" aria-label="模拟双针电平表">
    <defs><radialGradient id="dial-glow" cy="1" r="1.15"><stop stop-color="#fff2a0"/><stop offset=".7" stop-color="#ffbe60"/><stop offset="1" stop-color="#b46434"/></radialGradient>
      <radialGradient id="trim" cx=".27" cy=".1" r=".9"><stop stop-color="#afa996"/><stop offset=".75" stop-color="#4f524e"/><stop offset="1" stop-color="#2c2e29"/></radialGradient>
    </defs>${dial(3,'L')}${dial(196,'R')}
    <g transform="translate(442 54)">
    <circle r="43" fill="#151814" stroke="#524f45"/>
    ${each(25,i=>`<path transform="rotate(${i*12-144})" stroke="${i>20?'#d67242':'#a49272'}" stroke-width="${i%3===0?2.6:1.1}" d="M0-43v-6"/>`)}
    <circle r="36" cy="3" fill="#101110"/><circle r="35" fill="url(#trim)" stroke="#5e6459"/>
    <circle r="30" fill="#2d322c" stroke="#363a31" stroke-width="3"/><path d="M8-15 16-30" stroke="#ffda96" stroke-width="5"/>
    <text x="0" y="59" fill="#e2bd85" text-anchor="middle" font-family="monospace" font-size="11">LEVEL</text></g>
    ${each(12,i=>`<rect x="516" y="${10+i*8}" width="34" height="4.2" rx="2" fill="#0a0d0c" stroke="#4c4b3e" stroke-width=".65"/>`)}
    </svg>`;
 }
 const monitor=query('.monitor');
 const view=document.createElement('div');view.id='station-window';view.innerHTML=port('');
 monitor.insertBefore(view,$('idle'));
 query('.machine-art').innerHTML=instrument();
 let previous='';
 function tune(frame){
   const {slots,ending}=frame;
   const scene=frame.scene||ending;
   const shot=scene+(frame.answered?'-call':'');
   if(previous!==shot){view.innerHTML=port(scene,frame.answered);previous=shot}
   document.body.classList.toggle('onair',!!ending);
   document.body.dataset.loaded=slots.filter(Boolean).length;
   query('.live').textContent=ending?'ON AIR':'STANDBY';
   $('monitor-code').textContent=ending?'播出后':'等候中';
   for(const [i,tape] of [...document.querySelectorAll('.tape')].entries()){
     const selected=slots.includes(ids[i]),pos=slots.indexOf(ids[i]);
     tape.classList.toggle('loaded',selected);
     tape.style.setProperty('--stripe',colors[i]);
     const graphic=tape.querySelector('.reel');
     if(!graphic.firstElementChild)graphic.innerHTML=cassette(i);
     const state=tape.querySelector('.tape-state');
     state.textContent=selected?'第 '+(pos+1)+' 轨':'';
     const button=tape.querySelector('[data-add]');
     if(button)button.textContent=selected?'已入带':'＋ 入带';
     tape.onclick=e=>{if(!e.target.closest('button')&&!button.disabled)button.click()};
   }
   for(const [i,slot] of [...document.querySelectorAll('.rail')].entries()){
     const label=slot.querySelector('.rail-label');
     if(slots[i]){
        slot.style.setProperty('--stripe',colors[ids.indexOf(slots[i])]);
        label.textContent=(i+1)+'　'+(i===0?'先播':'后播')+'　·　'+window.RADIO_DATA.tapes.find(t=>t.id===slots[i])?.label;
     }
   }
 }
 window.addEventListener('radioframe',e=>tune(e.detail));
})();
