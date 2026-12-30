(() => {
  const data = window.RADIO_DATA;
  if (!data || !Array.isArray(data.tapes) || !data.endings) {
    document.querySelector('#feedback').textContent = 'data.js 没有载入；请确认它与 index.html 在同一目录。';
    return;
  }
  const $=id=>document.getElementById(id), tapeList=$('tapes'), railList=$('rails'), ending=$('ending'), idle=$('idle');
  let order=[null,null],target=0,history=[],hasEnded=false,soundOn=true,ctx=null;
  const tape=id=>data.tapes.find(x=>x.id===id);
  function effect(kind){
    if(!soundOn)return;
    try{
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      ctx=ctx||new AC(); if(ctx.state==='suspended')ctx.resume();
      const duration=kind==='play'?.075:.025, n=Math.floor(ctx.sampleRate*duration), buffer=ctx.createBuffer(1,n,ctx.sampleRate), a=buffer.getChannelData(0);
      for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
      const source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
      filter.type='lowpass';filter.frequency.value=kind==='play'?1500:900;
      gain.gain.value=kind==='play'?.11:.065;source.buffer=buffer;source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);source.start();
    }catch(_){/* 无音频设备时保留画面操作 */}
  }

  const heard=new Set();
  const note=message=>{$('feedback').textContent=message};
  const keyOf=()=>order.join('');
  const ready=()=>order.every(Boolean);
  const initial=$('feedback').textContent;
  const shiftTitle=$('shift-title').textContent, shiftStart=$('shift').textContent;
  const spare=()=>data.tapes.find(t=>!order.includes(t.id));
  // 值夜进度只按不同的来电数走。重复接听、换带与撤销都不多走时间。
  function showTime(){
    const n=heard.size;
    const now=n===6?'00:00':'23:'+String(47+n*2);
    $('clock').textContent=now;
    $('air-time').textContent=hasEnded?($('telephone').hidden?'播出 ':'接听 ')+now:'';
    if(hasEnded)return;
    if(!n&&!history.length&&!order.some(Boolean)){
      $('shift-title').textContent=shiftTitle;
      $('shift').textContent=shiftStart;
      return;
    }
    const left=['十三','十一','九','七','五','三'];
    $('shift-title').textContent=n===6?'午夜了。六通电话都接到了。':'离关台还有'+left[n]+'分钟。';
    const preview=tape(order[1]||order[0]);
    $('shift').textContent=preview?
      (order[1]?'乔重听最后一句。':'乔听了听开头。')+'「'+preview.text+'」':
      '带盘空着，耳机里只剩雨声。';
  }
  const stage=idle.querySelector('.stage'),opening=stage.textContent;
  const keys=['AB','BA','AC','CA','BC','CB'];
  if(data.slots!==2 || data.tapes.length!==3 ||
     ['A','B','C'].some(id=>!tape(id)?.text || !tape(id).label) ||
     keys.some(key=>!data.endings[key]?.acceptance)){
    note('请检查 data.js。需要甲乙丙三盘文字、两条轨道和六个播出结果。');
    return;
  }
  function node(tag,cls,text){
    const e=document.createElement(tag);
    if(cls)e.className=cls;
    if(text!==undefined)e.textContent=text;
    return e;
  }
  function button(cls,text,label,fn){
    const b=node('button',cls,text);
    b.type='button';
    b.setAttribute('aria-label',label);
    b.addEventListener('click',fn);
    return b;
  }
  const scroll=element=>element.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  function forget(){
    hasEnded=false;
    ending.classList.remove('show');
    idle.hidden=false;
    for(const id of ['end-order','ending-title','ending-acceptance','ending-response','telephone','quotes','count']) $(id).replaceChildren();
    $('telephone').hidden=true;
    $('answer').disabled=false;
    $('answer').textContent='接听来电';
    tapeList.querySelectorAll('.flash').forEach(t=>t.classList.remove('flash'));
  }
  function edit(next,message,remember=true,nextTarget=next[0]&&!next[1]?1:0){
    if(remember){
      history.push({order,target});
      if(history.length>40)history.shift();
    }
    order=next;
    target=nextTarget;
    forget();
    effect('click');
    note(message);
    render();
  }
  // 选轨只移动指示灯，不入历史。空位补齐后，余下那盘默认替换开头。
  function aim(i){
    if(order[i]){
      note(ready()?'点「换开头」保留末句，或把新磁带拖到要换的轨道。':'这一轨已经有带子了。请选亮灯的空位。');
      return;
    }
    target=i;
    effect('click');
    render();
    note(i?'后播灯亮了。点磁带或按 1、2、3 选末句。':'先播灯亮了。点磁带或按 1、2、3 选开头。');
    const first=rows.find(row=>!order.includes(row.id));
    first.load.focus({preventScroll:true});
    scroll(tapeList);
  }
  function add(id,slot=target){
    const label=tape(id).label;
    if(order.includes(id)){note(`「${label}」已经在第 ${order.indexOf(id)+1} 轨。不能重复放同一盘。`);return}
    if(order[slot]&&!ready()){note('这一轨有带子了。请用旁边的空轨。');return}
    const next=[...order],replaced=next[slot];
    next[slot]=id;
    let message;
    if(replaced){
      const kept=tape(next[1-slot]).label;
      message=slot?`「${kept}」仍先播，末句换成「${label}」。`:
        `开头从「${tape(replaced).label}」换成「${label}」，仍由「${kept}」收尾。`;
    }else if(next.every(Boolean)){
      message=`「${tape(next[0]).label}」先播，「${tape(next[1]).label}」收尾。可以播了。`;
    }else{
      message=slot?`留「${label}」收尾。前一句放什么？`:`先播「${label}」。哪一句留到最后？`;
    }
    edit(next,message);
    if(replaced){
      $('play').focus({preventScroll:true});
      scroll($('deck'));
    }
  }
  function remove(id){
    edit(order.map(x=>x===id?null:x),`撤下「${tape(id).label}」。${ready()?'空出一轨。':'重新选两盘吧。'}`);
    $(`tape-${id}`).querySelector('[data-add]').focus({preventScroll:true});
  }
  // 原盘保留在原位。按键换轨或回跳引文，不会销毁焦点所在的按钮。
  let held=null;
  const rows=data.tapes.map((t,i)=>{
    const row=node('div','tape');
    row.id=`tape-${t.id}`;
    row.draggable=true;
    row.ondragstart=e=>{
      held=t.id;
      e.dataTransfer.setData('text/plain',t.label);
      e.dataTransfer.effectAllowed='copy';
    };
    row.ondragend=()=>{
      held=null;
      railList.querySelectorAll('.over').forEach(el=>el.classList.remove('over'));
    };
    const reel=node('div','reel');
    reel.setAttribute('aria-hidden','true');
    const copy=node('div','tape-copy');
    const raw=node('div','tape-text',t.text);
    raw.tabIndex=-1;
    copy.append(node('div','tape-id',`磁带 ${t.label}${t.recordedAt?'　·　'+t.recordedAt:''}`),raw,node('div','tape-state'));
    const actions=node('div','tape-actions');
    const load=button('mini','＋ 入带',`${t.label} 入带`,()=>add(t.id));
    load.dataset.add=t.id;
    load.title=`入带　${i+1}`;
    load.setAttribute('aria-keyshortcuts',String(i+1));
    const eject=button('mini','撤下',`撤下磁带 ${t.label}`,()=>remove(t.id));
    eject.dataset.remove=t.id;
    actions.append(load,eject);
    row.append(reel,copy,actions);
    tapeList.append(row);
    return {id:t.id,load,eject};
  });
  // 两个槽位一直留在机身上，只改动被换下的原句。
  const rails=['先播','后播'].map((name,i)=>{
    const rail=node('div','rail');
    const label=node('div','rail-label');
    const select=button('rail-select','',`选择第 ${i+1} 轨，${name}`,()=>aim(i));
    const arrow=i?'ArrowRight':'ArrowLeft';
    select.setAttribute('aria-keyshortcuts',arrow);
    const key=node('kbd','rail-key',i?'→':'←');
    key.setAttribute('aria-hidden','true');
    const prompt=node('span','rail-empty');
    select.append(prompt,key);
    const copy=node('div','rail-copy');
    const flag=node('span','rail-flag');
    flag.setAttribute('aria-hidden','true');
    const eject=button('rail-remove','×','',()=>remove(order[i]));
    rail.append(label,select,copy,flag,eject);
    rail.ondragover=e=>{
      if(!held)return;
      e.preventDefault();
      e.dataTransfer.dropEffect='copy';
      rail.classList.add('over');
    };
    rail.ondragleave=e=>{if(!rail.contains(e.relatedTarget))rail.classList.remove('over')};
    rail.ondrop=e=>{
      if(!held)return;
      e.preventDefault();
      rail.classList.remove('over');
      add(held,i);
      held=null;
    };
    railList.append(rail);
    return ()=>{
      const t=tape(order[i]),active=!t&&target===i;
      rail.classList.toggle('filled',!!t);
      rail.classList.toggle('armed',active);
      select.hidden=!!t;
      copy.hidden=eject.hidden=!t;
      flag.hidden=!t||(!i&&!ready());
      if(t){
        if(copy.textContent!==t.text)copy.textContent=t.text;
        eject.dataset.remove=t.id;
        eject.setAttribute('aria-label',`从第 ${i+1} 轨撤下${t.label}`);
        flag.textContent=i?'保留末句':'可换开头';
      }else{
        rail.style.removeProperty('--stripe');
        label.textContent=`${i+1}　${name}`;
        copy.textContent='';
        delete eject.dataset.remove;
        select.setAttribute('aria-pressed',String(active));
        select.title=(i?'指定末句　→':'指定开头　←');
        prompt.textContent=active?(i?'选一盘收尾':'选一盘开头'):(i?'点此先选末句':'点此先选开头');
      }
    };
  });
  function render(){
    const preview=order[1]||order[0];
    stage.textContent=preview?tape(preview).cue||opening:opening;
    rows.forEach(({id,eject})=>{eject.hidden=!order.includes(id)});
    rails.forEach(paint=>paint());
    $('tape-count').textContent=`${order.filter(Boolean).length} / 2 轨`;
    $('undo').disabled=!history.length;
    $('swap').disabled=!ready();
    $('play').disabled=!ready()||hasEnded;
    updateWindow();
  }
  function updateWindow(){
    const key=hasEnded?keyOf():'';
    const scene=data.endings[key]?.scene||key;
    const answered=!!data.endings[key]?.signoff&&!$('telephone').hidden;
    window.dispatchEvent(new CustomEvent('radioframe',{detail:{slots:[...order],ending:key,scene,answered}}));
    // 画面脚本会标注已入带的盘。空闲按键在画面刷新后显示这次按下的动作。
    rows.forEach(({id,load},index)=>{
      const placed=order.includes(id),swapIn=ready()&&!placed;
      const action=placed?'已入带':swapIn?'换开头':target?'放末句':order[1]?'放开头':'＋ 入带';
      const description=swapIn?`用${tape(id).label}换下${tape(order[0]).label}，保留${tape(order[1]).label}收尾`:
        `${tape(id).label} ${placed?'已在第 '+(order.indexOf(id)+1)+' 轨':target?'放入后播位':'放入先播位'}`;
      load.classList.toggle('replace',swapIn);
      load.textContent=action;
      load.title=description+'　'+(index+1);
      load.setAttribute('aria-label',description);
    });
    showTime();
  }
  function showSource(id){
    const row=$('tape-'+id);
    tapeList.querySelectorAll('.flash').forEach(t=>t.classList.remove('flash'));
    scroll(row);
    row.querySelector('.tape-text').focus({preventScroll:true});
    row.classList.add('flash');
    note(`刚才第 ${order.indexOf(id)+1} 句出自「${tape(id).label}」。换序可以重播。`);
  }
  function total(){
    $('count').textContent=heard.size===6?'六通都接到了。':'已接 '+heard.size+' / 6';
  }
  function broadcast(){
    if(hasEnded)return;
    if(!ready()){note('两盘不同的磁带，按先后各放一盘。');return}
    const result=data.endings[keyOf()];
    hasEnded=true;
    effect('play');
    idle.hidden=true;
    $('end-order').textContent=order.map(id=>tape(id).label).join(' → ');
    $('ending-title').textContent=result.title||'最后一句播完了';
    $('ending-acceptance').textContent=result.acceptance;
    $('ending-response').textContent=result.reaction||'';
    $('ending-response').hidden=!result.reaction;
    for(const [i,id] of order.entries()){
      const t=tape(id);
      const quote=node('div','quote'),label=node('small','',`第 ${i+1} 轨 · `);
      const link=button('quote-link',`${t.label} 原带 ↗`,`回到${t.label}原带`,()=>showSource(id));
      link.dataset.jump=id;
      label.append(link);
      quote.append(label,node('span','','「'+t.text+'」'));
      $('quotes').append(quote);
    }
    $('answer').hidden=!result.reply;
    $('answer').textContent=heard.has(keyOf())?'再听一次':'接听来电';
    $('count').hidden=!result.reply;
    total();
    ending.classList.add('show');
    render();
    note(result.reply?'电话响了。接起来听听。':'点「换开头」保留末句，也可以换序重播。');
    if(!matchMedia('(min-width:861px)').matches)scroll($('station-window'));
    scroll(ending);
    $(result.reply?'answer':'edit').focus({preventScroll:true});
  }
  $('answer').onclick=e=>{
    if(!hasEnded)return;
    const result=data.endings[keyOf()];
    heard.add(keyOf());
    effect('play');
    $('telephone').textContent=`${result.caller||'听众'}　“${result.reply}”`;
    if(result.signoff)$('telephone').append(node('span','signoff',result.signoff));
    $('telephone').hidden=false;
    $('ending-response').hidden=true;
    $('answer').disabled=true;
    $('answer').textContent='已接听';
    updateWindow();
    total();
    const next=spare();
    note(heard.size===6?'午夜了。点「换开头」或「换序」，还能再播一遍。':
      `留「${tape(order[1]).label}」收尾，试试用「${next.label}」换开头。`);
    if(e.detail===0)rows.find(row=>row.id===next.id).load.focus({preventScroll:true});
    scroll(ending);
  };
  $('undo').onclick=()=>{
    if(!history.length)return;
    const last=history.pop();
    edit(last.order,'已撤销上一次剪辑。',false,last.target);
  };
  $('swap').onclick=()=>{
    if(ready())edit([order[1],order[0]],`换好了。现在最后一句是「${tape(order[0]).label}」，再播一次吧。`);
  };
  $('reset').onclick=()=>{
    heard.clear();
    history=[];
    edit([null,null],initial,false);
    scroll($('deck'));
  };
  $('play').onclick=broadcast;
  $('edit').onclick=()=>{
    edit(order,'两盘都还在。点「换开头」留住末句，或换序再播。',false);
    $('swap').focus({preventScroll:true});
    scroll($('deck'));
  };
  $('sound').onclick=()=>{
    soundOn=!soundOn;
    $('sound').textContent=`声效${soundOn?'开':'关'}`;
    $('sound').setAttribute('aria-pressed',String(soundOn));
    if(soundOn)effect('click');
  };
  // 保留空格与回车给浏览器原生按钮。切换中文输入法或使用组合键时不接管。
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat||e.isComposing)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      aim(e.key==='ArrowRight'?1:0);
      return;
    }
    if(/^[123]$/.test(e.key)){rows[Number(e.key)-1].load.click();return}
    const action=({x:'swap',u:'undo',p:'play',a:'answer',Escape:'edit'})[e.key];
    if(!action||(!hasEnded&&['answer','edit'].includes(action))||$(action).hidden)return;
    e.preventDefault();
    $(action).click();
  });
  render();

})();
