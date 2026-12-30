'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function fixture(){
 const listeners={},requests=[],nodes=[];let balance=1000,pendingOnce=false,attendanceClaimed=false;
 const createElement=tag=>{
  const data={},attrs={};
  const el={tag,children:[],className:'',textContent:'',setAttribute(k,v){attrs[String(k)]=String(v);},getAttribute(k){return attrs[String(k)]??null;},append(...items){this.children.push(...items);},remove(){this.removed=true;},showModal(){this.open=true;},close(){this.open=false;},focus(){}};
  Object.defineProperty(el,'dataset',{get:()=>data,enumerable:true,configurable:true});
  nodes.push(el);return el;
 };
 const root={GAME_LANG:'ko',archerlabAccount:{ready:Promise.resolve(),user:null},addEventListener:(name,fn)=>listeners[name]=fn};
 const document={documentElement:{lang:'ko'},createElement,head:createElement('head'),body:createElement('body'),querySelectorAll:()=>[],querySelector:()=>null};
 const makeWallet=()=>({owner:root.archerlabAccount.user?'al:member':'gu:browser',kind:root.archerlabAccount.user?'account':'guest',balance,price:10,movePrice:10,dailyEarned:40,dailyLimit:root.archerlabAccount.user?1000:300,dailyRemaining:root.archerlabAccount.user?960:260,roomFreeLimit:30,roomFreeRemaining:18,resetAt:'2026-11-27T00:00:00+09:00',attendanceClaimed,attendanceAmount:root.archerlabAccount.user?200:100});
 const fetch=async(url,init={})=>{
  const u=new URL(url),body=JSON.parse(init.body||'{}');requests.push({path:u.pathname,body,headers:new Headers(init.headers),signal:init.signal});
  if(u.pathname==='/api/status')return Response.json({user:root.archerlabAccount.user,csrf:'csrf'});
  if(u.pathname==='/api/session/start')return Response.json({request:'request',state:'state'});
  if(u.pathname==='/api/sso')return Response.json({code:'code'});
  if(u.pathname==='/api/session')return Response.json({user_id:body.guest?'gu:browser':'al:member',token:body.guest?'guest-token':'member-token',expires_at:Date.now()+3600000});
  if(u.pathname==='/api/credits')return Response.json(makeWallet());
  if(u.pathname==='/api/credits/attendance'){attendanceClaimed=true;const amt=root.archerlabAccount.user?200:100;balance+=amt;return Response.json({amount:amt,wallet:makeWallet()});}
  if(u.pathname==='/api/credits/cancel')return Response.json({ok:true});
  if(u.pathname==='/api/credits/chat'){
   if(pendingOnce){pendingOnce=false;return Response.json({error:'CREDIT_PENDING'},{status:409});}
   balance-=10;return Response.json({choices:[{message:{content:'Hello'}}]});
  }throw new Error(url);
 };
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../assets/js/gallery-credits.js'),'utf8'),{window:root,document,fetch,Headers,Response,Request,ReadableStream,AbortController,AbortSignal,DOMException,Intl,Date,setTimeout,clearTimeout,console});
 return {api:root.CupidGalleryCredits,root,listeners,requests,nodes,body:document.body,setBalance:value=>balance=value,setPending:()=>pendingOnce=true};
}
test('gallery preflight blocks insufficient funds and keeps the draft outside the request path',async()=>{
 const f=fixture();assert.equal(await f.api.beforeSend(),true);f.setBalance(0);assert.equal(await f.api.beforeSend(),false);
 assert.equal(f.requests.filter(r=>r.path==='/api/credits/chat').length,0);assert.ok(f.nodes.some(n=>n.tag==='dialog'&&n.open));
});
test('gallery transport keeps turn/cache lineage across pending retries and sends verified credentials',async()=>{
 const f=fixture();f.setPending();const body=JSON.stringify({turnId:'gallery_turn_001',messages:[{role:'user',content:'Hi'}],cacheKey:'cupid-gft:ctx:ko:nurse:s123'});
 const response=await f.api.chatFetch('ignored',{method:'POST',headers:{'x-app-type':'cupid','x-request-type':'character','x-cache-key':'cupid-gft:ctx:ko:nurse:s123'},body});await response.text();
 const requests=f.requests.filter(r=>r.path==='/api/credits/chat');assert.equal(requests.length,2);
 assert.deepEqual(requests[0].body,requests[1].body);assert.equal(requests[0].headers.get('authorization'),'Bearer guest-token');assert.equal(requests[0].headers.get('x-cache-key'),'cupid-gft:ctx:ko:nurse:s123');
});
test('account changes replace wallet identity instead of billing the previous account',async()=>{
 const f=fixture();await f.api.refresh();assert.equal(f.api.wallet.owner,'gu:browser');
 f.root.archerlabAccount.user={id:'member'};f.listeners['archerlab:session']();await f.api.refresh();assert.equal(f.api.wallet.owner,'al:member');
 const response=await f.api.chatFetch('ignored',{method:'POST',body:JSON.stringify({turnId:'account_turn_001'})});await response.text();
 assert.equal(f.requests.find(r=>r.path==='/api/credits/chat').headers.get('authorization'),'Bearer member-token');
});
test('an identity change during prompt preparation cannot charge the newly signed-in account',async()=>{
 const f=fixture();await f.api.beforeSend();const epoch=f.api.capture();f.root.archerlabAccount.user={id:'member'};f.listeners['archerlab:session']();
 await assert.rejects(f.api.chatFetch('ignored',{method:'POST',body:JSON.stringify({turnId:'old_draft_001'})},epoch),e=>e.name==='AbortError');
 assert.equal(f.requests.filter(r=>r.path==='/api/credits/chat').length,0);
});
test('chat-logs outbox attaches viewerIdentityProof from HaremLogIdentity and preserves queued subject across account switch',async()=>{
 const f=fixture();
 assert.equal(f.root.HaremLogIdentity.capture(),'guest');
 assert.equal(await f.root.HaremLogIdentity.proofFor('guest'),'guest-token');
 const source=fs.readFileSync(path.join(__dirname,'../assets/js/modules/config.js'),'utf8');
 const storage=new Map(),logRequests=[];
 const context=vm.createContext({
  window:{CupidStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},HaremLogIdentity:f.root.HaremLogIdentity,archerlabAccount:f.root.archerlabAccount},
  navigator:{onLine:true},API_ENDPOINT:'https://logs.test/',Date,console:{warn(){}},AbortController,Blob,setTimeout,clearTimeout,
  getCupidAppId:()=>'cupid',logCupidError(){},
  fetch:async(url,init)=>{const body=JSON.parse(init.body);logRequests.push({url,body});return new Response('{"ok":true}');}
 });
 vm.runInContext(source.slice(source.indexOf('const CUPID_CHAT_LOG_QUEUE_KEY'),source.indexOf('async function saveCupidChatLog(')),context);
 vm.runInContext("enqueueCupidChatLog({appId:'cupid',clientMsgId:'u1',role:'user',content:'hello'});enqueueCupidChatLog({appId:'cupid',clientMsgId:'a1',role:'assistant',content:'hi'});",context);
 await vm.runInContext('flushCupidChatLogQueue()',context);
 assert.equal(logRequests.length,2);
 assert.equal(logRequests[0].body.viewerIdentityProof,'guest-token');
 assert.equal(logRequests[0].body.viewerIdentitySubject,undefined);
 assert.equal(logRequests[1].body.viewerIdentityProof,'guest-token');
 context.navigator.onLine=false;
 vm.runInContext("enqueueCupidChatLog({appId:'cupid',clientMsgId:'u2',role:'user',content:'queued as guest'});enqueueCupidChatLog({appId:'cupid',clientMsgId:'a2',role:'assistant',content:'queued assistant as guest'});",context);
 f.root.archerlabAccount.user={id:'member'};f.listeners['archerlab:session']();
 vm.runInContext("enqueueCupidChatLog({appId:'cupid',clientMsgId:'u2',role:'user',content:'queued as guest updated'});enqueueCupidChatLog({appId:'cupid',clientMsgId:'u3',role:'user',content:'sent as member'});",context);
 context.navigator.onLine=true;
 await vm.runInContext('flushCupidChatLogQueue()',context);
 const u2=logRequests.find(r=>r.body.clientMsgId==='u2');
 const a2=logRequests.find(r=>r.body.clientMsgId==='a2');
 const u3=logRequests.find(r=>r.body.clientMsgId==='u3');
 assert.equal(u2.body.viewerIdentityProof,undefined);
 assert.equal(a2.body.viewerIdentityProof,undefined);
 assert.equal(u3.body.viewerIdentityProof,'member-token');
});
test('gallery modal renders full 8-locale Harem parity with attendance check-in, progress bar, guest bonus, and renewed notice copy',async()=>{
 const flatten=el=>[el.textContent||'',...(el.children||[]).map(flatten)].join('\n');
 for(const lang of ['ko','en','ja','es','fr','de','pt', 'zh', 'zh-tw']){
  const f=fixture();f.root.GAME_LANG=lang;await f.api.refresh();f.api.open();
  const dlg=f.nodes.find(n=>n.tag==='dialog'&&String(n.className).includes('cupid-gallery-credit-dialog'));
  assert.ok(dlg&&dlg.open,`${lang}: gallery dialog opens`);
  const txt=flatten(dlg);
  assert.ok(txt.includes('40')&&txt.includes('300'),`${lang}: public-room progress bar shown`);
  assert.ok(txt.includes('700'),`${lang}: guest +700 login bonus card shown`);
  assert.ok(!/\{\w+\}/.test(txt)&&!txt.includes('undefined'),`${lang}: no unfilled placeholders`);
  if(lang!=='ko')assert.ok(!/[\uAC00-\uD7AF]/.test(txt),`${lang}: no Hangul in non-ko modal`);
 }
 const ko=fixture();await ko.api.refresh();ko.api.open();
 const koDlg=ko.nodes.find(n=>n.tag==='dialog'&&String(n.className).includes('cupid-gallery-credit-dialog'));
 assert.equal(koDlg.dataset.insufficient,'false');
 assert.throws(()=>{'use strict';koDlg.dataset={};},TypeError);
 const attBtn=ko.nodes.find(n=>n.dataset&&n.dataset.attendance==='true');
 await attBtn.onclick();
 const confirmBtn=ko.nodes.find(n=>n.tag==='button'&&n.textContent==='확인');
 assert.ok(confirmBtn,'attendance confirmation button rendered');
 await confirmBtn.onclick();
 assert.equal(ko.api.wallet.balance,1100);
 assert.equal(ko.api.wallet.attendanceClaimed,true);
});

