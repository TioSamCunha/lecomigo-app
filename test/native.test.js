const {JSDOM,VirtualConsole}=require('jsdom');const path=require('path');
const mode=process.argv[2]||'android';const file='file://'+path.resolve(__dirname,'../web/index.html');
const ERRS=[],LOG=[],CALLS=[];const vc=new VirtualConsole();
vc.on('jsdomError',e=>ERRS.push(String(e&&(e.stack||e.message)||e)));vc.on('error',e=>ERRS.push('console.error '+e));vc.on('log',m=>LOG.push(m));
const listeners={};
const impl={
 SpeechRecognition:{available:()=>({available:true}),checkPermissions:()=>({speechRecognition:'prompt'}),requestPermissions:()=>({speechRecognition:'granted'}),
   start:o=>{CALLS.push(['sr.start',o.language,o.partialResults]);setTimeout(()=>emit('SpeechRecognition','listeningState',{status:'started'}),10);return{}},
   stop:()=>{CALLS.push(['sr.stop']);return{}},isListening:()=>({listening:true})},
 TextToSpeech:{speak:o=>{CALLS.push(['tts',o.text,o.lang]);return{}},stop:()=>({})},
 Filesystem:{writeFile:o=>{CALLS.push(['fs',o.path,o.directory,o.data.length]);return{uri:'file:///cache/'+o.path}}},
 Share:{share:o=>{CALLS.push(['share',o.files]);return{}}}};
function emit(pl,ev,data){(listeners[pl+':'+ev]||[]).forEach(cb=>cb(data))}
const hdr=Object.entries(impl).map(([n,m])=>({name:n,methods:[...Object.keys(m).map(k=>({name:k,rtype:'promise'})),{name:'addListener',rtype:'callback'},{name:'removeListener',rtype:'promise'}]}));
const dom=new JSDOM(require('fs').readFileSync(path.resolve(__dirname,'../web/index.html'),'utf8'),{url:file,runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}));
  w.HTMLElement.prototype.scrollIntoView=function(){};w.requestAnimationFrame=w.requestAnimationFrame||(f=>setTimeout(()=>f(Date.now()),16));
  if(mode!=='web'){if(mode==='android')w.androidBridge={postMessage(){}};else w.webkit={messageHandlers:{bridge:{postMessage(){}}}};
   w.Capacitor={PluginHeaders:hdr,
    nativePromise:(p,m,o)=>{try{return Promise.resolve(impl[p][m](o||{}))}catch(e){return Promise.reject(e)}},
    nativeCallback:(p,m,o,cb)=>{if(m==='addListener'){(listeners[p+':'+o.eventName]=listeners[p+':'+o.eventName]||[]).push(cb);return Promise.resolve('cb1')}return Promise.resolve()}};}}});
const w=dom.window,d=w.document,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const click=sel=>{const e=d.querySelector(sel);if(!e)throw new Error('sem '+sel+' em '+d.querySelector('main,#app')?.textContent.slice(0,200));e.click();return e};
(async()=>{
 await sleep(1500);
 console.log('modo',mode,'claude?',!!w.claude,'manifest',!!d.querySelector('link[rel=manifest]'),'sw script', /serviceWorker/.test(d.body.innerHTML));
 click('[data-act=pick]');await sleep(300);
 click('[data-act=jogar]');await sleep(400);
 click('[data-act=gpause]');await sleep(500);
 const word=()=>{const e=d.querySelector('#card .word')||d.querySelector('.word');return e&&e.textContent.trim()};
 const w1=word();console.log('palavra',w1);
 const mic=d.querySelector('#app [data-act=mic]')||d.querySelector('[data-act=mic]');console.log('mic visível',!!mic,mic&&mic.getAttribute('aria-label'),mic&&mic.className);
 if(mic){mic.click();await sleep(400);
   emit('SpeechRecognition','partialResults',{matches:[w1]});await sleep(2500);
   console.log('fb',(d.querySelector('#fb')||{}).textContent,'palavra agora',word());
   emit('SpeechRecognition','listeningState',{status:'stopped'});await sleep(1200);
 }
 const ou=d.querySelector('[data-act=ouvir]');if(ou){ou.click();await sleep(300)}
 click('[data-act=sair]');await sleep(300);const ex=d.querySelector('[data-act=pexp]');console.log('botão exportar?',!!ex);
 try{const dl=await w.claude.use('downloads');await dl.save({filename:'ana.lecomigo.json',data:'{"app":1}'});console.log('exportou ok')}catch(e){console.log('export falhou',JSON.stringify(e))}
 console.log('CALLS',JSON.stringify(CALLS.slice(0,12)));
 console.log('ERRS',JSON.stringify(ERRS.slice(0,5)));
 w.close();process.exit(0)})().catch(e=>{console.log('FALHA',e.message,ERRS);process.exit(1)});
