(() => {
  'use strict';
  // Site-specific DOM belongs here. Never fetch private conversation APIs.
  const host=location.hostname;
  const detected=host==='gemini.google.com'?'gemini':host==='chat.deepseek.com'?'deepseek':'chatgpt';
  function createAdapter(id){
  const name={chatgpt:'ChatGPT',gemini:'Gemini',deepseek:'DeepSeek'}[id]||'AI';
  const conversationPath=path=>id==='gemini'?/^\/app\/[\w-]+\/?$/.test(path):id==='deepseek'?/^\/a\/chat\/[\w-]+\/?$/.test(path):/\/c\/[^/]+\/?$/.test(path);
  const geminiSource=message=>message.querySelector('message-content .markdown')||message.querySelector('message-content');
  function answers(){
    if(id==='gemini')return [...document.querySelectorAll('model-response')].map(message=>({message,source:geminiSource(message)})).filter(n=>n.source);
    if(id==='deepseek')return [...document.querySelectorAll('.ds-message')].map(message=>({message,source:[...message.querySelectorAll('.ds-markdown')].filter(n=>!n.closest('.ds-think-content')).at(-1)})).filter(n=>n.source);
    const result=[...document.querySelectorAll('[data-message-author-role="assistant"]')].map(message=>({message,source:message.matches('.markdown')?message:message.querySelector('.markdown')}));
    document.querySelectorAll('[data-markdown-text-style="assistant-message"]').forEach(source=>{if(!result.some(n=>n.source===source))result.push({message:source,source});});
    return result;
  }
  function roundUnits(){
    if(id==='gemini')return [...document.querySelectorAll('user-query,model-response')].map(node=>({node,role:node.matches('user-query')?'user':'assistant',source:node.matches('model-response')?geminiSource(node):null}));
    if(id==='deepseek')return [...document.querySelectorAll('._9663006,.ds-message')].filter(n=>!n.parentElement?.closest('._9663006,.ds-message')).map(node=>({node,role:node.matches('._9663006')?'user':'assistant',source:[...node.querySelectorAll('.ds-markdown')].filter(n=>!n.closest('.ds-think-content')).at(-1)}));
    return null;
  }
  function sourceKey(source){
    return source.closest('message-content[id]')?.id || source.closest('[data-message-id]')?.getAttribute('data-message-id');
  }
  return {id,name,answers,roundUnits,sourceKey,conversationPath,canCompose:id==='chatgpt',main:()=>document.querySelector('main,[role=main],chat-window'),nativeSource:()=>answers().at(-1)?.source,createAdapter};
  }
  globalThis.BookProvider=createAdapter(detected);
})();
