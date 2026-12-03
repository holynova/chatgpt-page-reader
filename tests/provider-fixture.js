// Synthetic public test data only; no real account content is stored here.
(() => {
 const provider=new URLSearchParams(location.search).get('provider');if(!provider)return;
 document.title=`${provider} · 本地适配样例`;
 document.querySelectorAll('.prompt').forEach(n=>{
   if(provider==='gemini'){const user=document.createElement('user-query');user.style.display='block';user.className='prompt';user.append(...n.childNodes);n.replaceWith(user);}
   else{n.className='prompt _9663006';n.removeAttribute('data-message-author-role');}
 });
 document.querySelectorAll('[data-message-author-role=assistant]').forEach((message,index)=>{
  const source=message.querySelector('.markdown');message.removeAttribute('data-message-author-role');
  if(provider==='gemini'){
   const model=document.createElement('model-response');model.id=message.id;model.style.display='block';const content=document.createElement('message-content');content.id=`gemini-content-${index}`;content.append(source);model.append(content);message.replaceWith(model);
  }else{
   message.classList.add('ds-message');source.className='ds-markdown';const thought=document.createElement('div');thought.className='ds-think-content';thought.innerHTML='<div class="ds-markdown">【思考过程不应进入正文】</div>';message.prepend(thought);
  }
 });
 document.querySelectorAll('nav a[href]').forEach(n=>n.setAttribute('href',n.getAttribute('href').replace('/c/',provider==='gemini'?'/app/':'/a/chat/')));
})();
// Install an actual Trusted Types CSP after fixture setup, before product scripts.
if(new URLSearchParams(location.search).has('trusted')){
 const meta=document.createElement('meta');meta.httpEquiv='Content-Security-Policy';meta.content="require-trusted-types-for 'script'";document.head.append(meta);
}
