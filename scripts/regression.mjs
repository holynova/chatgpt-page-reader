import {run} from './browser-suite.mjs';
// Pass an already-owned ego-browser Page. This module never creates a browser.
export async function regression(page,{baseUrl='http://127.0.0.1:8766/tests/demo.html'}={}){
 await page.cdp('Network.setCacheDisabled',{cacheDisabled:true});
 const report={version:'0.6.1',environment:'Local synthetic DOM fixtures; no live messages sent',suites:{}};
 const reset=async query=>{await page.goto(`${baseUrl}${query}`);await page.evaluate(()=>localStorage.removeItem('bookReaderSettings'));await page.reload();await page.cdp('Page.bringToFront');await page.mouse.move(1,1);await page.waitForSelector('[data-book-reader=entry]');};
 for(const [name,query] of [['legacy',''],['modern','?modern']]){
  for(const [suffix,test] of [['Core','runReaderTests'],['Progress','runReaderProgressTests'],['Immersive','runImmersiveTests'],['Catalog','runCatalogTests'],['Layout','runLayoutTests'],['V5','runV5Tests']]){await reset(query);report.suites[name+suffix]=await run(page,test);}
 }
 await reset('?modern&trusted');report.suites.settings=await run(page,'runSettingsTests');
 await reset('?modern&trusted');report.suites.curl=await run(page,'runCurlTests');
 await page.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 try{await reset('?modern&trusted');report.suites.reducedMotion=await run(page,'runReducedTurnTests');}
 finally{await page.cdp('Emulation.setEmulatedMedia',{features:[]});}
 await reset('?modern&trusted');report.suites.trustedTypes=await run(page,'runV5Tests');
 for(const provider of ['gemini','deepseek']){await reset(`?provider=${provider}`);report.suites[provider]=await run(page,'runProviderTests');}
 await page.cdp('Emulation.setDeviceMetricsOverride',{width:1000,height:800,deviceScaleFactor:1,mobile:false});
 for(const [name,test] of [['narrow','runReaderEdgeTests'],['narrowV5','runV5Tests']]){await reset('?modern');report.suites[name]=await run(page,test);}
 await page.cdp('Emulation.clearDeviceMetricsOverride');
 report.passed=Object.values(report.suites).reduce((n,s)=>n+s.passed,0);report.total=Object.values(report.suites).reduce((n,s)=>n+s.total,0);
 await page.cdp('Network.setCacheDisabled',{cacheDisabled:false});
 return report;
}
