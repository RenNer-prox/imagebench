import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');const js=await readFile(new URL('../app.js',import.meta.url),'utf8');const css=await readFile(new URL('../styles.css',import.meta.url),'utf8');
test('document has accessible upload surface and core controls',()=>{for(const s of ['id="dropzone"','id="fileInput"','id="format"','id="quality"','id="maxWidth"','id="maxHeight"','id="processBtn"','id="queue"'])assert.ok(html.includes(s),`missing ${s}`)});
test('app binds every required element',()=>{for(const id of ['dropzone','fileInput','format','quality','maxWidth','maxHeight','processBtn','queue','zipBtn','clearBtn','themeBtn'])assert.ok(js.includes(`$('${id}')`),`missing binding ${id}`)});
test('processing is client-side and uses canvas export',()=>{assert.match(js,/document\.createElement\('canvas'\)/);assert.match(js,/canvas\.toBlob/);assert.doesNotMatch(js,/fetch\s*\(/)});
test('input validation and file limits exist',()=>{assert.match(js,/40\*1024\*1024/);assert.match(js,/maxW<1/);assert.match(js,/12000/)});
test('dangerous filenames are escaped in generated markup',()=>{assert.match(js,/escapeHTML/);assert.match(js,/replace\(\/\[&<>/)});
test('responsive styling and reduced layout widths exist',()=>{assert.match(css,/@media\(max-width:760px\)/);assert.match(css,/@media\(max-width:440px\)/)});
test('no remote image processing endpoints are embedded',()=>{assert.doesNotMatch(js,/https?:\/\//);assert.match(html,/100% local processing/)});

test('batch archive uses ZIP signatures and CRC32',()=>{assert.match(js,/0x04034b50/);assert.match(js,/0x02014b50/);assert.match(js,/0x06054b50/);assert.match(js,/function crc32/);assert.match(js,/application\/zip/)});

import vm from 'node:vm';
test('ZIP helper creates a valid store archive with unique duplicate names',async()=>{const start=js.indexOf('async function makeZip');const end=js.indexOf('function download',start);assert.ok(start>=0&&end>start);const ctx={Blob,TextEncoder,Uint8Array,DataView};const makeZip=vm.runInNewContext(js.slice(start,end)+';makeZip',ctx);const blob=await makeZip([{name:'photo.png',resultName:'photo.png',result:new Blob(['alpha'])},{name:'photo.png',resultName:'photo.png',result:new Blob(['beta'])}]);const bytes=new Uint8Array(await blob.arrayBuffer());assert.equal(blob.type,'application/zip');assert.equal(new DataView(bytes.buffer).getUint32(0,true),0x04034b50);assert.equal(new DataView(bytes.buffer).getUint32(bytes.length-22,true),0x06054b50);const names=new TextDecoder().decode(bytes);assert.ok(names.includes('photo.png'));assert.ok(names.includes('photo (1).png'))});
test('CRC32 helper matches the standard check value',()=>{const start=js.indexOf('function crc32');const end=js.indexOf('function download',start);const ctx={Uint8Array,TextEncoder};const crc=vm.runInNewContext(js.slice(start,end)+';crc32',ctx);assert.equal(crc(new TextEncoder().encode('123456789')),0xcbf43926)});
test('output filename changes only the final extension',()=>{const start=js.indexOf('function outputName');const end=js.indexOf('async function processOne',start);assert.ok(start>=0&&end>start);const fn=vm.runInNewContext(js.slice(start,end)+';outputName',{});assert.equal(fn('holiday.photo.jpeg','image/webp'),'holiday.photo.webp');assert.equal(fn('no-extension','image/jpeg'),'no-extension.jpg')});

test('PWA manifest and offline shell cache all required local assets',async()=>{const manifest=await readFile(new URL('../manifest.webmanifest',import.meta.url),'utf8');const sw=await readFile(new URL('../sw.js',import.meta.url),'utf8');const data=JSON.parse(manifest);assert.equal(data.display,'standalone');for(const asset of ['./','./index.html','./styles.css','./app.js','./icon.svg','./apple-touch-icon.png','./manifest.webmanifest'])assert.ok(sw.includes(asset),`offline cache missing ${asset}`);assert.match(js,/serviceWorker\.register/)});

test('ZIP filenames are safe and UTF-8 flagged',async()=>{const start=js.indexOf('async function makeZip');const end=js.indexOf('function download',start);const makeZip=vm.runInNewContext(js.slice(start,end)+';makeZip',{Blob,TextEncoder,Uint8Array,DataView});const blob=await makeZip([{name:'../café.png',resultName:'../café.png',result:new Blob(['x'])}]);const bytes=new Uint8Array(await blob.arrayBuffer());const view=new DataView(bytes.buffer);assert.equal(view.getUint16(6,true),0x0800);let central=0;while(central+4<bytes.length&&view.getUint32(central,true)!==0x02014b50)central++;assert.ok(central+10<bytes.length);assert.equal(view.getUint16(central+8,true),0x0800);assert.ok(new TextDecoder().decode(bytes).includes('_café.png'));assert.ok(!new TextDecoder().decode(bytes).includes('../café.png'))});

test('browser flow accepts a file, processes it, and enables ZIP export',async()=>{
 const ids=['toast','workspace','fileCount','queueStatus','zipBtn','queue','processBtn','clearBtn','browseBtn','dropzone','fileInput','quality','qualityValue','format','resizeToggle','maxWidth','maxHeight','aspectToggle','gifToggle','themeBtn'];
 class El{constructor(id){this.id=id;this.listeners={};this.style={};this.classList={add(){},remove(){},toggle(){}};this.value=id==='format'?'image/webp':id==='quality'?'82':id==='maxWidth'||id==='maxHeight'?'1920':'';this.checked=id==='resizeToggle'||id==='aspectToggle'||id==='gifToggle';this.hidden=false;this.disabled=false;this.innerHTML='';this.textContent='';this.dataset={}}addEventListener(k,fn){this.listeners[k]=fn}click(){this.clicked=true}append(){}remove(){}}
 const els=Object.fromEntries(ids.map(id=>[id,new El(id)]));let uid=0,exportArgs=null;
 const document={getElementById:id=>els[id],body:new El('body'),createElement(tag){if(tag==='canvas')return {width:0,height:0,getContext:()=>({fillRect(){},drawImage(){},set fillStyle(v){}}),toBlob(cb,mime,quality){exportArgs={width:this.width,height:this.height,mime,quality};cb(new Blob(['x'.repeat(100)],{type:mime}))}};return new El(tag)}};
 class Img{constructor(){this.naturalWidth=800;this.naturalHeight=600}set src(v){this._src=v;queueMicrotask(()=>this.onload&&this.onload())}get src(){return this._src}}
 const context={document,Image:Img,Blob,TextEncoder,Uint8Array,DataView,URL:{createObjectURL:()=>`blob:${++uid}`,revokeObjectURL(){}},crypto:{randomUUID:()=>`id-${++uid}`},navigator:{},location:{protocol:'https:'},localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>1,clearTimeout:()=>{},console};
 vm.runInNewContext(js,context);
 const file={name:'sample.jpg',size:5000,type:'image/jpeg'};
 els.fileInput.listeners.change({target:{files:[file],value:'chosen'}});
 await new Promise(resolve=>setTimeout(resolve,0));
 assert.ok(els.queue.innerHTML.includes('sample.jpg'));
 els.maxWidth.value='400';els.maxHeight.value='400';await els.processBtn.listeners.click();
 assert.ok(els.queue.innerHTML.includes('sample.webp'));assert.ok(els.queue.innerHTML.includes('400 × 300'));assert.match(els.queueStatus.textContent,/98\.0% saved/);assert.deepEqual(exportArgs,{width:400,height:300,mime:'image/webp',quality:0.82});
 assert.ok(els.queue.innerHTML.includes('sample.webp'));
 els.maxWidth.value='0';els.resizeToggle.checked=true;els.resizeToggle.listeners.change();await els.processBtn.listeners.click();assert.match(els.queue.innerHTML,/Enter valid positive dimensions/);assert.equal(els.zipBtn.disabled,true);
 els.maxWidth.value='400';await els.processBtn.listeners.click();assert.ok(els.queue.innerHTML.includes('sample.webp'));assert.equal(els.zipBtn.disabled,false);
 assert.equal(els.zipBtn.disabled,false);
 await els.zipBtn.listeners.click();
 assert.match(els.toast.textContent,/packed into ZIP/);
 els.format.value='image/png';els.format.listeners.change();assert.equal(els.quality.disabled,true);
 els.resizeToggle.checked=false;els.resizeToggle.listeners.change();assert.equal(els.maxWidth.disabled,true);assert.equal(els.aspectToggle.disabled,true);
 els.clearBtn.listeners.click();assert.equal(els.workspace.hidden,true);assert.match(els.queue.innerHTML,/Your images will appear here/);
 els.fileInput.listeners.change({target:{files:[{name:'anim.gif',size:5000,type:'image/gif'}],value:'gif'}});await new Promise(resolve=>setTimeout(resolve,0));await els.processBtn.listeners.click();assert.ok(els.queue.innerHTML.includes('anim.gif'));assert.match(els.queue.innerHTML,/Animated GIF kept unchanged/);
 els.clearBtn.listeners.click();els.fileInput.listeners.change({target:{files:[{name:'huge.png',size:41*1024*1024,type:'image/png'}],value:'big'}});assert.match(els.toast.textContent,/over the 40 MB limit/);
 const many=Array.from({length:101},(_,i)=>({name:`batch-${i}.png`,size:500,type:'image/png'}));els.fileInput.listeners.change({target:{files:many,value:'many'}});await new Promise(resolve=>setTimeout(resolve,0));assert.equal(els.fileCount.textContent,100);assert.match(els.toast.textContent,/Maximum of 100 images per batch/);
});

test('upload and settings markup uses valid accessible labels',()=>{assert.match(html,/role=\"region\"/);assert.doesNotMatch(html,/<label class=\"field-label quality-label\"><label/);assert.match(html,/aria-label=\"Choose image files\"/)});

test('document applies a restrictive same-origin content security policy',()=>{assert.match(html,/Content-Security-Policy/);assert.match(html,/img-src \'self\' blob:/);assert.match(html,/object-src \'none\'/);assert.match(html,/referrer/)});

test('theme colors meet WCAG AA contrast for normal text',()=>{const colors={'dark body':['#f0f2f5','#101318'],'dark muted':['#939daa','#101318'],'dark accent':['#17200c','#b6f36a'],'light body':['#192019','#f4f6f2'],'light muted':['#667064','#f4f6f2'],'light accent':['#ffffff','#477b12']};const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};for(const [name,[a,b]] of Object.entries(colors)){const [hi,lo]=[lum(a),lum(b)].sort((x,y)=>y-x);assert.ok((hi+.05)/(lo+.05)>=4.5,`${name} contrast too low`)}});

test('PWA includes a real PNG home-screen icon',async()=>{const png=await readFile(new URL('../apple-touch-icon.png',import.meta.url));assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10]);const manifest=JSON.parse(await readFile(new URL('../manifest.webmanifest',import.meta.url),'utf8'));assert.ok(manifest.icons.some(i=>i.src==='apple-touch-icon.png'&&i.sizes==='180x180'));});

test('iOS home-screen metadata is present',()=>{assert.match(html,/apple-mobile-web-app-capable/);assert.match(html,/apple-mobile-web-app-title/);assert.match(html,/apple-touch-icon/)});

test('batch progress has a polite live status region',()=>{assert.match(html,/id=\"queueStatus\" class=\"queue-status\" role=\"status\" aria-live=\"polite\"/)});

test('repository contains the declared MIT license',async()=>{const license=await readFile(new URL('../LICENSE',import.meta.url),'utf8');assert.match(license,/MIT License/);assert.match(license,/Copyright \(c\) 2026/);assert.match(license,/THE SOFTWARE IS PROVIDED \"AS IS\"/)});

test('styles use local system fonts and make no external font requests',async()=>{const css=await readFile(new URL('../styles.css',import.meta.url),'utf8');assert.doesNotMatch(css,/@import|https?:\/\//);assert.match(css,/ui-monospace/);assert.match(css,/system-ui/)});

test('batch input limit is documented and enforced',()=>{assert.match(js,/MAX_FILES=100/);assert.ok(js.includes('Maximum of ${MAX_FILES} images per batch'));assert.match(html,/up to 100 images/)});

test('service worker precaches its shell and serves cache while refreshing in background',async()=>{const source=await readFile(new URL('../sw.js',import.meta.url),'utf8');const handlers={};let cachedAssets=[],putCount=0;const cache={addAll:async a=>{cachedAssets=a},put:async()=>{putCount++}};const self={location:{origin:'https://images.test'},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(name,fn)=>handlers[name]=fn};const caches={open:async()=>cache,keys:async()=>['old','imagebench-shell-v1'],delete:async()=>true,match:async()=>new Response('cached')};const context={self,caches,URL,fetch:async()=>new Response('fresh'),Response,Promise};vm.runInNewContext(source,context);let install;handlers.install({waitUntil:p=>install=p});await install;assert.ok(cachedAssets.includes('./apple-touch-icon.png'));let responsePromise,life;handlers.fetch({request:{method:'GET',url:'https://images.test/imagebench/app.js'},waitUntil:p=>life=p,respondWith:p=>responsePromise=p});const response=await responsePromise;assert.equal(await response.text(),'cached');await life;assert.equal(putCount,1)});
test('service worker ignores cross-origin requests and non-GET requests',async()=>{const source=await readFile(new URL('../sw.js',import.meta.url),'utf8');const handlers={};const self={location:{origin:'https://images.test'},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(n,fn)=>handlers[n]=fn};vm.runInNewContext(source,{self,caches:{},URL,fetch:async()=>new Response('x'),Response,Promise});let called=0;const event={request:{method:'GET',url:'https://elsewhere.test/file'},respondWith:()=>called++};handlers.fetch(event);handlers.fetch({...event,request:{method:'POST',url:'https://images.test/upload'}});assert.equal(called,0)});

test('service worker falls back to the cached page when offline',async()=>{const source=await readFile(new URL('../sw.js',import.meta.url),'utf8');const handlers={};const self={location:{origin:'https://images.test'},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(n,fn)=>handlers[n]=fn};const caches={match:async()=>new Response('offline shell'),open:async()=>({put:async()=>{}})};vm.runInNewContext(source,{self,caches,URL,fetch:async()=>{throw Error('offline')},Response,Promise});let responsePromise,life;handlers.fetch({request:{method:'GET',url:'https://images.test/imagebench/'},waitUntil:p=>life=p,respondWith:p=>responsePromise=p});const response=await responsePromise;assert.equal(await response.text(),'offline shell');await life});
