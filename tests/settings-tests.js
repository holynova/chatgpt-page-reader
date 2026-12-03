globalThis.runSettingsTests=async function(){
 const results=[],check=(name,passed,details)=>results.push({name,passed:!!passed,...(!passed?{details}: {})});
 const pause=()=>new Promise(r=>setTimeout(r,220));const source=document.querySelector('#source');source.scrollIntoView();window.scrollBy(0,-80);source.dispatchEvent(new PointerEvent('pointerover',{bubbles:true}));document.querySelector('[data-book-reader=entry]').shadowRoot.querySelector('.launch').click();await pause();
 const root=document.querySelector('[data-book-source=source]').shadowRoot;
 const radio=async(name,value)=>{const input=root.querySelector(`[name=${name}][value=${value}]`);input.checked=true;input.dispatchEvent(new Event('input',{bubbles:true}));await pause();};
 const length=async value=>{const input=root.querySelector('[name=lineLength]');input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));await pause();};
 check('排版没有下拉菜单',!root.querySelector('.settings select'));
 check('字体纸张翻页都使用单选组',['font','theme','effect'].every(name=>root.querySelectorAll(`input[type=radio][name=${name}]`).length>=3));
 check('字体提供九种选择',root.querySelectorAll('[name=font]').length===9);
 const question=root.querySelector('.round-context'),caption=root.querySelector('.chapter-caption');check('上方提问默认不可见',getComputedStyle(question).opacity==='0');
 check('章节标题在第一页显示',!caption.hidden&&caption.textContent.length>0&&getComputedStyle(caption).opacity==='1');
 question.focus();check('键盘可临时查看完整提问',getComputedStyle(question).opacity==='1');root.querySelector('.book').focus();
 await radio('theme','dark');check('纸张单选应用于书页',root.querySelector('.reader').dataset.theme==='dark');root.querySelector('[data-action=theme]').click();await pause();check('工具栏主题切换同步单选状态',root.querySelector('[name=theme]:checked').value==='white');
 for(const font of ['kai','fangsong','notoSans']){await radio('font',font);check(`${font}字体应用于正文`,getComputedStyle(root.querySelector('.spread .paper-content')).fontFamily.includes({kai:'Kaiti SC',fangsong:'STFangsong',notoSans:'Noto Sans SC'}[font]));}
 await radio('font','serif');await length(18);
 const narrow=root.querySelector('.spread .paper-content').clientWidth,bookWidth=root.querySelector('.reading').clientWidth;
 await length(60);check('行宽独立于书页宽度变化',root.querySelector('.spread .paper-content').clientWidth>narrow&&root.querySelector('.reading').clientWidth===bookWidth);
 root.querySelector('[data-action=one]').click();await pause();root.querySelector('[data-action=immersive]').click();await pause();
 await length(18);check('沉浸单页同样能调窄行宽',Math.abs(root.querySelector('.spread .paper-content').clientWidth-18*18)<=2);
 const content=root.querySelector('.spread .paper-content'),leaf=content.closest('.leaf');check('窄行正文在纸面居中',Math.abs(content.getBoundingClientRect().left+content.clientWidth/2-(leaf.getBoundingClientRect().left+leaf.clientWidth/2))<2);
 check('测量器与正文宽度一致',Math.abs(root.querySelector('.measure').clientWidth-content.clientWidth)<=1);
 check('章节标题对齐正文起点',Math.abs(root.querySelector('.chapter-caption').getBoundingClientRect().left-content.getBoundingClientRect().left)<2);
 root.querySelector('[data-action=next]').click();const before=root.querySelector('.spread .paper-content').textContent.replace(/\s/g,'').slice(0,24);await length(24);const after=root.querySelector('.spread').textContent.replace(/\s/g,'');check('调行宽后仍保留当前文字',after.includes(before));
 const texts=[],overflow=[];for(let i=0;i<500;i++){for(const node of root.querySelectorAll('.spread>.leaf>.paper-content')){if(node.scrollHeight>node.clientHeight+1)overflow.push(i+1);texts.push(node.textContent);}const position=root.querySelector('.position').textContent;if(Number(position.match(/^(?:\d+–)?(\d+)/)[1])>=Number(position.split('/')[1]))break;root.querySelector('[data-action=next]').click();}
 check('窄行排版的所有页均无溢出',overflow.length===0,overflow);
 check('章标题翻页后仍常驻',!root.querySelector('.chapter-caption').hidden);
 const prefs=JSON.parse(localStorage.getItem('bookReaderSettings'));check('行宽和字体保存在本地',prefs.lineLength===24&&prefs.font==='serif');root.querySelector('[data-action=close]').click();
 return{passed:results.filter(r=>r.passed).length,total:results.length,results};
};
