globalThis.runCurlTests=async function(){
 const results=[],check=(name,passed)=>results.push({name,passed:!!passed});
 const wait=async fn=>{const end=Date.now()+6000;while(!fn()&&Date.now()<end)await new Promise(r=>setTimeout(r,50));};
 const source=document.querySelector('#source');source.scrollIntoView();window.scrollBy(0,-80);source.dispatchEvent(new PointerEvent('pointerover',{bubbles:true}));document.querySelector('[data-book-reader=entry]').shadowRoot.querySelector('.launch').click();
 await wait(()=>document.querySelector('[data-book-source=source]').shadowRoot.querySelector('.reader'));
 let root=document.querySelector('[data-book-source=source]').shadowRoot;
 const pauseCurl=()=>{const ghost=root.querySelector('.curl-turn');const animations=ghost.getAnimations({subtree:true});for(const a of animations){a.pause();a.currentTime=a.effect.getTiming().duration/2;}return animations;};
 const settle=async()=>{for(const a of root.querySelector('.curl-turn')?.getAnimations({subtree:true})||[])a.finish();await wait(()=>!root.querySelector('.turn-ghost'));};
 const set=async(name,value)=>{const field=root.querySelector(`[name=${name}][value=${value}]`);field.checked=true;field.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,160));};
 await set('effect','flip');
 check('排版提供仿真卷页选项',root.querySelector('[name=effect][value=flip]').parentElement.textContent==='仿真卷页');
 for(const mode of ['two','one']){
  root.querySelector(`[data-action=${mode}]`).click();await new Promise(r=>setTimeout(r,160));
  const before=root.querySelector('.position').textContent;
  const outgoing=root.querySelector('.spread');
  root.querySelector('[data-action=next]').click();
  const animations=pauseCurl();
  const front=root.querySelector('.curl-front'),mask=root.querySelector('.curl-mask'),paper=root.querySelector('.curl-paper'),shadow=root.querySelector('.curl-shadow');
  check(`${mode}直接复用原书页且只创建一片纸背和阴影`,front===outgoing&&mask.firstElementChild===front&&mask.parentElement.children.length===3);
  check(`${mode}卷页由四条共享时序的动画驱动`,animations.length===4&&animations.every(a=>a.effect.getTiming().duration===animations[0].effect.getTiming().duration));
  const initialClip=getComputedStyle(mask).transform, initialPaper=getComputedStyle(paper).transform;
  const visibleFold=getComputedStyle(paper).opacity==='1'&&getComputedStyle(shadow).opacity!=='0';
  for(const a of animations)a.currentTime=a.effect.getTiming().duration*.75;
  check(`${mode}纸背和投影随斜向折痕移动`,visibleFold&&getComputedStyle(mask).transform!==initialClip&&getComputedStyle(paper).transform!==initialPaper);
  check(`${mode}露出底页而非白色遮罩`,getComputedStyle(root.querySelector('.curl-turn')).backgroundColor==='rgba(0, 0, 0, 0)');
  check(`${mode}动画层不进入交互及无障碍树`,root.querySelector('.curl-turn').inert&&root.querySelector('.curl-turn').getAttribute('aria-hidden')==='true');
  root.querySelector('[data-action=prev]').click();pauseCurl();check(`${mode}快速反向仅保留一个卷页层`,root.querySelectorAll('.turn-ghost').length===1);await settle();
  check(`${mode}回翻后内容与页码恢复`,root.querySelector('.position').textContent===before&&!root.querySelector('.turn-ghost'));
 }
 await set('effect','none');
 const spread=root.querySelector('.spread');
 root.querySelector('[data-action=next]').click();
 check('无动画时原位更新书页，无动画覆盖层',root.querySelector('.spread')===spread&&!root.querySelector('.turn-ghost'));
 for(let i=0;i<400;i++){
  const [page,total]=root.querySelector('.position').textContent.split('/');
  if(Number(page)>=Number(total))break;
  root.querySelector('[data-action=next]').click();
 }
 const last=root.querySelector('.position').textContent;
 await set('effect','flip');
 root.querySelector('[data-action=next]').click();
 const active=()=>[...document.querySelectorAll('[data-book-reader=host]')].map(n=>n.shadowRoot).find(r=>r.querySelector('.reader'));
 await wait(()=>active()?.host.dataset.bookSource!==source.id);
 root=active();
 const crossRound=pauseCurl();
 await new Promise(r=>setTimeout(r,180));
 check('跨轮卷页完整播放且正文保持独立',crossRound.length===4&&!!root.querySelector('.curl-turn')&&root.querySelector('.spread').textContent.includes('第二条独立回答'));
 await settle();
 root.querySelector('[data-action=prev]').click();
 await wait(()=>active()?.host.dataset.bookSource===source.id);
 root=active();
 pauseCurl();
 check('卷页返回上一轮末页',root.querySelector('.position').textContent===last);
 root.querySelector('[data-action=close]').click();
 check('动画中退出能清理卷页和恢复原文',!root.querySelector('.turn-ghost')&&getComputedStyle(source).display!=='none');
 return{passed:results.filter(r=>r.passed).length,total:results.length,results};
};
globalThis.runReducedTurnTests=async function(){
 const source=document.querySelector('#source');
 source.scrollIntoView();window.scrollBy(0,-80);
 source.dispatchEvent(new PointerEvent('pointerover',{bubbles:true}));
 document.querySelector('[data-book-reader=entry]').shadowRoot.querySelector('.launch').click();
 await new Promise(resolve=>setTimeout(resolve,250));
 const root=document.querySelector('[data-book-source=source]').shadowRoot;
 const effect=root.querySelector('[name=effect][value=flip]');
 effect.checked=true;effect.dispatchEvent(new Event('input',{bubbles:true}));
 const spread=root.querySelector('.spread'),position=root.querySelector('.position').textContent;
 root.querySelector('[data-action=next]').click();
 const passed=matchMedia('(prefers-reduced-motion: reduce)').matches&&root.querySelector('.spread')===spread
  &&!root.querySelector('.turn-ghost')&&root.querySelector('.position').textContent!==position;
 root.querySelector('[data-action=close]').click();
 return{passed:Number(passed),total:1,results:[{name:'系统减少动态效果时直接翻页且不创建动画层',passed}]};
};
