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
