import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const readingOnly = process.argv.length === 3 && process.argv[2] === '--reading';
const reasoningOnly = process.argv.length === 3 && process.argv[2] === '--reasoning';
const archiveOnly = process.argv.length === 3 && process.argv[2] === '--archive';
const listOnly = process.argv.length === 3 && process.argv[2] === '--list';
const activityOnly = process.argv.length === 3 && process.argv[2] === '--activity';
const agentsOnly = process.argv.length === 3 && process.argv[2] === '--agents';
const moreOnly = process.argv.length === 3 && process.argv[2] === '--more';
const deleteOnly = process.argv.length === 3 && process.argv[2] === '--delete';
const batchArchiveOnly = process.argv.length === 3 && process.argv[2] === '--batch-archive';
if (process.argv.length > 2 && !readingOnly && !reasoningOnly && !archiveOnly && !listOnly && !activityOnly && !agentsOnly && !moreOnly && !deleteOnly && !batchArchiveOnly) throw new Error('用法：node tools/check-ui.mjs [--reading|--reasoning|--archive|--list|--activity|--agents|--more|--delete|--batch-archive]');
const output = path.join(root, '.scratch', 'ui');
await fs.mkdir(output, { recursive: true });
const executable = [
  '/usr/bin/chromium-browser', '/usr/bin/chromium', '/usr/bin/google-chrome',
  path.join(process.env.ProgramFiles || 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'),
  path.join(process.env['ProgramFiles(x86)'] || 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
].find((file) => { try { return !!process.getBuiltinModule('node:fs').statSync(file); } catch { return false; } });
if (!executable) throw new Error('没有找到现有 Chrome 或 Edge；本脚本不会安装浏览器。');

const threads = Array.from({ length: 63 }, (_, index) => ({
  id: `thread-${index}`, title: index === 0 ? '设计项目聊天导航' : index === 1 ? '<img src=x onerror=alert(1)>'
    : index === 2 ? '检查当前项目筛选' : index < 8 ? `VSCodexLayer 聊天 ${index + 1}` : `其他项目聊天 ${index - 7}`,
  cwd: index < 8 ? 'D:/WRK/VSCodexLayer' : index < 38 ? 'D:/WRK/Project' : 'D:/Other/Project',
  createdAt: 1000 + index, updatedAt: 1000 - index, status: index === 0 ? 'active' : 'notLoaded',
}));
const page = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="initial-route" content="/">
<style>
:root{--vscode-font-family:"Segoe UI","Microsoft YaHei",sans-serif;--vscode-font-size:13px;--vscode-sideBar-background:#f7f7f7;--vscode-sideBar-foreground:#242424;--vscode-input-background:#fff;--vscode-panel-border:#e4e4e4;--vscode-descriptionForeground:#7d7d7d;--vscode-focusBorder:#007acc}
:root[data-theme=dark]{--vscode-sideBar-background:#202020;--vscode-sideBar-foreground:#eee;--vscode-input-background:#2b2b2b;--vscode-input-foreground:#eee;--vscode-panel-border:#393939;--vscode-descriptionForeground:#aaa;--vscode-list-hoverBackground:#303030;--vscode-list-inactiveSelectionBackground:#383838}
*{box-sizing:border-box}html,body,#root{margin:0;height:100%;width:100%}body{font-family:"Segoe UI","Microsoft YaHei",sans-serif;background:#fff;color:#282828}#root{display:flex;flex-direction:column;padding:24px;background:inherit}header{font-size:14px}article{flex:1;padding:40px 5%;line-height:1.8}article h1{font-size:22px}article p{max-width:600px;color:#777}textarea{width:100%;height:100px;padding:18px;border:1px solid #ddd;border-radius:20px;font:inherit;resize:none;background:inherit;color:inherit}.note{font-size:11px;color:#888;margin-top:8px}
</style>
<script>
window.mockThreads=${JSON.stringify(threads)};window.mockState={revision:0,mode:'all',width:250,groups:[],collapsed:null,disabled:false,pinnedProjects:[],unread:[],unreadTurns:{},lastMessageAt:{}};window.mockRegistry={revision:0,projects:[]};window.mockPickedFolder=null;window.mockCannotOpen=false;window.mockSaveFailure=false;window.mockCopiedPath=null;window.mockRequests=[];window.mockRoute='/';window.mockDrafts={'/':'未发送的草稿','/local/thread-8':'历史聊天自己的草稿'};window.mockSubmissions=0;window.mockDelayIndex=false;window.mockUnindexed=[];window.mockUnavailable=new Set();let acquired=false;
window.mockAgents=[];
window.mockDraftKey=path=>{const url=new URL(path,location.origin);return __vscodexLayerBridge.projectRoute(url.pathname,url.pathname,url.search)?.vclDraftKey??path};
window.mockNavigate=path=>{mockRoute=path;__vscodexLayerBridge.observeRoute(path);document.querySelector('#native-title').textContent=path==='/'?'':mockThreads.find(t=>'/local/'+t.id===path)?.title??'新聊天';const previous=document.querySelector('#native-composer');const next=previous.cloneNode();next.value=mockDrafts[mockDraftKey(path)]??'';next.oninput=()=>{mockDrafts[mockDraftKey(mockRoute)]=next.value};previous.replaceWith(next);document.querySelector('[data-vcl-home-history]').hidden=path!=='/'};
window.mockNewChat=()=>{if(!__vscodexLayerBridge.resumeDraft({selectChat:true}))mockNavigate('/')};
window.mockSubmit=async success=>{if(!success)return;const url=new URL(mockRoute,location.origin);const project=__vscodexLayerBridge.projectRoute(url.pathname,url.pathname,url.search);if(project)await __vscodexLayerBridge.validateProject(project.vclProjectCwd);mockSubmissions++;mockDrafts[mockDraftKey(mockRoute)]='';const thread={id:mockSubmissions===1?'sent-thread':'sent-thread-'+mockSubmissions,title:'新发送的聊天',cwd:project?.vclProjectCwd??'D:/WRK/VSCodexLayer',createdAt:2000+mockSubmissions,updatedAt:2000};if(mockDelayIndex)mockUnindexed.push(thread);else mockThreads.unshift(thread);mockNavigate('/local/'+thread.id);window.postMessage({type:'vscodex-layer/event',event:{type:'threads-changed',method:'thread/started',threadId:thread.id,thread:structuredClone(thread)}},location.origin)};
window.acquireVsCodeApi=()=>{if(acquired)throw Error('API acquired twice');acquired=true;let state={draft:'未发送的草稿'};return{getState:()=>state,setState:value=>(state=value),postMessage(message){
if(message.type!=='vscodex-layer/request')return;mockRequests.push(message);let result,error;
if(message.method==='init')result={supported:true,mode:'local',registry:structuredClone(mockRegistry),folders:[{name:'VSCodexLayer',path:'D:/WRK/VSCodexLayer'}],state:mockState,version:'mock'};
else if(message.method==='list'){const first=message.params.cursor==null;const list=message.params.archived?mockArchivedThreads:mockThreads;result={data:structuredClone(list.slice(first?0:50,first?50:undefined)),nextCursor:first&&list.length>50?'page-2':null};if(message.params.archived&&mockArchiveListFailure)error='归档列表读取失败'}
else if(message.method==='ancestry'){const id=message.params.threadId;result={thread:structuredClone(mockThreads.find(t=>t.id===id)??mockAgents?.find(t=>t.id===id)??{id,title:'子聊天'}),ancestors:id==='agent-nested'?[mockAgents[0],mockThreads.find(t=>t.id==='thread-0')]:id.startsWith('agent-')?[mockThreads.find(t=>t.id==='thread-0')]:[],complete:true}}
else if(message.method==='agent-page'){if(window.mockAgentsError)error='子 Agent 列表读取失败';else{const all=window.mockAgents??[];result={data:message.params.archived?[]:structuredClone(all.slice(message.params.cursor?1:0,message.params.cursor?undefined:1)),nextCursor:!message.params.archived&&!message.params.cursor&&all.length>1?'agents-page2':null}}}
else if(message.method==='agent-history')result={thread:{id:message.params.threadId},turns:structuredClone(window.mockAgentHistory?.[message.params.threadId]??[])};
else if(message.method==='save-state'){if(window.mockStateSaveFailure)error='已读保存失败';else{mockState=mockApplyOperations(mockState,message.params.operations);mockState.revision++;result={saved:true,state:structuredClone(mockState)};window.postMessage({type:'vscodex-layer/event',event:{type:'navigation-state-changed',state:structuredClone(mockState)}},location.origin)}}
else if(message.method==='navigate'){mockNavigate(message.params.path??'/local/'+message.params.threadId);result={threadId:message.params.threadId}}
else if(message.method==='validate-project'){if(mockUnavailable.has(message.params.cwd))error='项目目录不存在或无法访问';else result={cwd:message.params.cwd}}
else if(message.method==='new-project-chat'){if(mockCannotOpen||mockUnavailable.has(message.params.cwd))error='项目目录不存在或无法访问';else{const path=message.params.path+'?vclProjectCwd='+encodeURIComponent(message.params.cwd);mockNavigate(path);result={path,cwd:message.params.cwd}}}
else if(message.method==='new-chat'){mockNavigate(message.params.path);result={path:message.params.path}}
else if(message.method==='pick-project-folder')result=mockPickedFolder?{cwd:mockPickedFolder}:{cancelled:true};
else if(message.method==='copy-project-path'){mockCopiedPath=message.params.cwd;result={copied:true}}
else if(message.method==='add-project'||message.method==='remove-project'){
 const cwd=message.params.cwd;const index=mockRegistry.projects.findIndex(project=>project.path.toLowerCase()===cwd.toLowerCase());const add=message.method==='add-project';
 if(mockSaveFailure)error='保存失败';else if(add&&(!cwd.startsWith('D:/')||mockUnavailable.has(cwd)))error='项目目录不存在或无法访问';
 else{const changed=add?index<0:index>=0;if(changed){if(add)mockRegistry.projects.push({path:cwd});else mockRegistry.projects.splice(index,1);mockRegistry.revision++;window.postMessage({type:'vscodex-layer/event',event:{type:'projects-changed',...structuredClone(mockRegistry)}},location.origin)}result={...structuredClone(mockRegistry),cwd,changed}}
}

const respond=()=>window.postMessage({type:'vscodex-layer/response',id:message.id,result,error},location.origin);
if(message.method==='list'&&mockHoldView===(message.params.archived?'archived':'active'))mockHeldLists.push(respond);else setTimeout(respond,0)
}}};
</script>
<link rel="stylesheet" href="/webview/layer.css"><script src="/webview/bootstrap.js"></script>
<script type="module" src="/webview/layer.mjs"></script>
</head><body><main id="root"><header><button data-vcl-chat-back aria-label="返回">←</button><span id="native-title"></span></header><div data-vcl-home-history>聊天 · 最近聊天 · 查看全部</div><article><h1>右侧保留官方聊天界面</h1><p>这里使用模拟聊天区域检查导航布局。实际增强复用官方消息、输入框、模型选择、工具执行和审批。</p><p>选择左侧聊天，在同一个页面切换。项目可以折叠，支持全部项目和当前项目筛选。</p></article><textarea id="native-composer" aria-label="聊天输入框">未发送的草稿</textarea><div class="note">界面验证示意 · 模拟数据</div></main>
<script type="module">
import {overlayNavigationEdits} from '/webview/core.mjs';
window.mockApplyOperations=overlayNavigationEdits;
window.mockMessageAt=(threadId,at)=>{
 mockState.lastMessageAt[threadId]=at;mockState.revision++;
 window.postMessage({type:'vscodex-layer/event',event:{type:'navigation-state-changed',state:structuredClone(mockState)}},location.origin);
};
let mockTurnSequence=0;
window.addEventListener('message',message=>{
 const event=message.data?.event;if(event?.type!=='thread-activity'||event.__mockCanonical||!['started','completed'].includes(event.phase))return;
 message.stopImmediatePropagation();
 event.turnToken=event.turnToken??(event.phase==='started'?'mock-turn-'+(++mockTurnSequence):mockState.unreadTurns[event.threadId]??'mock-turn-'+(++mockTurnSequence));
 mockState.unreadTurns[event.threadId]=event.turnToken;
 mockState.unread=mockState.unread.filter(id=>id!==event.threadId);
 if(event.phase==='completed')mockState.unread.push(event.threadId);
 event.unread=event.phase==='completed';mockState.revision++;
 window.postMessage({type:'vscodex-layer/event',event:{type:'navigation-state-changed',state:structuredClone(mockState)}},location.origin);
 window.postMessage({type:'vscodex-layer/event',event:{...event,__mockCanonical:true}},location.origin);
});
window.nativeRoot=document.getElementById('root');window.nativeApi=acquireVsCodeApi();mockNavigate('/');nativeApi.postMessage({type:'ready'});
window.mockActionCalls=[];window.mockArchiveFailure=false;
window.mockDeleteFailure=false;window.mockDeleteCalls=[];
window.mockEmitDeleted=threadId=>{
mockThreads=mockThreads.filter(t=>t.id!==threadId);mockArchivedThreads=mockArchivedThreads.filter(t=>t.id!==threadId);
window.postMessage({type:'vscodex-layer/event',event:{type:'threads-changed',method:'thread/deleted',threadId}},location.origin)
};
window.mockDeleteDialog=target=>{
const dialog=document.createElement('div');dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');
dialog.innerHTML='<p>永久删除聊天及其子聊天？此操作无法撤销。</p><button data-delete-cancel>取消</button><button data-delete-confirm>删除</button><span role="status"></span>';
const cancel=dialog.querySelector('[data-delete-cancel]'),confirm=dialog.querySelector('[data-delete-confirm]');
const close=()=>{dialog.remove();document.querySelector('[data-vcl-key="more:'+target.thread.id+'"]')?.focus()};
cancel.onclick=close;confirm.onclick=()=>{mockDeleteCalls.push(target.thread.id);if(mockDeleteFailure){dialog.querySelector('[role=status]').textContent='删除失败，请重试';return}close();mockEmitDeleted(target.thread.id)};
document.body.append(dialog);cancel.focus()
};
window.mockArchivedThreads=Array.from({length:61},(_,index)=>({id:'archived-'+index,title:'归档聊天 '+index,
cwd:index<5?'D:/WRK/VSCodexLayer':index===60?null:'D:/Archive/Project',createdAt:1000+index,updatedAt:2000+index}));
window.mockArchiveListFailure=false;window.mockHoldView=null;window.mockHeldLists=[];
window.mockRestoreCalls=[];window.mockRestoreFailure=false;window.mockRestoreOpenError=false;window.mockHoldRestore=false;
window.mockBatchCalls=[];window.mockBatchFailures=new Set();window.mockBatchSkips=new Set();window.mockHoldBatch=false;
__vscodexLayerBridge.registerArchiveActions({}, {archive:async target=>{
mockBatchCalls.push(target.id);if(mockHoldBatch)await new Promise(resolve=>window.finishBatch=resolve);
if(mockBatchSkips.has(target.id))return{skipped:true};if(mockBatchFailures.has(target.id))throw Error('模拟归档失败');
const thread=mockThreads.find(t=>t.id===target.id);if(!thread)throw Error('聊天不存在');
mockArchivedThreads.push(thread);mockThreads=mockThreads.filter(t=>t.id!==target.id);__vscodexLayerBridge.threadArchived(target.id);
return{archived:true}
},restore:async target=>{
mockRestoreCalls.push(target.id);if(mockHoldRestore)await new Promise(resolve=>window.finishRestore=resolve);
if(mockRestoreFailure)throw Error('原生恢复失败');
const thread=mockArchivedThreads.find(thread=>thread.id===target.id);if(thread){mockThreads.push(thread);mockArchivedThreads=mockArchivedThreads.filter(thread=>thread.id!==target.id)}
window.postMessage({type:'vscodex-layer/event',event:'threads-changed'},location.origin);
return{restored:true,openable:!mockRestoreOpenError}
}});
__vscodexLayerBridge.registerThreadMenuSurface({});
__vscodexLayerBridge.subscribeThreadMenu(()=>{
  document.querySelector('.mock-native-menu')?.remove();
  const target=__vscodexLayerBridge.threadMenuTarget();if(!target)return;
  const trigger=document.createElement('button');trigger.dataset.state='closed';trigger.setAttribute('aria-expanded','false');
  const close=()=>{trigger.dataset.state='closed';trigger.setAttribute('aria-expanded','false');document.querySelector('.mock-native-menu')?.remove();trigger.focus()};
  trigger.onkeydown=event=>{
    if(!['ArrowDown','Enter'].includes(event.key))return;event.preventDefault();
    if(trigger.dataset.state==='open'){close();return}
    trigger.dataset.state='open';trigger.setAttribute('aria-expanded','true');
    const menu=document.createElement('div');menu.className='mock-native-menu';menu.setAttribute('role','menu');
    const rect=target.container.getBoundingClientRect();
    Object.assign(menu.style,{position:'fixed',width:'210px',padding:'8px',zIndex:100,background:'white',border:'1px solid #ddd'});
    const nativeItems=[['rename-thread','重命名'],['share-thread','分享'],['copy-deeplink','复制深度链接'],['copy-conversation-markdown','复制为 Markdown'],['copy-working-directory','复制工作目录'],['archive-thread','归档'],['delete-thread','永久删除']].map(([id,label])=>({id,message:{defaultMessage:label}}));
    for(const item of __vscodexLayerBridge.filterThreadMenu(nativeItems,target.thread.id,target.token)){
      if(item.type==='separator')continue;const id=item.id,label=item.message.defaultMessage;
      const button=document.createElement('button');button.setAttribute('role','menuitem');button.dataset.action=id;button.textContent=label;button.style.display='block';
      button.disabled=item.enabled===false;
      button.onclick=()=>{mockActionCalls.push({id,threadId:target.thread.id});close();
        if(item.onSelect){item.onSelect();return}
        if(id==='rename-thread'){const chat=mockThreads.find(t=>t.id===target.thread.id);chat.title='重命名后的聊天';window.postMessage({type:'vscodex-layer/event',event:'threads-changed'},location.origin)}
        if(id==='archive-thread'){
          if(mockArchiveFailure){document.getElementById('native-title').textContent='归档失败';return}
          mockArchivedThreads.push(mockThreads.find(t=>t.id===target.thread.id));mockThreads=mockThreads.filter(t=>t.id!==target.thread.id);__vscodexLayerBridge.threadArchived(target.thread.id);
        }
        if(id==='delete-thread')mockDeleteDialog(target);
      };menu.append(button);
    }
    menu.onkeydown=event=>{const buttons=[...menu.querySelectorAll('button')];const index=buttons.indexOf(document.activeElement);
      if(event.key==='Escape'){event.preventDefault();close()}
      if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();buttons[(index+(event.key==='ArrowDown'?1:buttons.length-1))%buttons.length].focus()}
    };
    document.body.append(menu);
    const size=menu.getBoundingClientRect();
    menu.style.left=Math.max(0,Math.min(rect.left,innerWidth-size.width))+'px';
    menu.style.top=Math.max(0,Math.min(rect.bottom,innerHeight-size.height))+'px';
    menu.querySelector('button').focus();
  };target.container.replaceChildren(trigger);
});
</script>
</body></html>`;
const allowed = new Set(['bootstrap.js', 'client.mjs', 'core.mjs', 'reading.mjs', 'layer.mjs', 'layer.css', 'agent-navigation.mjs', 'agent-core.mjs', 'agent-overview.mjs']);
const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/') { response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); response.end(page); return; }
  const name = url.pathname.replace('/webview/', '');
  if (!url.pathname.startsWith('/webview/') || !allowed.has(name)) { response.writeHead(404); response.end(); return; }
  try {
    response.writeHead(200, { 'Content-Type': name.endsWith('.css') ? 'text/css' : 'text/javascript' });
    response.end(await fs.readFile(path.join(root, 'webview', name)));
  } catch { response.writeHead(500); response.end(); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const address = `http://127.0.0.1:${server.address().port}/`;
const tempParent = await fs.realpath(os.tmpdir());
const profile = await fs.mkdtemp(path.join(tempParent, 'vscodex-layer-browser-'));
if (!profile.startsWith(`${tempParent}${path.sep}vscodex-layer-browser-`)) throw new Error('临时浏览器目录异常。');
const browser = spawn(executable, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let socket;
let sequence = 0;
const pending = new Map();
let closed = false;
browser.once('exit', () => { closed = true; });
async function send(method, params = {}, sessionId) {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP 超时：${method}`)); }, 15000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
}
try {
  let portInfo;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try { portInfo = (await fs.readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).trim().split('\n'); break; }
    catch { if (closed) throw new Error('无头浏览器启动失败。'); await pause(100); }
  }
  if (!portInfo) throw new Error('无头浏览器未提供调试端口。');
  socket = new WebSocket(`ws://127.0.0.1:${portInfo[0]}${portInfo[1]}`);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data); const request = pending.get(message.id); if (!request) return;
    clearTimeout(request.timer); pending.delete(message.id);
    if (message.error) request.reject(new Error(message.error.message)); else request.resolve(message.result);
  });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Runtime.enable', {}, sessionId);
  await send('Page.enable', {}, sessionId);
  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  const waitFor = (condition) => evaluate(`new Promise((resolve,reject)=>{let tries=0;const check=()=>{if(${condition})return resolve(true);if(++tries>150)return reject(Error('界面等待超时: '+${JSON.stringify(condition)}+' 状态: '+JSON.stringify({status:document.querySelector('.vcl-status')?.textContent,formHidden:document.getElementById('vcl-project-form')?.hidden,path:document.getElementById('vcl-project-path')?.value,requests:mockRequests.slice(-4).map(request=>request.method)})));setTimeout(check,30)};check()})`);
  const assertBrowser = async (condition, label) => {
    if (!await evaluate(`Boolean(${condition})`)) throw new Error(label);
  };
  const screenshot = async (name) => {
    const { data } = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
    await fs.writeFile(path.join(output, name), Buffer.from(data, 'base64'));
  };
  const toggleShortcut = async () => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Alt', code: 'AltLeft', modifiers: 1 }, sessionId);
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: '/', code: 'Slash', windowsVirtualKeyCode: 191, modifiers: 1 }, sessionId);
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: '/', code: 'Slash', modifiers: 1 }, sessionId);
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Alt', code: 'AltLeft' }, sessionId);
  };
  await send('Emulation.setDeviceMetricsOverride', { width: 1100, height: 800, deviceScaleFactor: 1, mobile: false }, sessionId);
  await send('Page.navigate', { url: address }, sessionId);
  await waitFor(`document.querySelector('.vcl-count')?.textContent.includes('63 个聊天')`);
  if (!moreOnly && !batchArchiveOnly) {
    // Existing scenarios exercise the complete list; --more covers the default five-row view.
    await evaluate(`window.expandAllProjects=()=>{
      for(const key of [...document.querySelectorAll('.vcl-show-more[aria-expanded="false"]')].map(node=>node.dataset.vclKey)){
        [...document.querySelectorAll('.vcl-show-more')].find(node=>node.dataset.vclKey===key)?.click()
      }
    };expandAllProjects()`);
  }
  if (batchArchiveOnly) {
    await evaluate(`window.openChatBelow=id=>document.querySelector('[data-vcl-key="thread:'+id+'"]').closest('.vcl-thread-row').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));
      mockThreads.push(...Array.from({length:9},(_,index)=>({id:'batch-'+index,title:'批次聊天'+index,cwd:'D:/Batch/Project',createdAt:3000+index,status:'idle'})));
      window.postMessage({type:'vscodex-layer/event',event:'threads-changed'},location.origin)`);
    await waitFor(`document.querySelector('[data-vcl-key="thread:batch-5"]')&&!document.querySelector('[aria-label="刷新聊天列表"]').disabled`);
    await evaluate(`document.querySelector('.vcl-input').value='批次聊天0';document.querySelector('.vcl-input').dispatchEvent(new Event('input'));openChatBelow('batch-0')`);
    await waitFor(`document.querySelector('[data-action="vcl-archive-below"]')`);
    await assertBrowser(`document.querySelector('[data-action="vcl-archive-below"]').disabled`, '最后一条聊天仍可归档下方');
    await evaluate(`document.querySelector('.mock-native-menu').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
      mockMessageAt('batch-1',3020000);
      document.querySelector('.vcl-input').value='批次聊天5';document.querySelector('.vcl-input').dispatchEvent(new Event('input'));mockNavigate('/local/batch-8');openChatBelow('batch-5')`);
    await waitFor(`document.querySelector('[data-action="vcl-archive-below"]')`);
    await evaluate(`document.querySelector('[data-action="vcl-archive-below"]').click()`);
    await waitFor(`document.querySelector('dialog[open]')`);
    await assertBrowser(`document.getElementById('vcl-batch-description').textContent.includes('下方的 4 条')&&document.getElementById('vcl-batch-description').textContent.includes('保留')&&mockRoute==='/local/batch-8'`, '下方范围未按最近问答排序、遗漏搜索隐藏项或误切换右侧');
    await evaluate(`mockMessageAt('batch-2',3021000);document.querySelector('.vcl-input').value='';
      document.querySelector('.vcl-input').dispatchEvent(new Event('input'))`);
    await waitFor(`document.querySelector('[data-vcl-key="project:d:/batch/project"]').closest('.vcl-project').querySelector('.vcl-thread')?.dataset.vclKey==='thread:batch-2'`);
    await evaluate(`document.querySelector('[data-action="confirm-batch-archive"]').click()`);
    await waitFor(`document.querySelector('.vcl-project-notice').textContent.includes('已归档 4 条')`);
    await assertBrowser(`mockBatchCalls.join(',')==='batch-4,batch-3,batch-2,batch-0'
      &&mockThreads.some(t=>t.id==='batch-5')&&mockThreads.filter(t=>t.cwd==='D:/Batch/Project').length===5&&mockRoute==='/local/batch-8'`, '归档下方没有固定确认时看到的范围');
    await evaluate(`mockBatchCalls=[]`);
    await evaluate(`window.openProjectArchive=key=>{
      document.querySelector('[data-vcl-key="project:'+key+'"]').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));
      document.querySelector('[data-action="archive-project"]').click()
    };mockNavigate('/local/thread-5');document.getElementById('native-composer').value='当前聊天草稿';
    document.querySelector('.vcl-input').value='其他项目聊天 2';document.querySelector('.vcl-input').dispatchEvent(new Event('input'));
    openProjectArchive('d:/wrk/project')`);
    await waitFor(`document.querySelector('dialog[open]')`);
    await assertBrowser(`document.getElementById('vcl-batch-description').textContent.includes('30 条')&&mockBatchCalls.length===0&&mockRoute==='/local/thread-5'`, '搜索或五条限制改变项目范围，或确认前已执行');
    await evaluate(`document.querySelector('dialog').dispatchEvent(new Event('cancel',{cancelable:true}))`);
    await assertBrowser(`!document.querySelector('dialog')&&mockBatchCalls.length===0`, '取消仍执行归档');
    await evaluate(`mockThreads.find(t=>t.id==='thread-10').status='active';mockBatchSkips.add('thread-11');mockBatchFailures.add('thread-12');
      window.postMessage({type:'vscodex-layer/event',event:{type:'thread-activity',threadId:'thread-10',status:'active',phase:'status'}},location.origin);
      new Promise(resolve=>setTimeout(resolve,0))`);
    await evaluate(`mockHoldBatch=true;openProjectArchive('d:/wrk/project');document.querySelector('[data-action="confirm-batch-archive"]').click()`);
    await waitFor(`mockBatchCalls.length===1`);
    await evaluate(`openProjectArchive('d:/wrk/project')`);
    await assertBrowser(`document.querySelector('[data-action="archive-project"]').disabled&&!document.querySelector('dialog')&&mockBatchCalls.length===1`, '批量处理中可重复启动');
    await evaluate(`document.querySelector('.vcl-project-menu').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true,cancelable:true}))`);
    await assertBrowser(`document.activeElement.dataset.action==='pin-project'`, '项目菜单键盘焦点未跳过禁用项');
    await evaluate(`document.querySelector('.vcl-project-menu').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`);
    await evaluate(`mockThreads.unshift({id:'new-during-batch',title:'批次开始后新建',cwd:'D:/WRK/Project',createdAt:9999});
      mockHoldBatch=false;finishBatch()`);
    await waitFor(`document.querySelector('.vcl-project-notice').textContent.includes('已归档 27 条，跳过 2 条，失败 1 条')`);
    await assertBrowser(`mockBatchCalls.length===29&&!mockBatchCalls.includes('thread-10')&&!mockBatchCalls.includes('new-during-batch')
      &&mockThreads.some(t=>t.id==='thread-12')&&mockThreads.filter(t=>t.cwd==='D:/Other/Project').length===25
      &&mockRoute==='/local/thread-5'&&document.getElementById('native-composer').value==='当前聊天草稿'`, '批次范围漂移、跨项目、失败移除或当前聊天受影响');
    await evaluate(`document.querySelector('.vcl-input').value='';document.querySelector('.vcl-input').dispatchEvent(new Event('input'));
      mockNavigate('/local/thread-5');openProjectArchive('d:/wrk/vscodexlayer');
      document.querySelector('[data-action="confirm-batch-archive"]').click()`);
    await waitFor(`document.querySelector('.vcl-project-notice').textContent.includes('已归档 7 条，跳过 1 条')`);
    await assertBrowser(`mockRoute==='/'&&mockThreads.filter(t=>t.cwd==='D:/WRK/VSCodexLayer').length===1`, '归档当前聊天未返回草稿或遗漏五条之外的聊天');
    await waitFor(`!document.querySelector('[aria-label="刷新聊天列表"]').disabled`);
    await evaluate(`window.beforeStop=mockBatchCalls.length;mockHoldBatch=true;openProjectArchive('d:/other/project');
      document.querySelector('[data-action="confirm-batch-archive"]').click()`);
    await waitFor(`mockBatchCalls.length===beforeStop+1`);
    await evaluate(`document.querySelector('[aria-label="停止归档剩余聊天"]').click();mockHoldBatch=false;finishBatch()`);
    await waitFor(`document.querySelector('.vcl-project-notice').textContent.includes('未处理 24 条')`);
    await assertBrowser(`mockBatchCalls.length===beforeStop+1&&mockThreads.filter(t=>t.cwd==='D:/Other/Project').length===24`, '停止后仍归档剩余聊天');
    console.log('批量归档无头检查通过：项目全部归档、下方范围且保留基准聊天、末条禁用、完整范围与搜索隐藏项、确认取消、运行及关联任务跳过、失败保留、批次快照、重复保护、中途停止、项目隔离和当前聊天返回草稿。');
  } else if (deleteOnly) {
    await evaluate(`mockDrafts['/']='保留首页草稿';mockDrafts[mockDraftKey('/?vclProjectCwd=D%3A%2FWRK%2FVSCodexLayer')]='保留项目草稿';
      mockNavigate('/?vclProjectCwd=D%3A%2FWRK%2FVSCodexLayer')`);
    await waitFor(`document.querySelector('.vcl-project-context').textContent.includes('新聊天')`);
    await evaluate(`mockNavigate('/local/thread-0');
      window.openDelete=async id=>document.querySelector('[data-vcl-key="more:'+id+'"]').click();
      window.postMessage({type:'vscodex-layer/event',event:{type:'thread-activity',threadId:'thread-8',phase:'completed',status:'idle'}},location.origin)`);
    await waitFor(`document.querySelector('[data-vcl-key="thread:thread-8"] .vcl-attention')`);
    await evaluate(`openDelete('thread-8')`);
    await waitFor(`document.querySelector('[data-action="delete-thread"]')`);
    await evaluate(`document.querySelector('[data-action="delete-thread"]').click()`);
    await assertBrowser(`document.querySelector('[role=dialog]')&&mockDeleteCalls.length===0&&mockRoute==='/local/thread-0'
      &&document.querySelector('[data-vcl-key="thread:thread-8"] .vcl-attention')`, '确认前删除了聊天、切换了路由或清除了未读');
    await evaluate(`document.querySelector('[data-delete-cancel]').click()`);
    await assertBrowser(`document.activeElement.dataset.vclKey==='more:thread-8'&&mockDeleteCalls.length===0`, '取消删除没有保留聊天及菜单焦点');
    await evaluate(`openDelete('thread-8')`);
    await waitFor(`document.querySelector('[data-action="delete-thread"]')`);
    await evaluate(`document.querySelector('[data-action="delete-thread"]').click();mockDeleteFailure=true;document.querySelector('[data-delete-confirm]').click()`);
    await assertBrowser(`document.querySelector('[role=dialog] [role=status]').textContent.includes('删除失败')
      &&document.querySelector('[data-vcl-key="thread:thread-8"]')&&mockRoute==='/local/thread-0'`, '删除失败仍移除条目或切换右侧');
    // A refresh begun before deletion may still contain the removed record.
    await evaluate(`mockHoldView='active';document.querySelector('[aria-label="刷新聊天列表"]').click()`);
    await waitFor(`mockHeldLists.length>0`);
    await evaluate(`mockDeleteFailure=false;document.querySelector('[data-delete-confirm]').click()`);
    await waitFor(`!document.querySelector('[data-vcl-key="thread:thread-8"]')`);
    await assertBrowser(`mockDeleteCalls.join(',')==='thread-8,thread-8'&&mockRoute==='/local/thread-0'
      &&!mockArchivedThreads.some(t=>t.id==='thread-8')`, '删除对象错误、误归档或切换了其他聊天');
    await evaluate(`mockHoldView=null;mockHeldLists.splice(0).forEach(respond=>respond())`);
    await waitFor(`!document.querySelector('[aria-label="刷新聊天列表"]').disabled`);
    await assertBrowser(`!document.querySelector('[data-vcl-key="thread:thread-8"]')`, '删除前的迟到分页重新加入已删除聊天');
    await evaluate(`document.getElementById('vcl-archive').click()`);
    await waitFor(`document.querySelector('[data-vcl-key="thread:archived-4"]')&&!document.querySelector('.vcl-loading')`);
    await evaluate(`mockHoldView='archived';document.querySelector('[aria-label="刷新已归档聊天"]').click()`);
    await waitFor(`mockHeldLists.length>0`);
    await evaluate(`mockEmitDeleted('archived-4')`);
    await waitFor(`!document.querySelector('[data-vcl-key="thread:archived-4"]')`);
    await evaluate(`mockHoldView=null;mockHeldLists.splice(0).forEach(respond=>respond())`);
    await waitFor(`!document.querySelector('[aria-label="刷新已归档聊天"]').disabled`);
    await assertBrowser(`!document.querySelector('[data-vcl-key="thread:archived-4"]')&&mockRoute==='/local/thread-0'`, '其他面板删除通知或归档迟到分页处理错误');
    await evaluate(`document.getElementById('vcl-archive-back').click();openDelete('thread-0')`);
    await waitFor(`document.querySelector('[data-action="delete-thread"]')`);
    await evaluate(`document.querySelector('[data-action="delete-thread"]').click();document.querySelector('[data-delete-confirm]').click()`);
    await waitFor(`new URL(mockRoute,location.origin).searchParams.get('vclProjectCwd')==='D:/WRK/VSCodexLayer'`);
    await assertBrowser(`document.getElementById('native-composer').value==='保留项目草稿'
      &&!document.querySelector('[data-vcl-key="thread:thread-0"]')`, '删除当前聊天没有回到项目草稿或丢失草稿');
    await evaluate(`mockNavigate('/')`);
    await waitFor(`document.getElementById('native-composer').value==='保留首页草稿'`);
    await evaluate(`mockNavigate('/local/thread-1')`);
    await waitFor(`document.querySelector('[data-vcl-key="thread:thread-1"]')?.getAttribute('aria-current')==='page'`);
    await evaluate(`mockEmitDeleted('thread-1')`);
    await waitFor(`mockRoute==='/'`);
    await assertBrowser(`document.getElementById('native-composer').value==='保留首页草稿'`, '删除当前聊天丢失首页草稿');
    console.log('删除专项无头检查通过：菜单入口、确认与取消、失败保留与重试、目标绑定、非当前聊天隔离、普通／归档迟到分页、跨面板删除通知和当前聊天返回草稿。');
  } else if (moreOnly) {
    await evaluate(`window.currentKey='d:/wrk/vscodexlayer';window.otherKey='d:/wrk/project';
      window.projectView=key=>document.querySelector('[data-vcl-key="project:'+key+'"]').closest('.vcl-project');
      window.headingView=key=>projectView(key).querySelector('.vcl-project-heading');
      window.moreView=key=>projectView(key).querySelector('.vcl-show-more');
      window.chatKeys=key=>[...projectView(key).querySelectorAll('.vcl-thread')].map(node=>node.dataset.vclKey);
      window.searchFor=value=>{const input=document.querySelector('.vcl-input');input.value=value;input.dispatchEvent(new Event('input'))};
      window.emitActivity=(threadId,phase,status='idle')=>window.postMessage({type:'vscodex-layer/event',event:{type:'thread-activity',threadId,phase,status,activeFlags:[]}},location.origin)`);
    await assertBrowser(`document.querySelectorAll('.vcl-thread').length===15
      &&JSON.stringify(chatKeys(currentKey))===JSON.stringify(['thread:thread-7','thread:thread-6','thread:thread-5','thread:thread-4','thread:thread-3'])
      &&headingView(currentKey).querySelector('.vcl-group-count').textContent==='8'
      &&moreView(currentKey).textContent.includes('还有 3 条')`, '缺少问答时间时未按创建时间显示前五条或计数错误');
    await assertBrowser(`headingView(currentKey).getAttribute('aria-expanded')==='true'
      &&headingView(currentKey).querySelector('.vcl-running')&&!document.querySelector('[data-vcl-key="thread:thread-0"]')`, '隐藏聊天的初始运行状态没有汇总到目录');
    await evaluate(`emitActivity('thread-1','completed')`);
    await waitFor(`headingView(currentKey).querySelector('.vcl-attention')`);
    await assertBrowser(`headingView(currentKey).querySelector('.vcl-running')&&chatKeys(currentKey).length===5`, '隐藏聊天完成后丢失运行圈或自动展开');
    await screenshot('navigation-more-light.png');
    await evaluate(`moreView(currentKey).focus()`);
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' }, sessionId);
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, sessionId);
    await assertBrowser(`chatKeys(currentKey).length===8&&chatKeys(otherKey).length===5
      &&moreView(currentKey).getAttribute('aria-expanded')==='true'
      &&document.activeElement===moreView(currentKey)&&!headingView(currentKey).querySelector('.vcl-activity')
      &&document.querySelector('[data-vcl-key="thread:thread-1"] .vcl-attention')`, '键盘展开未独立生效、丢失焦点或错误清除未读');
    await evaluate(`headingView(currentKey).click();headingView(currentKey).click();document.querySelector('[aria-label="刷新聊天列表"]').click()`);
    await waitFor(`!document.querySelector('[aria-label="刷新聊天列表"]').disabled`);
    await assertBrowser(`chatKeys(currentKey).length===8&&chatKeys(otherKey).length===5`, '折叠目录或刷新重置了各项目的显示选择');
    await evaluate(`moreView(currentKey).focus();moreView(currentKey).click();
      moreView(currentKey).dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp',bubbles:true}))`);
    await assertBrowser(`chatKeys(currentKey).length===5&&document.activeElement.dataset.vclKey==='thread:thread-3'`, '收起或从展开按钮向上导航失败');
    await evaluate(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));searchFor('VSCodexLayer')`);
    await assertBrowser(`chatKeys(currentKey).length===8&&!moreView(currentKey)
      &&!headingView(currentKey).querySelector('.vcl-activity')`, '项目搜索仍截断匹配内容或重复汇总可见状态');
    await evaluate(`searchFor('')`);
    await assertBrowser(`chatKeys(currentKey).length===5&&moreView(currentKey).getAttribute('aria-expanded')==='false'
      &&headingView(currentKey).querySelector('.vcl-attention')`, '清空搜索没有恢复前五条或误清除隐藏未读');
    await evaluate(`searchFor('设计项目聊天导航')`);
    await assertBrowser(`JSON.stringify(chatKeys(currentKey))===JSON.stringify(['thread:thread-0'])&&!moreView(currentKey)`, '搜索无法找到第五条之后的聊天');
    await evaluate(`searchFor('');mockNavigate('/local/thread-0')`);
    await waitFor(`document.querySelector('[data-vcl-key="thread:thread-0"]')?.getAttribute('aria-current')==='page'`);
    await assertBrowser(`chatKeys(currentKey).length===8&&chatKeys(currentKey).at(-1)==='thread:thread-0'`, '切入隐藏聊天没有展开定位或改变了排列位置');
    await evaluate(`moreView(currentKey).click();document.querySelector('[aria-label="刷新聊天列表"]').click()`);
    await waitFor(`!document.querySelector('[aria-label="刷新聊天列表"]').disabled`);
    await assertBrowser(`chatKeys(currentKey).length===5`, '主动收起后刷新因当前聊天被隐藏而再次强制展开');
    await evaluate(`emitActivity('thread-0','completed')`);
    await waitFor(`headingView(currentKey).querySelector('.vcl-attention')&&!headingView(currentKey).querySelector('.vcl-running')`);
    await evaluate(`moreView(currentKey).click();document.querySelector('[data-vcl-key="thread:thread-1"]').click()`);
    await waitFor(`mockRoute==='/local/thread-1'`);
    await assertBrowser(`document.querySelector('[data-vcl-key="thread:thread-0"] .vcl-attention')
      &&!document.querySelector('[data-vcl-key="thread:thread-1"] .vcl-attention')`, '查看一个隐藏完成聊天错误清除其他聊天的未读');
    await evaluate(`moreView(currentKey).click();document.documentElement.dataset.theme='dark'`);
    await assertBrowser(`moreView(currentKey).getBoundingClientRect().height===22`, '展开按钮没有沿用紧凑行高');
    await screenshot('navigation-more-dark.png');
    await evaluate(`window.listRequestsBeforeMessage=mockRequests.filter(request=>request.method==='list').length;
      mockMessageAt('thread-0',1100001)`);
    await waitFor(`chatKeys(currentKey)[0]==='thread:thread-0'`);
    await assertBrowser(`chatKeys(currentKey).length===5&&mockRoute==='/local/thread-1'
      &&mockRequests.filter(request=>request.method==='list').length===listRequestsBeforeMessage`, '新问答改变当前聊天、展开状态或触发额外分页');
    await evaluate(`document.querySelector('[aria-label="刷新聊天列表"]').click()`);
    await waitFor(`!document.querySelector('.vcl-loading')`);
    await assertBrowser(`chatKeys(currentKey)[0]==='thread:thread-0'`, '旧分页覆盖了问答时间');
    await evaluate(`mockNavigate('/');mockRegistry={revision:mockRegistry.revision+1,projects:[{path:'D:/Empty'}]};
      window.postMessage({type:'vscodex-layer/event',event:{type:'projects-changed',...mockRegistry}},location.origin);
      mockThreads=[...Array.from({length:5},(_,i)=>({id:'five-'+i,title:'五条 '+i,cwd:'D:/Five',createdAt:100+i,status:'idle'})),
        ...Array.from({length:6},(_,i)=>({id:'six-'+i,title:'六条 '+i,cwd:'D:/Six',createdAt:200+i,status:'idle'}))];
      document.querySelector('[aria-label="刷新聊天列表"]').click()`);
    await waitFor(`document.querySelector('.vcl-count').textContent.includes('11 个聊天')&&!document.querySelector('.vcl-loading')`);
    await assertBrowser(`projectView('d:/empty').querySelector('.vcl-empty-project')&&!moreView('d:/empty')
      &&chatKeys('d:/five').length===5&&!moreView('d:/five')
      &&chatKeys('d:/six').length===5&&moreView('d:/six').textContent.includes('还有 1 条')`, '零条、五条或六条边界错误');
    await evaluate(`moreView('d:/six').click();moreView('d:/six').focus();mockThreads=mockThreads.filter(thread=>thread.id!=='six-5');
      document.querySelector('[aria-label="刷新聊天列表"]').click()`);
    await waitFor(`document.querySelector('.vcl-count').textContent.includes('10 个聊天')&&!document.querySelector('.vcl-loading')`);
    await assertBrowser(`chatKeys('d:/six').length===5&&!moreView('d:/six')&&document.activeElement===headingView('d:/six')`, '减少到五条后按钮没有消失或焦点落到正文');
    await evaluate(`const thread={id:'six-new',title:'新聊天',cwd:'D:/Six',createdAt:4000,status:'idle'};mockThreads.push(thread);
      window.postMessage({type:'vscodex-layer/event',event:{type:'threads-changed',method:'thread/started',threadId:thread.id,thread}},location.origin)`);
    await waitFor(`moreView('d:/six')?.textContent.includes('收起显示')&&chatKeys('d:/six')[0]==='thread:six-new'`);
    await assertBrowser(`chatKeys('d:/six').length===6`, '新聊天入列未保持已展开选择或未出现在顶部');
    await evaluate(`moreView('d:/six').click()`);
    await assertBrowser(`chatKeys('d:/six').length===5&&moreView('d:/six').textContent.includes('还有 1 条')`, '新增后收起的剩余数错误');
    await evaluate(`mockMessageAt('six-0',4100000)`);
    await waitFor(`chatKeys('d:/six')[0]==='thread:six-0'`);
    await evaluate(`moreView('d:/six').click();document.querySelector('[aria-label="返回原版界面"]').click()`);
    await waitFor(`document.getElementById('vcl-launcher')`);
    await evaluate(`document.getElementById('vcl-launcher').click()`);
    await waitFor(`document.querySelector('.vcl-count').textContent.includes('11 个聊天')`);
    await assertBrowser(`chatKeys('d:/six').length===5&&chatKeys('d:/six')[0]==='thread:six-0'&&moreView('d:/six').getAttribute('aria-expanded')==='false'`, '重新打开面板没有恢复默认五条或问答顺序');
    await evaluate(`document.getElementById('vcl-archive').click()`);
    await waitFor(`document.querySelector('.vcl-count').textContent.includes('61 个已归档聊天')&&!document.querySelector('.vcl-loading')`);
    await assertBrowser(`document.querySelectorAll('.vcl-archived-thread').length===61&&!document.querySelector('.vcl-show-more')`, '普通列表限制改变了归档显示');
    await evaluate(`document.getElementById('vcl-archive-back').click();const separator=document.querySelector('[role=separator]');
      for(let i=0;i<7;i++)separator.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}))`);
    await assertBrowser(`moreView('d:/six').getBoundingClientRect().right<=document.getElementById('vcl-navigation').getBoundingClientRect().right`, '窄导航下展开按钮溢出');
    console.log('五条聊天专项无头检查通过：最近问答排序、完整计数、隐藏状态汇总、键盘展开与焦点、项目独立选择、目录折叠与刷新、搜索、隐藏当前聊天定位、已读隔离、零／五／六条边界、增删更新、重开和归档隔离。');
  } else if (agentsOnly) {
    await evaluate(`window.mockAgents=[{id:'agent-history',parentThreadId:'thread-0',title:'History',status:'active'},
      {id:'agent-status',parentThreadId:'thread-0',title:'Status',status:'idle'},
      {id:'agent-nested',parentThreadId:'agent-history',title:'Review',status:'notLoaded'}];
      window.mockAgentHistory={'thread-0':[{id:'old',actions:[{id:'status',tool:'spawnAgent',receiverThreadIds:['agent-status'],states:{'agent-status':'completed'}}]},
      {id:'current',actions:[{id:'history',tool:'spawnAgent',receiverThreadIds:['agent-history'],states:{'agent-history':'running'},prompt:'实现历史遍历',model:'model',reasoningEffort:'high'}]}],
      'agent-history':[{id:'nested',actions:[{id:'review',tool:'spawnAgent',receiverThreadIds:['agent-nested'],states:{},prompt:'审查边界'}]}]};
      mockNavigate('/local/thread-0?view=review')`);
    await waitFor(`document.querySelector('.vcl-agent-trigger')?.textContent.includes('3')`);
    await evaluate(`document.querySelector('.vcl-agent-trigger').click()`);
    await waitFor(`document.querySelectorAll('.vcl-agent-row').length===2&&!document.querySelector('.vcl-agent-list[aria-busy="true"]')`);
    await assertBrowser(`document.querySelector('.vcl-agent-counts').textContent.includes('2 个')`, '本轮未按调用及后代筛选');
    await evaluate(`document.querySelector('[data-agent-key="all"]').click()`);
    await waitFor(`document.querySelectorAll('.vcl-agent-row').length===3`);
    await assertBrowser(`document.querySelector('[data-agent-key="agent-status"]').textContent.includes('已完成')
      &&document.querySelector('[data-agent-key="agent-nested"]').textContent.includes('状态未知')`, '空闲或未加载被误标完成');
    await send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 800, deviceScaleFactor: 1, mobile: false }, sessionId);
    await evaluate(`document.querySelector('[data-agent-key="pin"]').click()`);
    await waitFor(`document.body.classList.contains('vcl-agents-pinned')`);
    await assertBrowser(`document.getElementById('root').getBoundingClientRect().right<=document.getElementById('vcl-agent-panel').getBoundingClientRect().left`, '固定侧栏遮挡正文');
    await evaluate(`window.postMessage({type:'vscodex-layer/event',event:{type:'agent-state',threadId:'agent-history',turnId:'finished',status:'completed'}},location.origin)`);
    await waitFor(`document.querySelector('[data-agent-key="agent-history"]').textContent.includes('已完成')`);
    await assertBrowser(`mockRequests.filter(r=>r.method==='agent-page').length===3`, '状态变化重复读取分页');
    await send('Emulation.setDeviceMetricsOverride', { width: 700, height: 800, deviceScaleFactor: 1, mobile: false }, sessionId);
    await waitFor(`!document.body.classList.contains('vcl-agents-pinned')`);
    await assertBrowser(`document.getElementById('vcl-agent-panel').getBoundingClientRect().left>=document.getElementById('vcl-navigation').getBoundingClientRect().right`, '窄窗口浮层超出聊天范围');
    await evaluate(`document.querySelector('[data-agent-key="agent-nested"]').click()`);
    await waitFor(`mockRoute==='/local/agent-nested'&&!document.getElementById('vcl-agent-return').hidden`);
    await assertBrowser(`document.getElementById('root').getBoundingClientRect().top>=document.getElementById('vcl-agent-return').getBoundingClientRect().bottom`, '返回导航遮挡聊天标题');
    await assertBrowser(`document.querySelector('.vcl-agent-root')?.textContent==='主聊天'`, '嵌套调用缺少主聊天返回入口');
    await evaluate(`document.querySelector('.vcl-agent-root').click()`);
    await waitFor(`mockRoute==='/local/thread-0?view=review'`);
    await evaluate(`if(document.getElementById('vcl-agent-panel').hidden)document.querySelector('.vcl-agent-trigger').click();window.mockAgentsError=true;document.querySelector('[data-agent-key="refresh"]').click()`);
    await waitFor(`document.querySelector('.vcl-agent-error')?.textContent.includes('读取失败')`);
    await assertBrowser(`document.querySelector('.vcl-agent-counts').textContent.includes('已发现')&&document.querySelectorAll('.vcl-agent-row').length>0`, '失败丢弃已有子 Agent 或误报完整数量');
    await evaluate(`window.mockAgentsError=false;document.querySelector('[data-agent-key="retry"]').click()`);
    await waitFor(`!document.querySelector('.vcl-agent-error')&&!document.querySelector('.vcl-agent-list[aria-busy="true"]')`);
    await evaluate(`window.mockDetailRequests=[];window.mockDetailFailure=false;
      window.mockDetailRelease=__vscodexLayerBridge.registerAgentDetailSurface({}, {prepare:async(root,id)=>{
        mockDetailRequests.push([root,id]);if(mockDetailFailure)throw Error('模拟原生加载失败');}});
      __vscodexLayerBridge.subscribeAgentDetail(()=>{const target=__vscodexLayerBridge.agentDetailTarget();if(!target||target.loading)return;
        const content=document.createElement('article');content.className='mock-agent-transcript';content.dataset.thread=target.threadId;
        content.tabIndex=0;content.textContent='官方子聊天示意：'+target.threadId;target.container.replaceChildren(content);});
      document.getElementById('native-composer').value='父聊天未发送内容';
      document.querySelector('[data-agent-key="agent-history"]').click()`);
    await waitFor(`document.querySelector('.mock-agent-transcript')?.dataset.thread==='agent-history'`);
    await assertBrowser(`mockRoute==='/local/thread-0?view=review'&&document.getElementById('native-composer').value==='父聊天未发送内容'
      &&!document.querySelector('.vcl-agent-native-detail textarea')`, '详情切换主聊天或接管其草稿');
    await evaluate(`document.querySelector('.mock-agent-transcript').focus();window.postMessage({type:'vscodex-layer/event',event:{type:'agent-state',threadId:'agent-status',turnId:'status-done',status:'completed'}},location.origin)`);
    await waitFor(`document.querySelector('.mock-agent-transcript')?.dataset.thread==='agent-history'`);
    await assertBrowser(`mockDetailRequests.length===1&&document.activeElement.classList.contains('mock-agent-transcript')`, '状态重绘丢失详情正文、焦点或重复读取');
    await evaluate(`__vscodexLayerBridge.selectAgentDetail('agent-nested')`);
    await waitFor(`document.querySelector('.mock-agent-transcript')?.dataset.thread==='agent-nested'`);
    await assertBrowser(`mockRoute==='/local/thread-0?view=review'`, '侧栏中的嵌套链接切换主聊天');
    await evaluate(`document.querySelector('[data-agent-key="detail-back"]').click()`);
    await waitFor(`document.querySelectorAll('.vcl-agent-row').length===3`);
    await evaluate(`window.mockDetailFailure=true;document.querySelector('[data-agent-key="agent-history"]').click()`);
    await waitFor(`document.querySelector('[data-agent-key="detail-fallback"]')`);
    await assertBrowser(`mockRoute==='/local/thread-0?view=review'`, '加载失败离开主聊天');
    await evaluate(`document.querySelector('[data-agent-key="detail-fallback"]').click()`);
    await waitFor(`mockRoute==='/local/agent-history'&&!document.getElementById('vcl-agent-return').hidden`);
    await evaluate(`document.getElementById('vcl-agent-back').click()`);
    await waitFor(`mockRoute==='/local/thread-0?view=review'`);
    await evaluate(`document.querySelector('.vcl-agent-trigger').click()`);
    await evaluate(`document.documentElement.dataset.theme='dark'`); await screenshot('agents-dark.png');
    await assertBrowser(`getComputedStyle(document.getElementById('vcl-agent-panel')).color==='rgb(238, 238, 238)'`, '深色主题概览文字不可读');
    await evaluate(`document.querySelector('[data-agent-key="close"]').click()`);
    await assertBrowser(`document.getElementById('vcl-agent-panel').hidden&&document.activeElement.classList.contains('vcl-agent-trigger')`, '关闭未返回入口焦点');
    await evaluate(`mockNavigate('/local/thread-8')`);
    await waitFor(`document.getElementById('vcl-agent-tools').hidden`);
    console.log('子 Agent 专项无头检查通过：完整分页、数量与本轮树、实时状态、固定侧栏与窄窗口浮层、原生路由与嵌套返回、查询参数恢复、失败保留与重试、详情保持主聊天和草稿、嵌套详情、原生失败回退、主题及关闭焦点。');
  } else if (activityOnly) {
    await evaluate(`window.projectHeading=()=>document.querySelector('[data-vcl-key="project:d:/wrk/vscodexlayer"]');
      window.emitActivity=(threadId,phase,status='idle',activeFlags=[])=>window.postMessage({type:'vscodex-layer/event',event:{type:'thread-activity',threadId,phase,status,activeFlags}},location.origin);
      window.initialListCalls=mockRequests.filter(request=>request.method==='list').length;projectHeading().click()`);
    await waitFor(`projectHeading().querySelector('.vcl-running')`);
    await assertBrowser(`projectHeading().getAttribute('aria-expanded')==='false'&&!projectHeading().querySelector('.vcl-attention')`, '折叠目录没有汇总初始运行状态');
    await evaluate(`emitActivity('thread-1','completed')`);
    await waitFor(`projectHeading().querySelector('.vcl-running')&&projectHeading().querySelector('.vcl-attention')`);
    await assertBrowser(`projectHeading().querySelectorAll('.vcl-running').length===1&&projectHeading().querySelectorAll('.vcl-attention').length===1
      &&projectHeading().title.includes('正在运行')&&projectHeading().getAttribute('aria-label').includes('需要查看')`, '运行和未读未同时汇总或缺少状态说明');
    await screenshot('navigation-activity-collapsed.png');
    await evaluate(`emitActivity('thread-0','completed')`);
    await waitFor(`!projectHeading().querySelector('.vcl-running')&&projectHeading().querySelector('.vcl-attention')`);
    await assertBrowser(`projectHeading().querySelectorAll('.vcl-attention').length===1`, '多个完成聊天产生重复蓝点');
    await evaluate(`emitActivity('thread-1','started','active')`);
    await waitFor(`projectHeading().querySelector('.vcl-running')&&projectHeading().querySelector('.vcl-attention')`);
    await assertBrowser(`projectHeading().getAttribute('aria-expanded')==='false'
      &&mockRequests.filter(request=>request.method==='list').length===initialListCalls`, '状态更新自动展开目录或触发完整分页');
    await evaluate(`projectHeading().click()`);
    await assertBrowser(`!projectHeading().querySelector('.vcl-activity')
      &&document.querySelector('[data-vcl-key="thread:thread-0"] .vcl-attention')
      &&document.querySelector('[data-vcl-key="thread:thread-1"] .vcl-running')`, '展开没有将状态显示到对应聊天行');
    await evaluate(`document.querySelector('[data-vcl-key="thread:thread-0"]').click()`);
    await waitFor(`mockRoute==='/local/thread-0'`);
    await evaluate(`projectHeading().click()`);
    await assertBrowser(`projectHeading().querySelector('.vcl-running')&&!projectHeading().querySelector('.vcl-attention')`, '查看完成聊天后目录蓝点没有清除或误清除运行圈');
    await evaluate(`emitActivity('thread-1','completed')`);
    await waitFor(`!projectHeading().querySelector('.vcl-running')&&projectHeading().querySelector('.vcl-attention')`);
    await evaluate(`projectHeading().click();document.querySelector('[data-vcl-key="thread:thread-1"]').click()`);
    await waitFor(`mockRoute==='/local/thread-1'`);
    await evaluate(`projectHeading().click()`);
    await assertBrowser(`!projectHeading().querySelector('.vcl-activity')`, '所有聊天已读后目录状态没有清除');
    await evaluate(`emitActivity('thread-2','status','active',['waitingOnApproval'])`);
    await waitFor(`projectHeading().querySelector('.vcl-attention')`);
    await assertBrowser(`!projectHeading().querySelector('.vcl-running')`, '等待审批错误汇总为进行中');
    await evaluate(`projectHeading().click();document.querySelector('[data-vcl-key="thread:thread-2"]').click()`);
    await waitFor(`mockRoute==='/local/thread-2'`);
    await evaluate(`projectHeading().click()`);
    await assertBrowser(`projectHeading().querySelector('.vcl-attention')`, '查看误清除折叠目录中的审批提醒');
    await evaluate(`window.projectReadAll=()=>document.querySelector('[data-vcl-key="read-all:d:/wrk/vscodexlayer"]');
      window.routeBeforeReadAll=mockRoute;
      emitActivity('thread-0','started','active');emitActivity('thread-0','completed');
      emitActivity('thread-1','started','active');emitActivity('thread-1','completed');
      emitActivity('thread-3','completed','systemError');
      emitActivity('thread-4','completed','active',['waitingOnUserInput']);
      emitActivity('thread-5','started','active');emitActivity('thread-8','completed')`);
    await waitFor(`projectReadAll()&&mockState.unread.includes('thread-8')`);
    for (const width of [180, 220, 250]) {
      await evaluate(`{const separator=document.querySelector('[role=separator]');
        const delta=${width}-Number(separator.getAttribute('aria-valuenow'));
        for(let i=0;i<Math.abs(delta)/10;i++)separator.dispatchEvent(new KeyboardEvent('keydown',{key:delta<0?'ArrowLeft':'ArrowRight',bubbles:true}))}`);
      await evaluate(`projectHeading().focus()`);
      await assertBrowser(`document.getElementById('vcl-navigation').getBoundingClientRect().width===${width}
        &&projectHeading().closest('.vcl-project-row').getBoundingClientRect().height===29
        &&projectHeading().querySelector('.vcl-label').getBoundingClientRect().width>0
        &&projectHeading().lastElementChild.getBoundingClientRect().right<=projectReadAll().getBoundingClientRect().left
        &&[...projectHeading().closest('.vcl-project-row').querySelectorAll('.vcl-icon-button')].every(button=>
          Math.abs(projectHeading().getBoundingClientRect().y+projectHeading().offsetHeight/2-button.getBoundingClientRect().y-button.offsetHeight/2)<=1
          &&button.getBoundingClientRect().right<=document.getElementById('vcl-navigation').getBoundingClientRect().right)`, `${width} 像素导航下项目行换行、按钮溢出或遮住项目状态`);
    }
    await evaluate(`projectHeading().focus()`);
    await assertBrowser(`getComputedStyle(projectReadAll()).opacity==='1'&&projectReadAll().getAttribute('aria-label').includes('全部标为已读')`, '键盘聚焦未显示全部已读按钮或缺少无障碍名称');
    await evaluate(`window.mockStateSaveFailure=true;projectReadAll().focus();projectReadAll().click()`);
    await waitFor(`document.querySelector('.vcl-project-notice.vcl-error button')`);
    await assertBrowser(`mockRoute===routeBeforeReadAll&&projectHeading().getAttribute('aria-expanded')==='false'
      &&projectHeading().querySelector('.vcl-running')&&projectHeading().querySelector('.vcl-attention')
      &&mockState.unread.includes('thread-1')`, '批量已读切换聊天、展开项目、清除运行或未持久化状态提前改变');
    await evaluate(`emitActivity('thread-0','started','active');emitActivity('thread-0','completed');emitActivity('thread-6','completed')`);
    await waitFor(`projectReadAll()`);
    await evaluate(`window.mockStateSaveFailure=false;document.querySelector('.vcl-project-notice button').click()`);
    await waitFor(`document.querySelector('.vcl-project-notice').textContent.includes('2 条结束提醒')`);
    await assertBrowser(`mockState.unread.includes('thread-0')&&mockState.unread.includes('thread-6')&&!mockState.unread.includes('thread-1')
      &&mockState.unread.includes('thread-3')&&mockState.unread.includes('thread-4')&&mockState.unread.includes('thread-8')`, '失败重试误清除新轮次、待处理状态或其他项目提醒');
    await evaluate(`{const search=document.getElementById('vcl-navigation').querySelector('input[type="search"]');
      search.value='VSCodexLayer 聊天 8';search.dispatchEvent(new Event('input',{bubbles:true}))}`);
    await assertBrowser(`projectReadAll()&&!document.querySelector('[data-vcl-key="thread:thread-0"]')
      &&!document.querySelector('[data-vcl-key="thread:thread-6"]')`, '搜索隐藏未读后缺少项目批量入口');
    await evaluate(`projectReadAll().focus();projectReadAll().click()`);
    await waitFor(`!mockState.unread.includes('thread-0')&&!mockState.unread.includes('thread-6')`);
    await assertBrowser(`!projectReadAll()&&document.activeElement===projectHeading()&&mockRoute===routeBeforeReadAll
      &&mockState.unread.includes('thread-8')&&mockState.unread.includes('thread-3')&&mockState.unread.includes('thread-4')`, '全部已读未覆盖搜索隐藏项、丢失焦点或误清除其他提醒');
    await evaluate(`{const search=document.getElementById('vcl-navigation').querySelector('input[type="search"]');
      search.value='';search.dispatchEvent(new Event('input',{bubbles:true}))}`);
    await assertBrowser(`projectHeading().getAttribute('aria-expanded')==='false'
      &&projectHeading().querySelector('.vcl-running')&&projectHeading().querySelector('.vcl-attention')
      &&mockRequests.filter(request=>request.method==='list').length===initialListCalls`, '批量已读改变折叠、丢失待处理状态或触发额外分页');
    await evaluate(`document.getElementById('vcl-archive').click()`);
    await waitFor(`document.querySelector('.vcl-archived-thread')&&!document.querySelector('.vcl-loading')`);
    await evaluate(`document.querySelector('.vcl-project-heading').click()`);
    await assertBrowser(`!document.querySelector('.vcl-project-heading .vcl-activity,.vcl-project-read-all')`, '普通聊天状态或全部已读操作污染归档目录');
    console.log('活动状态专项无头检查通过：折叠汇总、运行与提醒保留、项目全部已读、搜索隐藏项、键盘焦点、保存失败重试、新轮次保护、项目隔离、无额外分页和归档隔离。');
  } else if (listOnly) {
    await assertBrowser(`document.querySelector('.vcl-project-row').getBoundingClientRect().height===29
      &&document.querySelector('.vcl-thread-row').getBoundingClientRect().height===23
      &&document.querySelector('.vcl-chat-more').getBoundingClientRect().height===22`, '目录、聊天或操作按钮没有采用确认的紧凑行高');
    await assertBrowser(`document.querySelector('.vcl-heading').hidden&&document.querySelector('.vcl-header #vcl-mode')
      &&document.querySelector('.vcl-search + #vcl-add-project')`, '项目筛选或添加入口位置错误');
    await assertBrowser(`getComputedStyle(document.querySelector('.vcl-project-row')).backgroundColor==='rgba(0, 0, 0, 0)'
      &&getComputedStyle(document.querySelector('.vcl-threads')).borderInlineStartStyle==='solid'
      &&document.querySelector('.vcl-thread .vcl-label:first-child')`, '项目底色、聊天缩进或标题布局错误');
    await evaluate(`document.querySelector('[data-vcl-key="pin:d:/other/project"]').click()`);
    await waitFor(`document.querySelector('.vcl-project-pin.vcl-pinned')`);
    await assertBrowser(`(() => {
      const pinned=document.querySelector('.vcl-list .vcl-project:first-child');
      const divider=getComputedStyle(pinned.nextElementSibling,'::before');
      return pinned.querySelector('.vcl-project-pin[aria-pressed="true"]')
        &&divider.height==='1px'&&divider.marginTop==='10px'&&divider.marginBottom==='10px';
    })()`, '置顶项目与普通项目之间缺少分隔和留白');
    await assertBrowser(`document.querySelector('[data-vcl-key="thread:thread-0"] .vcl-running')
      &&getComputedStyle(document.querySelector('.vcl-running')).animationName==='vcl-spin'`, '进行中的聊天没有旋转加载圈');
    await screenshot('navigation-list-light.png');
    await evaluate(`document.documentElement.dataset.theme='dark';document.body.style.background='#181818';document.body.style.color='#eee'`);
    await assertBrowser(`getComputedStyle(document.querySelector('.vcl-project-pin.vcl-pinned svg')).transform==='none'
      &&getComputedStyle(document.querySelector('.vcl-project-pin:not(.vcl-pinned) svg')).transform!=='none'`, '图钉未区分已置顶与普通项目');
    await screenshot('navigation-list-dark.png');
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }, sessionId);
    await assertBrowser(`getComputedStyle(document.querySelector('.vcl-running')).animationName==='none'`, '减少动态效果偏好没有停用旋转');
    await evaluate(`document.getElementById('vcl-archive').click()`);
    await waitFor(`document.querySelector('.vcl-archived-thread')&&!document.querySelector('.vcl-loading')`);
    await assertBrowser(`document.querySelector('.vcl-archived-thread').getBoundingClientRect().height>=60
      &&document.querySelector('.vcl-archived-thread .vcl-thread-meta')`, '紧凑样式挤压归档日期或恢复说明');
    console.log('列表专项无头检查通过：目录 29px、聊天 23px、紧凑工具栏、置顶图钉与分隔、缩进分支、浅深主题、旋转圈、减少动态效果和归档元数据。');
  } else if (archiveOnly) {
    await evaluate(`document.querySelector('[data-vcl-key="thread:thread-0"]').click();
      window.beforeArchiveRoute=mockRoute;document.getElementById('native-composer').value='保留当前草稿';
      document.querySelector('[data-vcl-key="project:d:/other/project"]').click();
      document.querySelector('[data-vcl-key="thread:thread-20"]').focus();document.querySelector('.vcl-list').scrollTop=180;
      window.beforeArchiveScroll=document.querySelector('.vcl-list').scrollTop;
      mockHoldView='active';document.querySelector('[aria-label="刷新聊天列表"]').click();document.getElementById('vcl-archive').click()`);
    await waitFor(`document.querySelector('.vcl-count').textContent.includes('61 个已归档聊天')`);
    await assertBrowser(`mockRoute===beforeArchiveRoute&&document.getElementById('native-composer').value==='保留当前草稿'`, '进入归档切换了聊天或丢失草稿');
    await assertBrowser(`mockRequests.filter(r=>r.method==='list'&&r.params.archived).some(r=>r.params.cursor==='page-2')`, '归档列表未读取后续分页');
    await assertBrowser(`!document.querySelector('.vcl-list .vcl-new-chat,.vcl-list .vcl-project-pin,.vcl-list .vcl-activity')&&document.getElementById('vcl-add-project').hidden`, '归档视图出现活动操作或状态');
    await assertBrowser(`document.querySelector('[data-vcl-key="project:d:/wrk/vscodexlayer"]').closest('.vcl-project').querySelector('.vcl-thread').dataset.vclKey==='thread:archived-4'`, '归档未按最后更新时间排列');
    await screenshot('navigation-archived.png');
    await evaluate(`mockHoldView=null;mockHeldLists.splice(0).forEach(respond=>respond())`);
    await assertBrowser(`document.querySelector('.vcl-heading:not([hidden])')?.textContent==='已归档聊天'&&!document.querySelector('[data-vcl-key="thread:thread-0"]')`, '普通列表迟到响应覆盖了归档视图');
    await evaluate(`{const search=document.querySelector('.vcl-input');search.value='归档聊天 60';search.dispatchEvent(new Event('input'))}`);
    await assertBrowser(`document.querySelector('[data-vcl-key="thread:archived-60"]')&&document.querySelector('.vcl-count').textContent.includes('1 个已归档聊天')`, '归档标题搜索失败');
    await evaluate(`document.getElementById('vcl-archive-back').click()`);
    await assertBrowser(`document.querySelector('.vcl-list').scrollTop===beforeArchiveScroll&&document.activeElement.dataset.vclKey==='thread:thread-20'&&document.querySelector('[data-vcl-key="project:d:/other/project"]').getAttribute('aria-expanded')==='false'`, '返回普通列表丢失滚动、折叠或键盘焦点');
    await evaluate(`{const mode=document.getElementById('vcl-mode');mode.value='current';mode.dispatchEvent(new Event('change'));const search=document.querySelector('.vcl-input');search.value='设计';search.dispatchEvent(new Event('input'));document.getElementById('vcl-archive').click()}`);
    await assertBrowser(`document.getElementById('vcl-mode').value==='all'&&document.querySelector('.vcl-input').value==='归档聊天 60'`, '普通筛选污染归档或归档搜索丢失');
    await evaluate(`document.querySelector('.vcl-input').value='';document.querySelector('.vcl-input').dispatchEvent(new Event('input'));
      mockRestoreFailure=true;document.querySelector('[data-vcl-key="restore:archived-4"]').click()`);
    await waitFor(`document.querySelector('.vcl-project-notice').textContent.includes('原生恢复失败')`);
    await assertBrowser(`document.querySelector('[data-vcl-key="restore:archived-4"]')&&!document.querySelector('[data-vcl-key="restore:archived-4"]').disabled&&mockRoute===beforeArchiveRoute`, '恢复失败删除记录、无法重试或切换聊天');
    await evaluate(`mockRestoreFailure=false;mockHoldRestore=true;document.querySelector('[data-vcl-key="restore:archived-4"]').click();document.querySelector('[data-vcl-key="restore:archived-4"]').click()`);
    await waitFor(`window.finishRestore`);
    await assertBrowser(`mockRestoreCalls.filter(id=>id==='archived-4').length===2&&document.querySelector('[data-vcl-key="thread:archived-4"]').disabled`, '恢复操作重复提交或未锁定目标行');
    await evaluate(`mockHoldRestore=false;finishRestore()`);
    await waitFor(`!document.querySelector('[data-vcl-key="thread:archived-4"]')`);
    await assertBrowser(`mockRoute===beforeArchiveRoute&&document.querySelector('.vcl-project-notice [aria-label="查看已恢复的聊天"]')`, '仅恢复切换了当前聊天或遗漏查看入口');
    await evaluate(`document.querySelector('.vcl-project-notice [aria-label="查看已恢复的聊天"]').click()`);
    await waitFor(`mockRoute==='/local/archived-4'&&document.querySelector('.vcl-heading')?.hidden`);
    await assertBrowser(`document.getElementById('vcl-mode').value==='current'&&document.querySelector('.vcl-input').value==='设计'`, '查看恢复聊天丢失普通列表筛选');
    await evaluate(`document.getElementById('vcl-archive').click();mockHoldView='archived';document.querySelector('[aria-label="刷新已归档聊天"]').click()`);
    await waitFor(`mockHeldLists.length>0`);
    await evaluate(`document.querySelector('[data-vcl-key="restore:archived-3"]').click()`);
    await waitFor(`mockRestoreCalls.includes('archived-3')&&!document.querySelector('[data-vcl-key="thread:archived-3"]')`);
    await evaluate(`mockHoldView=null;mockHeldLists.splice(0).forEach(respond=>respond())`);
    await waitFor(`document.querySelector('.vcl-count').textContent.includes('59 个已归档聊天')&&!document.querySelector('.vcl-loading')`);
    await assertBrowser(`!document.querySelector('[data-vcl-key="thread:archived-3"]')`, '恢复前的迟到分页把归档条目重新加回');
    await evaluate(`mockArchiveListFailure=true;document.querySelector('[aria-label="刷新已归档聊天"]').click()`);
    await waitFor(`document.querySelector('.vcl-status').textContent.includes('归档列表读取失败')`);
    await assertBrowser(`document.querySelector('[data-vcl-key="thread:archived-2"]')`, '归档读取失败清空已有列表');
    await evaluate(`document.getElementById('vcl-archive-back').click()`);
    await assertBrowser(`!document.querySelector('.vcl-status').textContent.includes('归档列表读取失败')`, '归档读取错误污染普通视图');
    await evaluate(`mockArchiveListFailure=false;document.getElementById('vcl-archive').click()`);
    await waitFor(`!document.querySelector('.vcl-loading')&&!document.querySelector('.vcl-status').textContent`);
    await evaluate(`mockRestoreOpenError=true;document.querySelector('[data-vcl-key="thread:archived-2"]').click()`);
    await waitFor(`document.querySelector('.vcl-project-notice').textContent.includes('原生聊天加载失败')`);
    await assertBrowser(`!document.querySelector('[data-vcl-key="thread:archived-2"]')&&mockRoute==='/local/archived-4'`, '部分恢复被误报失败或加载失败仍切换聊天');
    await evaluate(`mockRestoreOpenError=false;document.querySelector('[data-vcl-key="thread:archived-1"]').click()`);
    await waitFor(`mockRoute==='/local/archived-1'&&document.querySelector('.vcl-heading')?.hidden`);
    await evaluate(`document.getElementById('vcl-archive').click();document.querySelector('[aria-label="返回原版界面"]').click()`);
    await waitFor(`document.getElementById('vcl-launcher')`);
    await evaluate(`document.getElementById('vcl-launcher').click()`);
    await waitFor(`document.querySelector('.vcl-heading')?.hidden`);
    await assertBrowser(`!document.getElementById('vcl-archive').hidden`, '重开面板没有默认返回普通聊天');
    await evaluate(`document.getElementById('vcl-archive').click()`);
    await waitFor(`!document.querySelector('.vcl-loading')`);
    await evaluate(`mockArchivedThreads=[];document.querySelector('[aria-label="刷新已归档聊天"]').click()`);
    await waitFor(`document.querySelector('.vcl-empty')?.textContent==='暂无已归档聊天'`);
    await screenshot('navigation-archive-empty.png');
    console.log('归档专项无头检查通过：完整分页、独立搜索与筛选、折叠滚动与焦点恢复、迟到响应隔离、恢复失败与重试、重复点击保护、仅恢复与恢复后查看、部分恢复、读取失败保留和空状态。');
  } else if (reasoningOnly) {
    // Native disclosure and streaming transitions run in native-reasoning.mjs.
    // Here exercise the actual stylesheet in a narrow viewport with unbroken text.
    await send('Emulation.setDeviceMetricsOverride', { width: 580, height: 800, deviceScaleFactor: 1, mobile: false }, sessionId);
    await evaluate(`const area=document.querySelector('article');area.style.padding='0';
      const summary=document.createElement('section');summary.dataset.vclReasoningSummary='true';
      const body=document.createElement('div');body.dataset.vclReasoningBody='true';
      const prose=document.createElement('p');prose.textContent='长路径/'+('abcdef0123456789'.repeat(180));
      const pre=document.createElement('pre');pre.style.whiteSpace='pre';
      const code=document.createElement('code');code.textContent='工具输出\\n'+('longtoken'.repeat(120));pre.append(code);
      body.append(prose,pre);const native=document.createElement('div');native.append(body);
      const reader=document.createElement('button');reader.className='vcl-reasoning-reader';reader.title='在主编辑区阅读实时摘要';reader.setAttribute('aria-label',reader.title);reader.textContent='↗';
      summary.append(native,reader);area.replaceChildren(summary);window.summaryBody=body;window.summaryBox=summary`);
    await assertBrowser('summaryBody.getBoundingClientRect().height>140', '摘要仍被限制在小窗口内');
    await assertBrowser('summaryBody.scrollWidth<=summaryBody.clientWidth+1', '长文本或代码撑出正文宽度');
    await assertBrowser(`getComputedStyle(summaryBody.querySelector('pre')).whiteSpace==='pre-wrap'`, '代码没有保留换行并折行');
    await assertBrowser(`getComputedStyle(summaryBody.querySelector('p')).whiteSpace==='pre-wrap'`, '正文换行没有保留');
    await assertBrowser(`getComputedStyle(summaryBody).overflowY==='visible'`, '摘要出现嵌套的纵向滚动容器');
    await assertBrowser('summaryBox.scrollWidth<=summaryBox.clientWidth+1', '阅读按钮或长内容撑出窄侧栏');
    console.log('摘要专项无头检查通过：窄侧栏、长路径、无空格长文本、代码折行、自然高度和单层纵向滚动。');
  } else if (readingOnly) {
    await send('Page.bringToFront', {}, sessionId);
    await evaluate(`document.querySelector('[data-vcl-key="thread:thread-0"]').click();
      const area=document.querySelector('article');area.className='thread-scroll-container';area.tabIndex=0;
      Object.assign(area.style,{height:'300px',flex:'none',overflow:'auto',padding:'0'});
      area.innerHTML='<div style="flex-shrink:0"><div style="height:1200px">旧消息</div><div data-vcl-reply-thread="thread-0" data-vcl-reply-item="reply" data-vcl-reply-completed="true"><div data-markdown-text-style="assistant-message" style="min-height:160px">最新完成的回复</div></div></div>';
      window.readingArea=area;window.replyBody=area.querySelector('[data-markdown-text-style]');
      window.activityEvent=(phase='completed',replyItemId='reply',status='idle',activeFlags=[])=>window.postMessage({type:'vscodex-layer/event',event:{type:'thread-activity',threadId:'thread-0',phase,replyItemId,status,activeFlags}},location.origin)`);
    const blue = `!!document.querySelector('[data-vcl-key="thread:thread-0"] .vcl-attention')`;
    const complete = async (item = 'reply', status = 'idle', flags = []) => {
      await evaluate(`activityEvent('started',${JSON.stringify(item)},'active');activityEvent('completed',${JSON.stringify(item)},${JSON.stringify(status)},${JSON.stringify(flags)})`);
      await waitFor(blue);
    };
    const settle = () => evaluate('new Promise(resolve=>setTimeout(resolve,400))');
    const gesture = async (key = null) => {
      const { x, y } = await evaluate(`(()=>{const r=readingArea.getBoundingClientRect();return{x:r.left+50,y:r.top+80}})()`);
      if (key) {
        await evaluate('readingArea.focus()');
        await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key }, sessionId);
        await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key }, sessionId);
      } else await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: 1 }, sessionId);
    };
    await complete();
    await gesture(); await settle();
    await assertBrowser(blue, '阅读旧消息误清除结束蓝点');
    await evaluate('readingArea.scrollTop=readingArea.scrollHeight');
    await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 40, y: 300, deltaX: 0, deltaY: 1 }, sessionId);
    // Cancel prior reading intent, then verify programmatic scrolling and sidebar gestures alone.
    await evaluate(`window.dispatchEvent(new Event('blur'));readingArea.scrollTop=readingArea.scrollHeight`);
    await settle(); await assertBrowser(blue, '自动滚动或导航区操作误清除蓝点');
    await gesture(); await waitFor(`!(${blue})`);
    await waitFor(`!mockState.unread.includes('thread-0')`);
    await complete();
    await evaluate(`replyBody.style.minHeight='1000px';readingArea.scrollTop=1250`);
    await gesture('ArrowDown'); await waitFor(`!(${blue})`);
    await assertBrowser('readingArea.scrollTop+readingArea.clientHeight<readingArea.scrollHeight-200', '长回复阅读被限制为必须到底部');
    await complete();
    await gesture();
    await evaluate(`activityEvent('started','new-reply','active');activityEvent('completed','new-reply')`);
    await settle(); await assertBrowser(blue, '旧阅读回调误清除新轮次蓝点');
    await gesture(); await settle(); await assertBrowser(blue, '旧回复误认作新轮次结果');
    await evaluate(`replyBody.parentElement.dataset.vclReplyItem='new-reply';replyBody.parentElement.dataset.vclReplyCompleted='false'`);
    await gesture(); await settle(); await assertBrowser(blue, '未完成的正文误清除蓝点');
    await evaluate(`replyBody.parentElement.dataset.vclReplyCompleted='true'`);
    await waitFor(`!(${blue})`);
    await complete('new-reply');
    await gesture(); await evaluate('readingArea.scrollTop=0');
    await settle(); await assertBrowser(blue, '结果闪过可视区域就被标记已读');
    await evaluate(`readingArea.scrollTop=1250;Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'})`);
    await gesture(); await settle(); await assertBrowser(blue, '隐藏面板误清除蓝点');
    await evaluate(`delete document.visibilityState;document.hasFocus=()=>false`);
    await gesture(); await settle(); await assertBrowser(blue, '无焦点面板误清除蓝点');
    await evaluate('delete document.hasFocus');
    for (const [status, flags] of [['active',['waitingOnApproval']],['active',['waitingOnUserInput']],['systemError',[]]]) {
      await evaluate(`activityEvent('status','new-reply',${JSON.stringify(status)},${JSON.stringify(flags)})`);
      await gesture(); await settle(); await assertBrowser(blue, '阅读误清除审批、输入或错误提示');
    }
    await complete('new-reply');
    await evaluate(`replyBody.style.minHeight='160px';Object.assign(readingArea.style,{display:'flex',flexDirection:'column-reverse'});readingArea.scrollTop=0`);
    await gesture(); await waitFor(`!(${blue})`);
    await complete('new-reply');
    await evaluate(`readingArea.querySelector('[data-vcl-reply-thread]').remove()`);
    await gesture(); await settle(); await assertBrowser(blue, '正文定位失败时误清除蓝点');
    console.log('阅读回执无头检查通过：当前回复、长回复、反向滚动、旧消息、自动滚动、导航区、隐藏和焦点、完成前后时序、新轮次及审批／输入／错误提示。');
  } else {
  await assertBrowser(`mockRequests.filter(r=>r.method==='list').length===2`, '没有读取完整分页');
  await assertBrowser(`document.querySelectorAll('.vcl-project-heading').length===3`, '同名项目被错误合并');
  await assertBrowser(`document.querySelectorAll('#vcl-navigation img').length===0`, '聊天标题被当成 HTML 执行');
  await assertBrowser(`document.getElementById('root')===nativeRoot && document.getElementById('native-composer').value==='未发送的草稿' && nativeApi.getState().draft==='未发送的草稿'`, '官方根节点或草稿被改写');
  await assertBrowser(`!document.querySelector('[aria-current="page"]') && getComputedStyle(document.querySelector('[data-vcl-home-history]')).display==='none'`, '空白页仍显示重复历史列表或选中聊天');
  await send('Emulation.setDeviceMetricsOverride', { width: 480, height: 800, deviceScaleFactor: 1, mobile: false }, sessionId);
  await waitFor(`document.getElementById('vcl-navigation').classList.contains('vcl-collapsed')`);
  await send('Emulation.setDeviceMetricsOverride', { width: 1100, height: 800, deviceScaleFactor: 1, mobile: false }, sessionId);
  await waitFor(`!document.getElementById('vcl-navigation').classList.contains('vcl-collapsed')`);
  await evaluate(`document.getElementById('native-composer').value='中文草稿\\n第二行 @文件 /命令';document.getElementById('native-composer').dispatchEvent(new Event('input'));document.querySelector('[data-vcl-key="thread:thread-8"]').click()`);
  await waitFor(`mockRoute==='/local/thread-8'`);
  await assertBrowser(`getComputedStyle(document.querySelector('[data-vcl-chat-back]')).display==='none'`, '聊天顶部返回键仍显示');
  await assertBrowser(`document.getElementById('native-composer').value==='历史聊天自己的草稿'`, '新聊天草稿串入历史聊天');
  await evaluate(`mockNewChat()`);
  await waitFor(`mockRoute==='/'`);
  await assertBrowser(`document.getElementById('native-composer').value==='中文草稿\\n第二行 @文件 /命令' && mockSubmissions===0 && mockThreads.length===63`, '切回空白页草稿丢失或提前创建了聊天');
  await evaluate(`mockSubmit(false);document.querySelector('[aria-label="刷新聊天列表"]').click()`);
  await waitFor(`!document.querySelector('[aria-label="刷新聊天列表"]').disabled`);
  await assertBrowser(`document.getElementById('native-composer').value==='中文草稿\\n第二行 @文件 /命令'`, '失败或刷新丢失草稿');
  await evaluate(`document.getElementById('native-composer').value='未发送的草稿';document.getElementById('native-composer').dispatchEvent(new Event('input'))`);
  await evaluate(`document.getElementById('native-composer').focus()`);
  await toggleShortcut();
  await waitFor(`mockState.collapsed===true`);
  await assertBrowser(`document.getElementById('vcl-navigation').classList.contains('vcl-collapsed') && document.activeElement.id==='native-composer' && document.getElementById('native-composer').value==='未发送的草稿'`, '快捷键没有折叠导航或改变输入框草稿／焦点');
  await assertBrowser(`window.dispatchEvent(new KeyboardEvent('keydown',{key:'/',code:'Slash',altKey:true,repeat:true,cancelable:true}))===false && document.getElementById('vcl-navigation').classList.contains('vcl-collapsed')`, '长按快捷键反复切换');
  await toggleShortcut();
  await waitFor(`mockState.collapsed===false`);
  await assertBrowser(`!document.getElementById('vcl-navigation').classList.contains('vcl-collapsed') && document.getElementById('native-composer').value==='未发送的草稿'`, '快捷键没有展开导航或写入斜杠');
  await assertBrowser(`window.dispatchEvent(new KeyboardEvent('keydown',{key:'/',code:'Slash',altKey:true,ctrlKey:true,cancelable:true})) && window.dispatchEvent(new KeyboardEvent('keydown',{key:'/',code:'Slash',altKey:true,isComposing:true,cancelable:true})) && !document.getElementById('vcl-navigation').classList.contains('vcl-collapsed')`, '快捷键拦截其他组合键或中文输入法');
  await evaluate(`document.querySelector('.vcl-input').focus()`);
  await toggleShortcut();
  await assertBrowser(`document.activeElement.id==='vcl-toggle'`, '折叠后焦点留在隐藏的导航控件');
  await toggleShortcut();
  await screenshot('navigation-light.png');
  await evaluate(`window.originalRows=[...document.querySelectorAll('.vcl-thread')].map(node=>node.dataset.vclKey);window.originalGroups=[...document.querySelectorAll('.vcl-project-heading')].map(node=>node.dataset.vclKey);document.querySelector('[data-vcl-key="thread:thread-8"]').focus({preventScroll:true});document.querySelector('.vcl-list').scrollTop=80;window.originalScroll=document.querySelector('.vcl-list').scrollTop;mockThreads.find(thread=>thread.id==='thread-10').updatedAt=999999;document.querySelector('[aria-label="刷新聊天列表"]').click()`);
  await waitFor(`!document.querySelector('[aria-label="刷新聊天列表"]').disabled`);
  await assertBrowser(`JSON.stringify([...document.querySelectorAll('.vcl-thread')].map(node=>node.dataset.vclKey))===JSON.stringify(originalRows)&&JSON.stringify([...document.querySelectorAll('.vcl-project-heading')].map(node=>node.dataset.vclKey))===JSON.stringify(originalGroups)&&document.querySelector('.vcl-list').scrollTop===originalScroll&&document.activeElement.dataset.vclKey==='thread:thread-8'`, '最近活动刷新改变聊天／项目顺序、滚动位置或焦点');
  await evaluate(`document.querySelector('[data-vcl-key="thread:thread-8"]').click()`);
  await waitFor(`document.querySelector('[data-vcl-key="thread:thread-8"]')?.getAttribute('aria-current')==='page'`);
  await evaluate(`const select=document.getElementById('vcl-mode');select.value='current';select.dispatchEvent(new Event('change'))`);
  await assertBrowser(`document.querySelectorAll('.vcl-project-heading').length===1 && document.querySelectorAll('.vcl-thread').length===8`, '当前项目筛选错误');
  await evaluate(`const input=document.querySelector('.vcl-input');input.value='检查';input.dispatchEvent(new Event('input'))`);
  await assertBrowser(`document.querySelectorAll('.vcl-thread').length===1`, '聊天搜索错误');
  await evaluate(`document.querySelector('.vcl-input').value='';document.querySelector('.vcl-input').dispatchEvent(new Event('input'));document.querySelector('[data-vcl-key="thread:thread-0"]').click()`);
  await waitFor(`document.querySelector('[data-vcl-key="thread:thread-0"]')?.getAttribute('aria-current')==='page'`);
  await evaluate(`window.postMessage({type:'vscodex-layer/event',event:{type:'thread-activity',threadId:'thread-0',phase:'completed',status:'idle',activeFlags:[]}},location.origin)`);
  await waitFor(`document.querySelector('[data-vcl-key="thread:thread-0"] .vcl-attention')`);
  await assertBrowser(`document.querySelector('[data-vcl-key="thread:thread-0"]').getAttribute('aria-label').includes('本轮已结束') && getComputedStyle(document.querySelector('.vcl-attention')).backgroundColor==='rgb(55, 148, 255)'`, '当前聊天结束没有蓝点或状态说明');
  await evaluate(`document.querySelector('.vcl-project-heading').click();document.querySelector('[aria-label="刷新聊天列表"]').click()`);
  await waitFor(`!document.querySelector('[aria-label="刷新聊天列表"]').disabled`);
  await assertBrowser(`document.querySelectorAll('.vcl-thread').length===0`, '项目折叠失败');
  await assertBrowser(`document.querySelector('.vcl-project-heading .vcl-attention')`, '折叠项目丢失提醒');
  await evaluate(`document.querySelector('.vcl-project-heading').click();document.querySelector('[role=separator]').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))`);
  await waitFor(`mockState.width===260 && mockState.mode==='current'`);
  await assertBrowser(`mockState.unread.includes('thread-0') && document.querySelector('[data-vcl-key="thread:thread-0"] .vcl-attention')`, '刷新丢失结束提示或未保存未读状态');
  await evaluate(`document.querySelector('[data-vcl-key="thread:thread-0"]').click()`);
  await assertBrowser(`!document.querySelector('[data-vcl-key="thread:thread-0"] .vcl-attention')`, '点击当前聊天没有清除结束提示');
  await evaluate(`window.postMessage({type:'vscodex-layer/event',event:{type:'thread-activity',threadId:'thread-0',phase:'status',status:'active',activeFlags:['waitingOnApproval']}},location.origin)`);
  await waitFor(`document.querySelector('[data-vcl-key="thread:thread-0"] .vcl-attention')`);
  await evaluate(`document.querySelector('[data-vcl-key="thread:thread-0"]').click()`);
  await assertBrowser(`document.querySelector('[data-vcl-key="thread:thread-0"]').getAttribute('aria-label').includes('等待审批') && document.querySelector('[data-vcl-key="thread:thread-0"] .vcl-attention')`, '查看误清除尚未处理的审批提醒');
  await evaluate(`window.postMessage({type:'vscodex-layer/event',event:{type:'thread-activity',threadId:'thread-0',phase:'started',status:'active',activeFlags:[]}},location.origin)`);
  await waitFor(`!document.querySelector('[data-vcl-key="thread:thread-0"] .vcl-attention')`);
  await screenshot('navigation-current.png');
  await evaluate(`document.documentElement.dataset.theme='dark';document.body.style.background='#181818';document.body.style.color='#eee'`);
  await screenshot('navigation-dark.png');
  await evaluate(`document.querySelector('[aria-label="返回原版界面"]').click()`);
  await waitFor(`!document.body.classList.contains('vcl-enabled') && document.getElementById('vcl-launcher')`);
  await assertBrowser(`mockState.disabled && document.getElementById('root')===nativeRoot && getComputedStyle(document.querySelector('[data-vcl-chat-back]')).display!=='none'`, '返回原版时状态或返回键错误');
  await evaluate(`mockNewChat()`);
  await assertBrowser(`document.getElementById('native-composer').value==='未发送的草稿' && getComputedStyle(document.querySelector('[data-vcl-home-history]')).display!=='none'`, '返回原版未恢复首页列表或草稿');
  await evaluate(`window.mockKeyEvents=0;window.addEventListener('keydown',()=>{mockKeyEvents++})`);
  await toggleShortcut();
  await assertBrowser(`mockKeyEvents===2 && !document.body.classList.contains('vcl-enabled')`, '导航关闭后仍拦截快捷键');
  await evaluate(`document.getElementById('vcl-launcher').click()`);
  await waitFor(`document.body.classList.contains('vcl-enabled') && document.querySelector('.vcl-count')?.textContent.includes('8 个聊天')`);
  await assertBrowser(`!mockState.disabled`, '重新启用失败');
  await evaluate(`mockSubmit(true)`);
  await waitFor(`document.querySelector('[data-vcl-key="thread:sent-thread"]')?.getAttribute('aria-current')==='page'`);
  await evaluate(`mockNewChat()`);
  await waitFor(`mockRoute==='/'`);
  await assertBrowser(`document.getElementById('native-composer').value==='' && mockSubmissions===1 && mockThreads.length===64`, '发送后草稿复活或聊天重复创建');
  await evaluate(`document.getElementById('vcl-mode').value='all';document.getElementById('vcl-mode').dispatchEvent(new Event('change'));expandAllProjects()`);
  await assertBrowser(`document.querySelectorAll('.vcl-new-chat').length===3 && document.querySelectorAll('.vcl-project-heading .vcl-new-chat').length===0`, '项目新建按钮缺失或嵌入折叠按钮');
  await evaluate(`document.querySelector('[data-vcl-key="project:d:/other/project"]').click();document.querySelector('[data-vcl-key="new:d:/other/project"]').click()`);
  await waitFor(`new URL(mockRoute,location.origin).searchParams.get('vclProjectCwd')==='D:/Other/Project' && !document.querySelector('.vcl-new-chat').disabled`);
  await assertBrowser(`getComputedStyle(document.querySelector('[data-vcl-chat-back]')).display==='none'`, '项目新聊天页顶部返回键仍显示');
  await assertBrowser(`document.querySelector('[data-vcl-key="project:d:/other/project"]').getAttribute('aria-expanded')==='false' && document.querySelector('.vcl-project-context').title==='D:/Other/Project' && mockThreads.length===64 && mockSubmissions===1`, '新建操作折叠项目、绑定错误目录或提前创建聊天');
  await evaluate(`document.getElementById('native-composer').value='其他项目的草稿';document.getElementById('native-composer').dispatchEvent(new Event('input'));document.querySelector('[data-vcl-key="new:d:/wrk/vscodexlayer"]').click()`);
  await waitFor(`new URL(mockRoute,location.origin).searchParams.get('vclProjectCwd')==='D:/WRK/VSCodexLayer'`);
  await assertBrowser(`document.getElementById('native-composer').value===''`, '其他项目草稿串入当前项目');
  await evaluate(`document.getElementById('native-composer').value='当前项目的草稿';document.getElementById('native-composer').dispatchEvent(new Event('input'));document.querySelector('[data-vcl-key="new:d:/other/project"]').click()`);
  await waitFor(`new URL(mockRoute,location.origin).searchParams.get('vclProjectCwd')==='D:/Other/Project'`);
  await assertBrowser(`document.getElementById('native-composer').value==='其他项目的草稿'`, '跨项目切回后草稿丢失');
  await evaluate(`document.querySelector('[data-vcl-key="thread:thread-8"]').click()`);
  await waitFor(`mockRoute==='/local/thread-8'`);
  await evaluate(`mockNewChat()`);
  await waitFor(`new URL(mockRoute,location.origin).searchParams.get('vclProjectCwd')==='D:/Other/Project'`);
  await assertBrowser(`document.getElementById('native-composer').value==='其他项目的草稿'`, '普通新聊天没有返回上次的项目草稿');
  await evaluate(`mockUnavailable.add('D:/WRK/Project');document.querySelector('[data-vcl-key="new:d:/wrk/project"]').click()`);
  await waitFor(`document.querySelector('.vcl-status').classList.contains('vcl-error') && !document.querySelector('.vcl-new-chat').disabled`);
  await assertBrowser(`new URL(mockRoute,location.origin).searchParams.get('vclProjectCwd')==='D:/Other/Project' && document.getElementById('native-composer').value==='其他项目的草稿'`, '失效项目新建后回退或覆盖草稿');
  await evaluate(`mockUnavailable.add('D:/Other/Project')`);
  await assertBrowser(`(async()=>{try{await mockSubmit(true);return false}catch(error){return mockSubmissions===1&&mockThreads.length===64&&document.getElementById('native-composer').value==='其他项目的草稿'}})()`, '首次发送未拒绝失效目录或丢失草稿');
  await evaluate(`mockUnavailable.clear();mockSubmit(true)`);
  await waitFor(`document.querySelector('[data-vcl-key="thread:sent-thread-2"]')?.getAttribute('aria-current')==='page'`);
  await assertBrowser(`mockThreads[0].cwd==='D:/Other/Project' && document.querySelector('[data-vcl-key="thread:sent-thread-2"]').closest('.vcl-project').querySelector('[data-vcl-key="project:d:/other/project"]')`, '新聊天创建到了当前窗口目录或错误项目分组');
  await evaluate(`mockNewChat()`);
  await waitFor(`new URL(mockRoute,location.origin).searchParams.get('vclProjectCwd')==='D:/Other/Project'`);
  await assertBrowser(`document.getElementById('native-composer').value===''`, '发送后项目草稿没有清理');
  await evaluate(`document.querySelector('[data-vcl-key="new:d:/wrk/vscodexlayer"]').click()`);
  await waitFor(`new URL(mockRoute,location.origin).searchParams.get('vclProjectCwd')==='D:/WRK/VSCodexLayer'`);
  await assertBrowser(`document.getElementById('native-composer').value==='当前项目的草稿'`, '发送其他项目后当前项目草稿被清理');
  await evaluate(`mockThreads.push({id:'unclassified',title:'未分类聊天',cwd:null});document.querySelector('[aria-label="刷新聊天列表"]').click()`);
  await waitFor(`document.querySelector('[data-vcl-key="new:"]')?.disabled`);
  await assertBrowser(`document.getElementById('vcl-mode').value==='all'
    && Number(getComputedStyle(document.querySelector('[data-vcl-key="pin:d:/other/project"]')).opacity)>0
    && document.querySelector('[data-vcl-key="pin:d:/other/project"]').getAttribute('aria-label')==='置顶项目'`, '全部项目的图钉在未置顶时不可见或缺少说明');
  await evaluate(`document.querySelector('[data-vcl-key="pin:d:/other/project"]').click()`);
  await waitFor(`mockState.pinnedProjects?.length===1`);
  await assertBrowser(`document.querySelector('.vcl-project-heading').dataset.vclKey==='project:d:/other/project'
    && document.querySelector('[data-vcl-key="pin:d:/other/project"]').getAttribute('aria-pressed')==='true'
    && new URL(mockRoute,location.origin).searchParams.get('vclProjectCwd')==='D:/WRK/VSCodexLayer'`, '置顶未生效或切换右侧聊天');
  await evaluate(`window.openPinMenu=key=>document.querySelector('[data-vcl-key="project:'+key+'"]').dispatchEvent(new KeyboardEvent('keydown',{key:'F10',shiftKey:true,bubbles:true,cancelable:true}));
    openPinMenu('d:/wrk/project')`);
  await assertBrowser(`document.querySelector('[data-action="pin-project"]').textContent==='置顶项目'`, '项目菜单缺少置顶入口');
  await evaluate(`document.querySelector('[data-action="pin-project"]').click()`);
  await waitFor(`mockState.pinnedProjects?.length===2`);
  await assertBrowser(`[...document.querySelectorAll('.vcl-project-heading')].slice(0,2).map(n=>n.dataset.vclKey).join('|')==='project:d:/other/project|project:d:/wrk/project'`, '新置顶项目扰乱已有顺序');
  await evaluate(`document.querySelector('[aria-label="返回原版界面"]').click()`);
  await waitFor(`document.getElementById('vcl-launcher')`);
  await evaluate(`document.getElementById('vcl-launcher').click()`);
  await waitFor(`document.querySelector('[data-vcl-key="pin:d:/other/project"]')?.getAttribute('aria-pressed')==='true'`);
  await waitFor(`!document.querySelector('[aria-label="刷新聊天列表"]').disabled`);
  await evaluate(`expandAllProjects()`);
  await evaluate(`mockThreads=mockThreads.filter(t=>t.cwd!=='D:/Other/Project');document.querySelector('[aria-label="刷新聊天列表"]').click()`);
  await waitFor(`document.querySelector('[data-vcl-key="project:d:/other/project"] .vcl-group-count')?.textContent==='0'`);
  await assertBrowser(`document.querySelector('[data-vcl-key="project:d:/other/project"]') && document.querySelector('[data-vcl-key="new:d:/other/project"]') && document.querySelector('[data-vcl-key="project:d:/other/project"] .vcl-group-count').textContent==='0'`, '置顶空项目丢失');
  await evaluate(`openPinMenu('d:/wrk/project')`);
  await assertBrowser(`document.querySelector('[data-action="pin-project"]').textContent==='取消置顶项目'`, '项目重新打开后菜单未显示取消置顶');
  await evaluate(`document.querySelector('[data-action="pin-project"]').click();document.querySelector('[data-vcl-key="pin:d:/other/project"]').click()`);
  await waitFor(`mockState.pinnedProjects?.length===0`);
  await assertBrowser(`document.querySelector('.vcl-project-heading').dataset.vclKey==='project:d:/wrk/vscodexlayer' && !document.querySelector('[data-vcl-key="pin:"]')`, '取消置顶未恢复排序或未分类可置顶');
  await evaluate(`document.querySelector('[data-vcl-key="thread:thread-0"]').click()`);
  await waitFor(`mockRoute==='/local/thread-0'`);
  await evaluate(`window.postMessage({type:'vscodex-layer/event',event:{type:'thread-activity',threadId:'thread-8',phase:'completed',status:'idle'}},location.origin)`);
  await waitFor(`document.querySelector('[data-vcl-key="thread:thread-8"] .vcl-attention')`);
  await evaluate(`document.querySelector('[data-vcl-key="more:thread-8"]').click()`);
  await waitFor(`document.querySelector('.mock-native-menu')`);
  await assertBrowser(`mockRoute==='/local/thread-0' && document.querySelector('[data-vcl-key="thread:thread-8"] .vcl-attention')`, '打开其他聊天菜单切换聊天或清除蓝点');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' }, sessionId);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' }, sessionId);
  await waitFor(`!document.querySelector('.mock-native-menu') && document.activeElement.dataset.vclKey==='more:thread-8'`);
  await evaluate(`document.querySelector('[data-vcl-key="more:thread-8"]').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:innerWidth-2,clientY:innerHeight-2}))`);
  await waitFor(`document.querySelector('.mock-native-menu')`);
  await assertBrowser(`(()=>{const r=document.querySelector('.mock-native-menu').getBoundingClientRect();return r.right<=innerWidth&&r.bottom<=innerHeight})()`, '菜单越过视口边界');
  await evaluate(`document.querySelector('[data-action="rename-thread"]').click()`);
  await waitFor(`document.querySelector('[data-vcl-key="thread:thread-8"] .vcl-label').textContent==='重命名后的聊天'`);
  await assertBrowser(`mockRoute==='/local/thread-0' && mockActionCalls.at(-1).threadId==='thread-8'`, '重命名错误聊天或切换右侧');
  await evaluate(`document.querySelector('[data-vcl-key="more:thread-8"]').click()`);
  await waitFor(`document.querySelector('.mock-native-menu')`);
  await evaluate(`document.querySelector('[aria-label="刷新聊天列表"]').click()`);
  await waitFor(`!document.querySelector('[aria-label="刷新聊天列表"]').disabled`);
  await evaluate(`document.querySelector('[data-action="copy-working-directory"]').click()`);
  await assertBrowser(`mockActionCalls.at(-1).threadId==='thread-8' && mockRoute==='/local/thread-0'`, '刷新后菜单操作对象改变');
  await evaluate(`mockArchiveFailure=true;document.querySelector('[data-vcl-key="more:thread-8"]').click()`);
  await waitFor(`document.querySelector('.mock-native-menu')`);
  await evaluate(`document.querySelector('[data-action="archive-thread"]').click()`);
  await assertBrowser(`document.querySelector('[data-vcl-key="thread:thread-8"]') && mockRoute==='/local/thread-0' && document.getElementById('native-title').textContent==='归档失败'`, '归档失败仍删除聊天或改变右侧');
  await evaluate(`mockArchiveFailure=false;document.querySelector('[data-vcl-key="more:thread-8"]').click()`);
  await waitFor(`document.querySelector('.mock-native-menu')`);
  await evaluate(`document.querySelector('[data-action="archive-thread"]').click()`);
  await waitFor(`!document.querySelector('[data-vcl-key="thread:thread-8"]')`);
  await assertBrowser(`mockRoute==='/local/thread-0'`, '归档其他聊天切换了当前聊天');
  await evaluate(`document.querySelector('[data-vcl-key="more:thread-0"]').focus()`);
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, sessionId);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, sessionId);
  await waitFor(`document.querySelector('.mock-native-menu')`);
  await evaluate(`document.querySelector('[data-action="archive-thread"]').click()`);
  await waitFor(`new URL(mockRoute,location.origin).searchParams.get('vclProjectCwd')==='D:/WRK/VSCodexLayer'`);
  await assertBrowser(`document.getElementById('native-composer').value==='当前项目的草稿' && !document.querySelector('[data-vcl-key="thread:thread-0"]')`, '归档当前聊天未返回草稿或丢失草稿');
  await evaluate(`window.beforeProjectRoute=mockRoute;window.beforeProjectThreads=mockThreads.length;const mode=document.getElementById('vcl-mode');mode.value='current';mode.dispatchEvent(new Event('change'));const search=document.querySelector('.vcl-input');search.value='不匹配';search.dispatchEvent(new Event('input'));document.getElementById('vcl-add-project').click();document.getElementById('vcl-project-path').value='relative';document.querySelectorAll('.vcl-form-actions button')[1].click()`);
  await waitFor(`document.getElementById('vcl-project-error').textContent.includes('无法访问')`);
  await assertBrowser(`!document.getElementById('vcl-project-form').hidden&&document.getElementById('vcl-project-path').value==='relative'&&mockRegistry.projects.length===0&&mockRoute===beforeProjectRoute`, '无效目录被添加或输入／当前聊天丢失');
  await evaluate(`document.querySelector('[aria-label="选择文件夹"]').click()`);
  await waitFor(`!document.querySelector('[aria-label="选择文件夹"]').disabled`);
  await assertBrowser(`document.getElementById('vcl-project-path').value==='relative'&&mockRegistry.projects.length===0`, '取消目录选择清除了输入或登记项目');
  await evaluate(`mockPickedFolder='D:/Manual/Project';document.querySelector('[aria-label="选择文件夹"]').click()`);
  await waitFor(`document.getElementById('vcl-project-path').value==='D:/Manual/Project'&&!document.querySelector('[aria-label="选择文件夹"]').disabled`);
  await evaluate(`mockSaveFailure=true;document.querySelectorAll('.vcl-form-actions button')[1].click()`);
  await waitFor(`document.getElementById('vcl-project-error').textContent==='保存失败'`);
  await assertBrowser(`document.getElementById('vcl-project-path').value==='D:/Manual/Project'&&mockRegistry.projects.length===0`, '保存失败仍登记项目或清除了路径');
  await evaluate(`mockSaveFailure=false;document.querySelectorAll('.vcl-form-actions button')[1].click()`);
  await waitFor(`document.getElementById('vcl-project-form').hidden&&document.querySelector('[data-vcl-key="project:d:/manual/project"]')`);
  await assertBrowser(`document.getElementById('vcl-mode').value==='all'&&document.querySelector('.vcl-input').value===''&&document.querySelector('[data-vcl-key="project:d:/manual/project"]').closest('.vcl-project').querySelector('.vcl-empty-project')&&mockRoute===beforeProjectRoute&&mockThreads.length===beforeProjectThreads`, '仅添加未显示空项目、未解除筛选或改变了聊天');
  await evaluate(`document.getElementById('vcl-add-project').click();document.getElementById('vcl-project-path').value='D:/Manual/Project';document.querySelectorAll('.vcl-form-actions button')[1].click()`);
  await waitFor(`document.getElementById('vcl-project-form').hidden`);
  await assertBrowser(`mockRegistry.projects.length===1&&document.querySelectorAll('[data-vcl-key="project:d:/manual/project"]').length===1`, '重复添加产生多个项目');
  await evaluate(`document.querySelector('[data-vcl-key="project:d:/manual/project"]').dispatchEvent(new KeyboardEvent('keydown',{key:'F10',shiftKey:true,bubbles:true,cancelable:true}))`);
  await waitFor(`document.querySelector('.vcl-project-menu')`);
  await evaluate(`document.querySelector('.vcl-project-menu [data-action="copy-project-path"]').click()`);
  await waitFor(`mockCopiedPath==='D:/Manual/Project'`);
  await evaluate(`document.querySelector('[data-vcl-key="project:d:/manual/project"]').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:innerWidth-2,clientY:innerHeight-2}))`);
  await assertBrowser(`(()=>{const rect=document.querySelector('.vcl-project-menu').getBoundingClientRect();return rect.right<=innerWidth&&rect.bottom<=innerHeight})()`, '项目菜单越过视口边界');
  await evaluate(`document.querySelector('.vcl-project-menu [data-action="remove-project"]').click()`);
  await waitFor(`!document.querySelector('[data-vcl-key="project:d:/manual/project"]')`);
  await assertBrowser(`mockThreads.length===beforeProjectThreads&&mockRegistry.projects.length===0&&mockRoute===beforeProjectRoute`, '移除空项目影响聊天或当前路由');
  await evaluate(`document.getElementById('vcl-add-project').click();document.getElementById('vcl-project-path').value='D:/Else/Project';mockCannotOpen=true;document.querySelector('.vcl-primary').click()`);
  await waitFor(`document.querySelector('.vcl-project-notice').textContent.includes('项目已添加，打开聊天失败')`);
  await assertBrowser(`document.querySelector('[data-vcl-key="project:d:/else/project"]')&&mockRoute===beforeProjectRoute&&mockThreads.length===beforeProjectThreads`, '打开草稿失败丢失已添加项目或创建聊天');
  await evaluate(`mockCannotOpen=false;document.querySelector('[data-vcl-key="new:d:/else/project"]').click()`);
  await waitFor(`new URL(mockRoute,location.origin).searchParams.get('vclProjectCwd')==='D:/Else/Project'`);
  await assertBrowser(`mockThreads.length===beforeProjectThreads&&document.getElementById('native-composer').value===''`, '打开新项目草稿提前创建了聊天');
  await evaluate(`mockDelayIndex=true;mockHoldView='active';document.querySelector('[aria-label="刷新聊天列表"]').click()`);
  await waitFor(`mockHeldLists.length===1`);
  for (let index = 3; index <= 5; index += 1) {
    await evaluate(`document.getElementById('native-composer').value='项目独立聊天 ${index}';document.getElementById('native-composer').dispatchEvent(new Event('input'));mockSubmit(true)`);
    await waitFor(`document.querySelector('[data-vcl-key="thread:sent-thread-${index}"]')?.getAttribute('aria-current')==='page'`);
    if (index < 5) {
      await evaluate(`mockNewChat()`);
      await waitFor(`new URL(mockRoute,location.origin).searchParams.get('vclProjectCwd')==='D:/Else/Project'`);
    }
  }
  await assertBrowser(`JSON.stringify([...document.querySelector('[data-vcl-key="project:d:/else/project"]').closest('.vcl-project').querySelectorAll('.vcl-thread')].map(node=>node.dataset.vclKey))===JSON.stringify(['thread:sent-thread-5','thread:sent-thread-4','thread:sent-thread-3'])`, '新项目连续聊天没有按创建时间从新到旧排列');
  await assertBrowser(`mockUnindexed.length===3&&!mockThreads.some(thread=>thread.id==='sent-thread-3')`, '创建测试没有模拟后台收录延迟');
  await evaluate(`mockHeldLists.shift()();mockHoldView=null`);
  await waitFor(`!document.querySelector('[aria-label="刷新聊天列表"]').disabled`);
  await assertBrowser(`['3','4','5'].every(id=>document.querySelector('[data-vcl-key="thread:sent-thread-'+id+'"]'))`, '迟到分页抹除了连续新建的聊天');
  await evaluate(`window.postMessage({type:'vscodex-layer/event',event:{type:'threads-changed',method:'thread/name/updated',threadId:'sent-thread-3',title:'延迟生成的聊天标题'}},location.origin)`);
  await waitFor(`document.querySelector('[data-vcl-key="thread:sent-thread-3"] .vcl-label').textContent==='延迟生成的聊天标题'`);
  await assertBrowser(`!mockThreads.some(thread=>thread.id==='sent-thread-3')`, '标题更新检查提前收录了新聊天');
  await evaluate(`mockUnindexed.find(thread=>thread.id==='sent-thread-3').title='延迟生成的聊天标题';mockThreads.unshift(...mockUnindexed);mockUnindexed=[];mockDelayIndex=false;document.querySelector('[aria-label="刷新聊天列表"]').click()`);
  await waitFor(`!document.querySelector('[aria-label="刷新聊天列表"]').disabled`);
  await assertBrowser(`document.querySelector('[data-vcl-key="project:d:/else/project"]').closest('.vcl-project').querySelectorAll('.vcl-thread').length===3`, '后台收录后产生重复聊天');
  for (let index = 3; index <= 5; index += 1) {
    await evaluate(`document.querySelector('[data-vcl-key="thread:sent-thread-${index}"]').click()`);
    await waitFor(`mockRoute==='/local/sent-thread-${index}'`);
  }
  await evaluate(`document.querySelector('[data-vcl-key="project:d:/else/project"]').dispatchEvent(new KeyboardEvent('keydown',{key:'F10',shiftKey:true,bubbles:true,cancelable:true}));document.querySelector('.vcl-project-menu [data-action="remove-project"]').click()`);
  await waitFor(`mockRegistry.projects.length===0`);
  await assertBrowser(`document.querySelector('[data-vcl-key="project:d:/else/project"]')&&mockRoute==='/local/sent-thread-5'&&document.querySelector('.vcl-project-notice').textContent.includes('仍有聊天')`, '移除登记删除历史分组或改变当前聊天');
  await evaluate(`document.getElementById('vcl-add-project').click();document.getElementById('vcl-project-path').value='D:/Persist/Empty';document.querySelectorAll('.vcl-form-actions button')[1].click()`);
  await waitFor(`document.getElementById('vcl-project-form').hidden&&mockRegistry.projects.length===1`);
  await evaluate(`document.querySelector('[aria-label="返回原版界面"]').click()`);
  await waitFor(`document.getElementById('vcl-launcher')`);
  await evaluate(`document.getElementById('vcl-launcher').click()`);
  await waitFor(`document.querySelector('[data-vcl-key="project:d:/persist/empty"]')`);
  await assertBrowser(`document.querySelector('[data-vcl-key="project:d:/persist/empty"]').closest('.vcl-project').querySelector('.vcl-empty-project')&&mockRoute==='/local/sent-thread-5'`, '重开导航丢失空项目或改变聊天');
  await evaluate(`window.postMessage({type:'vscodex-layer/event',event:{type:'projects-changed',revision:mockRegistry.revision-1,projects:[]}},location.origin)`);
  await assertBrowser(`document.querySelector('[data-vcl-key="project:d:/persist/empty"]')`, '迟到的项目列表事件覆盖新登记');
  await evaluate(`document.getElementById('vcl-add-project').click();document.getElementById('vcl-project-path').focus()`);
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }, sessionId);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }, sessionId);
  await assertBrowser(`document.getElementById('vcl-project-form').hidden&&document.activeElement.id==='vcl-add-project'`, 'Esc 未取消表单或未恢复焦点');
  await screenshot('navigation-project-new-chat.png');
  await send('Emulation.setDeviceMetricsOverride', { width: 480, height: 800, deviceScaleFactor: 1, mobile: false }, sessionId);
  await waitFor(`!document.getElementById('vcl-navigation').classList.contains('vcl-collapsed')`);
  await toggleShortcut();
  await waitFor(`document.getElementById('vcl-navigation')?.classList.contains('vcl-collapsed')`);
  await screenshot('navigation-narrow.png');
  console.log('无头界面检查通过：固定排序与滚动焦点、目录选择与取消、添加／重复／保存失败／打开失败、移除记录、连续新建与空项目重开保留，以及置顶、原生菜单、导航、提醒、搜索与草稿隔离。');
  console.log(`模拟界面截图：${output}`);
  }
} finally {
  if (socket?.readyState === WebSocket.OPEN) {
    try { await send('Browser.close'); } catch { /* Browser may close before acknowledging. */ }
    socket.close();
  }
  for (let attempt = 0; !closed && attempt < 50; attempt += 1) await pause(100);
  if (!closed) browser.kill();
  for (const request of pending.values()) clearTimeout(request.timer);
  server.close();
  await fs.rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
