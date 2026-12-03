// Test-only site selection; never included in the extension package.
const testProvider=new URLSearchParams(location.search).get('provider');
if(['gemini','deepseek'].includes(testProvider))globalThis.BookProvider=BookProvider.createAdapter(testProvider);