test('gallery-credits triggers 5-turn guest login nudge across all 9 locales without Hangul leaks and restores account cloud state',async()=>{
 const source=fs.readFileSync(path.join(__dirname,'../assets/js/gallery-credits.js'),'utf8');
 const flatten=el=>[el?.textContent||'',...(el?.children||[]).map(flatten)].join(' ').trim();
 const createEnv=(lang,signedIn=false)=>{
  const storage=new Map();
  const CupidStorage={getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>storage.set(String(k),String(v)),removeItem:k=>storage.delete(k)};
  const nodes=[];let cloudPosted=[];let remoteCloud={exists:false,app:'cupid',scope:'shared',updatedAt:0,state:null};
  const createElement=tag=>{
   const el={tag,children:[],className:'',textContent:'',attrs:{},dataset:{},removed:false,
    setAttribute(k,v){this.attrs[String(k)]=String(v);},getAttribute(k){return this.attrs[String(k)]??null;},
    append(...items){this.children.push(...items);},
    remove(){this.removed=true;const i=document.body.children.indexOf(this);if(i>=0)document.body.children.splice(i,1);},
    showModal(){this.open=true;},close(){this.open=false;},focus(){}};
   nodes.push(el);return el;
  };
  const document={documentElement:{lang},referrer:'',createElement,head:createElement('head'),body:createElement('body'),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}};
  const listeners={};
  const root={GAME_LANG:lang,CupidStorage,archerlabAccount:{ready:Promise.resolve(),user:signedIn?{id:'cupid_u1'}:null,loginUrl:r=>'https://account.archerlab.dev/?return='+encodeURIComponent(r||'')},addEventListener:(n,fn)=>{listeners[n]=fn;},location:{href:'https://cupid.archerlab.dev/gallery.html',assign(){}}};
  const fetch=async(url,init={})=>{
   const u=new URL(url);
   if(u.pathname==='/api/session'){const body=JSON.parse(init.body||'{}');return Response.json({user_id:body.guest?'gu:browser':'al:cupid_u1',token:body.guest?'gtok':'mtok',expires_at:Date.now()+3600000});}
   if(u.pathname==='/api/status')return Response.json({user:root.archerlabAccount.user,csrf:'csrf'});
   if(u.pathname==='/api/session/start')return Response.json({request:'r',state:'s'});
   if(u.pathname==='/api/sso')return Response.json({code:'c'});
   if(u.pathname==='/api/credits')return Response.json({owner:root.archerlabAccount.user?'al:cupid_u1':'gu:browser',kind:root.archerlabAccount.user?'account':'guest',balance:root.archerlabAccount.user?1000:300,price:10,movePrice:10,dailyEarned:0,dailyLimit:300,dailyRemaining:300,roomFreeLimit:30,roomFreeRemaining:30,resetAt:'2026-12-08T00:00:00+09:00',attendanceClaimed:false,attendanceAmount:100});
   if(u.pathname==='/api/me/cloud-state'){
    if((init.method||'GET').toUpperCase()==='POST'){const payload=JSON.parse(init.body||'{}');cloudPosted.push(payload);remoteCloud={exists:true,app:'cupid',scope:'shared',updatedAt:Date.now(),state:payload.state};return Response.json({ok:true});}
    return Response.json(remoteCloud);
   }
   throw new Error(url);
  };
  vm.runInNewContext(source,{window:root,document,fetch,Headers,Response,Request,ReadableStream,AbortController,AbortSignal,DOMException,Intl,Date,TextEncoder,setTimeout,clearTimeout,console});
  return {api:root.CupidGalleryCredits,root,document,storage,cloudPosted,setRemoteCloud:st=>{remoteCloud={exists:true,app:'cupid',scope:'shared',updatedAt:Date.now(),state:st};}};
 };
 for(const lang of ['ko','en','ja','es','fr','de','pt','zh','zh-tw']){
  const f=createEnv(lang,false);await f.api.refresh();
  for(let i=0;i<4;i++)assert.equal(f.api.noteGuestTurn(),false);
  assert.equal(f.api.noteGuestTurn(),true);
  const nudge=f.document.body.children.find(n=>String(n.className).includes('cupid-login-nudge'));
  assert.ok(nudge,`${lang}: cupid gallery nudge shows at 5 turns`);
  const txt=flatten(nudge);
  assert.ok(txt.includes('700'),`${lang}: mentions +700`);
  if(lang!=='ko')assert.ok(!/[\uAC00-\uD7AF]/.test(txt),`${lang}: no Hangul leaked into ${txt}`);
 }
 const fMem=createEnv('ko',true);
 const sealedGallery=JSON.stringify({version:3,affinitySeal:'deadbeef',affinitySealVersion:2,characters:{Seoyeon:{unlocked:true,maxAffinity:100}},cg:{cg1:{unlocked:true}},endings:{},bgm:{}});
 fMem.setRemoteCloud({v:1,updatedAt:Date.now(),memory:{Seoyeon:[{role:'user',content:'서연아',timestamp:100},{role:'assistant',content:'왜 불러.',timestamp:200}]},galleryRaw:sealedGallery});
 await fMem.api.refresh();
 await new Promise(r=>setTimeout(r,20));
 assert.equal(JSON.parse(fMem.storage.get('cupid_freetalk_memory')).Seoyeon.length,2);
 assert.equal(fMem.storage.get('cupid_gallery'),sealedGallery);

 // Regression: window.gallery UI reload, CupidMedia.syncFromProgressObject, empty bgm.intro default not uploading, and missing AbortSignal.timeout
 const emptyDefaultGallery=JSON.stringify({version:3,characters:{},cg:{},endings:{},bgm:{intro:{unlocked:true}}});
 const fGallery=createEnv('ko',true);
 delete fGallery.root.AbortSignal;
 let progressLoaded=0,mediaSynced=0,migrated=0,rendered=0;
 fGallery.storage.set('cupid_gallery',emptyDefaultGallery);
 const remoteData={version:3,characters:{Seoyeon:{unlocked:true,maxAffinity:60}},cg:{},endings:{},bgm:{intro:{unlocked:true}}};
 fGallery.root.gallery={
  progress:{data:remoteData,load(){progressLoaded++;}},
  ui:{renderCharacters(){rendered++;},renderCG(){rendered++;},renderEndings(){rendered++;},renderMusic(){rendered++;}}
 };
 fGallery.root.CupidMedia={syncFromProgressObject(){mediaSynced++;},migrateFromLocalGallery(){migrated++;}};
 fGallery.setRemoteCloud({v:1,updatedAt:Date.now(),memory:{},galleryRaw:JSON.stringify(remoteData)});
 await fGallery.api.syncCloudState({force:true});
 await new Promise(r=>setTimeout(r,20));
 assert.equal(progressLoaded,1);
 assert.equal(mediaSynced,1);
 assert.equal(migrated,1);
 assert.equal(rendered,4);
 assert.equal(typeof fGallery.api.scheduleCloudSave,'function');

 // Empty bgm.intro default with empty remote does not POST spurious cloud upload
 const fEmptyUpload=createEnv('ko',true);
 fEmptyUpload.storage.set('cupid_gallery',emptyDefaultGallery);
 await fEmptyUpload.api.syncCloudState({force:true});
 assert.equal(fEmptyUpload.cloudPosted.length,0);

 // Regression: newer remote cupid_save replaces older local cupid_save and enables #continue-btn on title screen
 const fSave=createEnv('ko',true);
 const continueBtn={disabled:true,style:{opacity:'0.5',cursor:'default'}};
 fSave.document.querySelector=(sel)=>sel==='#continue-btn'?continueBtn:null;
 fSave.storage.set('cupid_save',JSON.stringify({currentSceneId:'day1_1',savedAt:1000,gameState:{}}));
 const newerSave=JSON.stringify({currentSceneId:'day3_2',savedAt:9000,gameState:{}});
 fSave.setRemoteCloud({v:1,updatedAt:Date.now(),memory:{},saveRaw:newerSave});
 await fSave.api.syncCloudState({force:true});
 assert.equal(fSave.storage.get('cupid_save'),newerSave);
 assert.equal(continueBtn.disabled,false);
 assert.equal(continueBtn.style.opacity,'1');

 // Regression: first-greeting & summary helper requests do not increment guest login nudge
 const fHelperChat=fixture();await fHelperChat.api.refresh();
 for(let i=0;i<6;i++){
  await (await fHelperChat.api.chatFetch('ignored',{method:'POST',headers:{'x-request-type':i%2===0?'first-greeting':'summary'},body:JSON.stringify({turnId:'fh_'+i})})).text();
 }
 assert.equal(fHelperChat.nodes.some(n=>String(n.className).includes('cupid-login-nudge')),false);

 // Regression: modules/config.js guards AbortSignal.timeout for Safari 15 compatibility
 const cfgSrc=fs.readFileSync(path.join(__dirname,'../assets/js/modules/config.js'),'utf8');
 const rawTimeouts=cfgSrc.match(/AbortSignal\.timeout\(/g)||[];
 const guardedTimeouts=cfgSrc.match(/typeof AbortSignal\.timeout\s*===\s*'function'\s*\?\s*AbortSignal\.timeout\(/g)||[];
 assert.equal(rawTimeouts.length,guardedTimeouts.length,'all AbortSignal.timeout calls in modules/config.js must be runtime-guarded');
});

function attendanceFixture({ claimed=false, balance=300, amount=100, owner='gu:browser', kind='guest', fetchOverride=null }={}){
 const nodes=[];
 const body={children:[],append(...items){for(const n of items){if(n&&typeof n==='object'){n.parent=body;this.children.push(n);}}}};
 const all=()=>{const out=[];const walk=n=>{for(const c of n.children||[]){out.push(c);walk(c);}};walk(body);return out;};
 const matchesSingle=(n,sel)=>{
  if(sel==='#gallery-freetalk-overlay.active')return n.id==='gallery-freetalk-overlay'&&Boolean(n.className&&String(n.className).split(/\s+/).includes('active'));
  if(sel.startsWith('.'))return String(n.className||'').split(/\s+/).includes(sel.slice(1));
  return false;
 };
 const matches=(n,sel)=>sel.split(',').map(s=>s.trim()).filter(Boolean).some(s=>matchesSingle(n,s));
 const createElement=tag=>{
  const data={},attrs={};
  const walkChildren=(rootEl)=>{const list=[];const walk=n=>{for(const c of n.children||[]){list.push(c);walk(c);}};walk(rootEl);return list;};
  const el={tag,children:[],className:'',textContent:'',open:false,hidden:false,isConnected:true,
   get firstChild(){return this.children[0]||null;},
   setAttribute(k,v){attrs[String(k)]=String(v);},getAttribute(k){return attrs[String(k)]??null;},
   append(...items){for(const n of items){if(n&&typeof n==='object'){n.parent=this;this.children.push(n);}}},
   insertBefore(nodeToInsert,ref){const idx=ref?this.children.indexOf(ref):-1;nodeToInsert.parent=this;if(idx>=0)this.children.splice(idx,0,nodeToInsert);else this.children.push(nodeToInsert);return nodeToInsert;},
   querySelector(sel){return walkChildren(this).find(n=>matches(n,sel))||null;},
   querySelectorAll(sel){return walkChildren(this).filter(n=>matches(n,sel));},
   remove(){this.removed=true;body.children=body.children.filter(c=>c!==this);},
   showModal(){this.open=true;},close(){this.open=false;},focus(){},
   addEventListener(type,fn){(this._listeners||={})[type]=fn;},
   click(){if(this._listeners&&typeof this._listeners.click==='function')this._listeners.click();}};
  Object.defineProperty(el,'dataset',{get:()=>data,enumerable:true,configurable:true});
  nodes.push(el);return el;
 };
 const errors=[],calls=[];
 let walletClaimed=claimed,curBalance=balance;
 const makeWallet=()=>({owner,kind,balance:curBalance,price:10,movePrice:10,day:'2026-12-18',dailyEarned:0,dailyLimit:kind==='account'?1000:300,dailyRemaining:kind==='account'?1000:300,roomFreeLimit:20,roomFreeRemaining:20,resetAt:'2026-12-19T00:00:00+09:00',attendanceClaimed:walletClaimed,attendanceAccountClaimed:walletClaimed,attendanceAmount:amount});
 const document={documentElement:{lang:'ko'},createElement,head:createElement('head'),body,querySelectorAll:sel=>all().filter(n=>matches(n,sel)),querySelector:sel=>all().find(n=>matches(n,sel))||null,addEventListener(){}};
 const root={GAME_LANG:'ko',archerlabAccount:{ready:Promise.resolve(),user:kind==='account'?{id:owner.replace(/^al:/,'')}:null},logCupidError:(err,ctx)=>errors.push({err,ctx}),addEventListener(){},location:{href:'https://cupid.archerlab.dev/gallery.html'}};
 const fetch=async(url,init={})=>{
  const u=new URL(url);calls.push(u.pathname);
  if(fetchOverride)return fetchOverride(u.pathname,init);
  if(u.pathname==='/api/session')return Response.json({user_id:owner,token:'tok',expires_at:Date.now()+3600000});
  if(u.pathname==='/api/status')return Response.json({user:root.archerlabAccount.user,csrf:'csrf'});
  if(u.pathname==='/api/session/start')return Response.json({request:'r',state:'s'});
  if(u.pathname==='/api/sso')return Response.json({code:'c'});
  if(u.pathname==='/api/credits')return Response.json(makeWallet());
  if(u.pathname==='/api/credits/attendance'){walletClaimed=true;curBalance+=amount;return Response.json({amount,wallet:makeWallet()});}
  throw new Error(url);
 };
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../assets/js/gallery-credits.js'),'utf8'),{window:root,document,fetch,Headers,Response,Request,ReadableStream,AbortController,AbortSignal,DOMException,Intl,Date,setTimeout,clearTimeout,console});
 return {api:root.CupidGalleryCredits,document,body,nodes,errors,calls,root};
}

test('gallery freetalk promptAttendance opens once when mounted and unclaimed, claims via backend, and blocks repeats',async()=>{
 const f=attendanceFixture({claimed:false,balance:300,amount:100});
 const host=f.document.createElement('div');
 f.document.body.append(host);
 f.api.mount(host);
 assert.equal(await f.api.promptAttendance(),true);
 const dlgs=f.document.querySelectorAll('.harem-attendance-dialog');
 assert.equal(dlgs.length,1);assert.equal(dlgs[0].open,true);
 const confirmBtn=dlgs[0].children.find(n=>n.tag==='button');
 await confirmBtn.onclick();
 assert.equal(f.api.wallet.balance,400);
 assert.equal(f.api.wallet.attendanceClaimed,true);
 assert.equal(await f.api.promptAttendance(),false,'must not prompt again on same owner/day');
 assert.equal(f.document.querySelectorAll('.harem-attendance-dialog').length,0);
});

test('gallery freetalk promptAttendance does not open when already claimed in harem or chatbot',async()=>{
 const f=attendanceFixture({claimed:true});
 const host=f.document.createElement('div');
 f.document.body.append(host);
 f.api.mount(host);
 assert.equal(await f.api.promptAttendance(),false);
 assert.equal(f.document.querySelector('.harem-attendance-dialog'),null);
});

test('gallery freetalk promptAttendance aborts silently if overlay is unmounted before check finishes',async()=>{
 let releaseCredits;
 const f=attendanceFixture({
  claimed:false,
  fetchOverride:async(p)=>{
   if(p==='/api/session')return Response.json({user_id:'gu:browser',token:'tok',expires_at:Date.now()+3600000});
   if(p==='/api/credits'){await new Promise(r=>{releaseCredits=r;});return Response.json({owner:'gu:browser',kind:'guest',balance:300,price:10,day:'2026-12-18',attendanceClaimed:false,attendanceAmount:100});}
   throw new Error(p);
  }
 });
 const host=f.document.createElement('div');
 f.document.body.append(host);
 f.api.mount(host);
 const pending=f.api.promptAttendance();
 await new Promise(r=>setTimeout(r,15));
 f.api.unmount();
 host.remove();
 releaseCredits();
 assert.equal(await pending,false);
 assert.equal(f.document.querySelector('.harem-attendance-dialog'),null);
});

test('gallery freetalk promptAttendance suppresses transient network failures without error logs',async()=>{
 const f=attendanceFixture({
  fetchOverride:async()=>{throw new TypeError('Failed to fetch');}
 });
 const host=f.document.createElement('div');
 f.document.body.append(host);
 f.api.mount(host);
 assert.equal(await f.api.promptAttendance(),false);
 assert.equal(f.errors.length,0);
 assert.equal(f.document.querySelector('.harem-attendance-dialog'),null);
});

test('gallery-freetalk.js triggers promptAttendance on open, guards focus against open dialogs, and unmounts on close',()=>{
 const gftSrc=fs.readFileSync(path.join(__dirname,'../assets/js/gallery-freetalk.js'),'utf8');
 assert.match(gftSrc,/CupidGalleryCredits\.promptAttendance\(\)/);
 assert.match(gftSrc,/document\.querySelector\(['"]dialog\[open\]['"]\)/);
 assert.match(gftSrc,/CupidGalleryCredits\.unmount\(\)/);
});

test('CupidGalleryCredits.mount places .cupid-gallery-balance inside .gft-topbar before account slot and falls back on plain host',()=>{
 const f=attendanceFixture({claimed:true});
 const overlay=f.document.createElement('div');
 const topbar=f.document.createElement('div');
 topbar.className='gft-topbar';
 const accountSlot=f.document.createElement('span');
 accountSlot.setAttribute('data-archerlab-account-slot','overlay');
 topbar.append(accountSlot);
 overlay.append(topbar);
 f.document.body.append(overlay);
 f.api.mount(overlay);
 assert.equal(topbar.children.length,2);
 assert.equal(topbar.children[0].className,'cupid-gallery-balance');
 assert.equal(topbar.children[1],accountSlot);
 const standalone=f.document.createElement('div');
 f.api.mount(standalone);
 assert.equal(standalone.children.length,1);
 assert.equal(standalone.children[0].className,'cupid-gallery-balance');
});

test('2026-12-18 D1 stat-delta audit: mergeCupidUnsealedGallery preserves negative and dropped currentAffinity',async()=>{
 const source=fs.readFileSync(path.join(__dirname,'../assets/js/gallery-credits.js'),'utf8');
 const storage=new Map();
 const CupidStorage={getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>storage.set(String(k),String(v)),removeItem:k=>storage.delete(k)};
 let remoteCloud=null;
 const root={GAME_LANG:'ko',CupidStorage,archerlabAccount:{ready:Promise.resolve(),user:{id:'u1'}},addEventListener(){},location:{href:'https://cupid.archerlab.dev/gallery.html'}};
 const document={documentElement:{lang:'ko'},referrer:'',createElement:()=>({dataset:{},style:{},setAttribute(){},append(){}}),head:{append(){}},body:{append(){}},querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){}};
 const fetch=async(url,init={})=>{
  const u=new URL(url);
  if(u.pathname==='/api/session')return Response.json({user_id:'al:u1',token:'t',expires_at:Date.now()+3600000});
  if(u.pathname==='/api/status')return Response.json({user:root.archerlabAccount.user,csrf:'c'});
  if(u.pathname==='/api/credits')return Response.json({owner:'al:u1',kind:'account',balance:1000,price:10,movePrice:10,dailyEarned:0,dailyLimit:1000,dailyRemaining:1000});
  if(u.pathname==='/api/me/cloud-state')return (init.method||'GET').toUpperCase()==='POST'?Response.json({ok:true}):Response.json(remoteCloud);
  throw new Error(url);
 };
 vm.runInNewContext(source,{window:root,document,fetch,Headers,Response,Request,ReadableStream,AbortController,AbortSignal,DOMException,Intl,Date,TextEncoder,setTimeout,clearTimeout,console});
 // Local has dropped currentAffinity (80 -> 20 with higher freeTalkCount=10) and negative (-40 with freeTalkCount=8)
 storage.set('cupid_gallery',JSON.stringify({version:3,characters:{
  seyoun:{unlocked:true,maxAffinity:80,currentAffinity:20,freeTalkCount:10},
  yuna:{unlocked:true,maxAffinity:10,currentAffinity:-40,freeTalkCount:8}
 }}));
 remoteCloud={exists:true,app:'cupid',scope:'shared',updatedAt:Date.now(),state:{v:1,updatedAt:Date.now(),memory:{},galleryRaw:JSON.stringify({version:3,characters:{
  seyoun:{unlocked:true,maxAffinity:80,currentAffinity:75,freeTalkCount:5},
  yuna:{unlocked:true,maxAffinity:10,currentAffinity:0,freeTalkCount:3}
 }})}};
 await root.CupidGalleryCredits.syncCloudState({force:true});
 const merged=JSON.parse(storage.get('cupid_gallery'));
 assert.equal(merged.characters.seyoun.currentAffinity,20,'dropped currentAffinity on newer freeTalkCount must not revert to 75');
 assert.equal(merged.characters.yuna.currentAffinity,-40,'negative currentAffinity must not be reset to 0 by Math.max');
});

test('Cupid gallery-credits.js excludes retired Blind Spot/standing terms across all 9 locales and avoids Harem UI artwork',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../assets/js/gallery-credits.js'),'utf8');
 const retired=/사각지대|Blind Spot|死角|Punto Ciego|Angle Mort|Toter Winkel|Ponto Cego|서열|집착|\bstanding\b|\bobsession\b|序列|執着|执着|執著|jerarquía|obsesión|\bposição\b|obsessão|地位|Besessenheit/i;
 assert.doesNotMatch(source,retired,'cupid gallery-credits.js must not mention retired Blind Spot or standing/obsession');
 assert.doesNotMatch(source,/harem\.archerlab\.dev\/assets\/images\/ui|rose-velvet/i,'cupid gallery-credits.js must not load Harem UI artwork');
});
