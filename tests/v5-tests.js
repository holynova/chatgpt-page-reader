globalThis.runV5Tests=async function(){
 const results=[],check=(name,passed,details)=>results.push({name,passed:!!passed,...(!passed?{details}: {})});
 const pause=ms=>new Promise(r=>setTimeout(r,ms));const active=()=>[...document.querySelectorAll('[data-book-reader=host]')].map(n=>n.shadowRoot).find(r=>r.querySelector('.reader'));
 const until=async fn=>{const end=Date.now()+5000;while(!fn()&&Date.now()<end)await pause(50);};
 const source=document.querySelector('#source');source.scrollIntoView({block:'start',behavior:'instant'});window.scrollBy(0,-80);source.dispatchEvent(new PointerEvent('pointerover',{bubbles:true}));document.querySelector('[data-book-reader=entry]').shadowRoot.querySelector('.launch').click();await pause(250);
 let root=active();check('普通模式提供可打开的目录',!root.querySelector('[data-action=catalog]').hidden);root.querySelector('[data-action=catalog]').click();check('普通模式目录真实可见且可导航',!root.querySelector('.catalog').hidden&&root.querySelectorAll('.round-title').length>=2);root.querySelector('.panel-backdrop').click();
 check('当前轮次显示对应提问',root.querySelector('.round-context').textContent.includes('阅读'));
 check('默认无动效',root.querySelector('[name=effect]:checked').value==='none');
 for(const effect of ['fade','slide','flip']){
  const select=root.querySelector(`[name=effect][value=${effect}]`);select.checked=true;select.dispatchEvent(new Event('input',{bubbles:true}));await pause(140);root.querySelector('[data-action=next]').click();
  check(`${effect}翻页确实有动画`,!!root.querySelector('.turn-ghost')&&(effect==='flip'?root.querySelector('.curl-paper')?.getAnimations().length>0:root.querySelector('.spread').getAnimations().length>0));
  root.querySelector('[data-action=prev]').click();check(`${effect}快速反向翻页只保留一层`,root.querySelectorAll('.turn-ghost').length===1);await until(()=>!root.querySelector('.turn-ghost'));check(`${effect}动效结束清理覆盖层`,!root.querySelector('.turn-ghost'));
 }
 check('只持久保存所选动效',JSON.parse(localStorage.getItem('bookReaderSettings')).effect==='flip');
 root.querySelector('[name=effect][value=none]').checked=true;root.querySelector('[name=effect][value=none]').dispatchEvent(new Event('input',{bubbles:true}));await pause(150);
 root.querySelector('[data-action=immersive]').click();await until(()=>getComputedStyle(root.querySelector('.tools')).opacity==='0'&&getComputedStyle(root.querySelector('.navigation')).opacity==='0');
 check('沉浸默认不展开目录',root.querySelector('.catalog').hidden);
 check('沉浸停留后工具和页码淡出',getComputedStyle(root.querySelector('.tools')).opacity==='0'&&getComputedStyle(root.querySelector('.navigation')).opacity==='0');
 root.querySelector('.reader').dispatchEvent(new PointerEvent('pointermove',{bubbles:true}));await until(()=>getComputedStyle(root.querySelector('.tools')).opacity==='1');check('移动鼠标恢复控件',getComputedStyle(root.querySelector('.tools')).opacity==='1');
 root.querySelector('[data-action=catalog]').click();await pause(1800);check('打开面板时控件保持可见',getComputedStyle(root.querySelector('.tools')).opacity==='1');root.querySelector('.panel-backdrop').click();
 // Stop at the end of this answer; the next turn crosses the round boundary.
 for(let i=0;i<400;i++){const p=root.querySelector('.position').textContent;if(Number(p.match(/^(?:\d+–)?(\d+)/)[1])>=Number(p.split('/')[1]))break;root.querySelector('[data-action=next]').click();}
 const last=root.querySelector('.position').textContent;
 root.querySelector('[data-action=next]').click();root.querySelector('[data-action=next]').click();await pause(280);root=active();
 check('末页继续翻页进入下一轮且不跳轮',root.host.dataset.bookSource!=='source'&&root.querySelector('.spread').textContent.includes('第二条独立回答'));
 check('跨轮保持沉浸模式',root.querySelector('.reader').dataset.immersive==='true');
 check('下一轮显示第二个问题',root.querySelector('.round-context').textContent.includes('另一条回答'));
 check('两轮正文不混合',!root.querySelector('.spread').textContent.includes('全文结束'));
 root.querySelector('[data-action=prev]').click();await pause(280);root=active();check('返回上一轮落在原回答末页',root.host.dataset.bookSource==='source'&&root.querySelector('.position').textContent===last);
 check('始终只有一个活动阅读器',[...document.querySelectorAll('[data-book-reader=host]')].filter(n=>n.shadowRoot.querySelector('.reader')).length===1);
 root.querySelector('[data-action=close]').click();return{passed:results.filter(r=>r.passed).length,total:results.length,results};
};
globalThis.runProviderTests=async function(){
 const results=[],check=(name,passed)=>results.push({name,passed:!!passed});const pause=()=>new Promise(r=>setTimeout(r,280));
 const answers=BookProvider.answers();check('识别两条回答且排除思考区',answers.length===2&&answers.every(n=>!n.source.closest('.ds-think-content')));
 const rounds=BookCatalog.rounds();check('按提问配对两轮回答',rounds.length===2&&rounds.every(n=>n.question&&n.source));check('识别本站侧栏会话',BookCatalog.books().length===3);
 document.querySelector('#source').scrollIntoView();window.scrollBy(0,-80);document.querySelector('[data-book-reader=entry]').shadowRoot.querySelector('.launch').click();await pause();
 const root=document.querySelector('[data-book-source=source]').shadowRoot;check('回答成功分页并保留格式',!!root.querySelector('.reader')&&!!root.querySelector('.spread strong'));check('正文不混入思考过程',!root.querySelector('.spread').textContent.includes('思考过程不应'));check('未验证的站点不暴露追问入口',root.querySelector('[data-action=ask]').hidden);
 root.querySelector('[data-action=catalog]').click();check('目录包含轮次和标题',root.querySelectorAll('.round-title').length===2&&root.querySelectorAll('.catalog-section').length>2);root.querySelectorAll('.round-title')[1].click();await pause();
 const active=[...document.querySelectorAll('[data-book-reader=host]')].map(n=>n.shadowRoot).find(n=>n.querySelector('.reader'));check('可切换到第二轮',active.querySelector('.spread').textContent.includes('第二条独立回答'));active.querySelector('[data-action=close]').click();return{passed:results.filter(r=>r.passed).length,total:results.length,results};
};
