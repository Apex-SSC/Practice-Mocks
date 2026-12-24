const assert=require('node:assert/strict');const {mount}=require('../learning/adaptive-typing-coach.js');
let clock=0,seq=0;const ticks=new Map(),frames=new Map(),calls=[],listeners=new Map();
class Node{
 constructor(tag,doc){this.tagName=tag;this.ownerDocument=doc;this.children=[];this.hidden=false;this.disabled=false;this.className='';this.textContent='';this.value='';this.style={setProperty(){}};this.events={};this.isConnected=true;this.classList={add:c=>{if(!this.className.split(' ').includes(c))this.className+=' '+c},remove:c=>{this.className=this.className.split(' ').filter(x=>x!==c).join(' ')},toggle:(c,v)=>v?this.classList.add(c):this.classList.remove(c)}}
 append(n){this.children.push(n)} replaceChildren(){this.children=[]} setAttribute(){} focus(){} getClientRects(){return this.hidden?[]:[{}]} addEventListener(k,fn){this.events[k]=fn}
 emit(k,o={}){this.events[k]?.({preventDefault(){},cancelable:true,...o})}
 find(cls){return this.all(cls)[0]} all(cls){return [...(this.className.split(' ').includes(cls)?[this]:[]),...this.children.flatMap(c=>c.all(cls))]}
 buttons(){return [...(this.tagName==='button'?[this]:[]),...this.children.flatMap(c=>c.buttons())]}
}
const eventHost={addEventListener(k,fn){listeners.set(k,fn)},removeEventListener(k,fn){if(listeners.get(k)===fn)listeners.delete(k)}};
const win={...eventHost,setInterval(fn){const id=++seq;ticks.set(id,fn);return id},clearInterval(id){ticks.delete(id)},requestAnimationFrame(fn){const id=++seq;frames.set(id,fn);return id},cancelAnimationFrame(id){frames.delete(id)},speechSynthesis:{speaking:false,pending:false,getVoices:()=>[],speak:u=>calls.push([u.lang,u.text]),cancel(){}},SpeechSynthesisUtterance:class{constructor(t){this.text=t}}};
const doc={...eventHost,defaultView:win,hidden:false,createElement:t=>new Node(t,doc)};
const panel=new Node('main',doc);
const button=t=>panel.buttons().find(b=>b.textContent.includes(t));
const flush=()=>{const a=[...frames.values()];frames.clear();a.forEach(f=>f())};
function stroke(c){panel.find('gc-input').emit('beforeinput',{inputType:'insertText',data:c,isComposing:false});flush()}
const dispose=mount(panel);
assert.equal(panel.all('gc-key').length,41);assert.equal(panel.all('gc-finger').length,10);
button('Start 3-minute').emit('click');assert(!panel.find('gc-input').disabled);assert.equal(calls[0][0],'en-IN');
let k=panel.find('gc-current').textContent;stroke(k);assert.match(panel.find('gc-guide').children[1].textContent,/1\/8/);
button('हिन्दी / English').emit('click');button('Replay voice').emit('click');assert.equal(calls.at(-1)[0],'hi-IN');
button('Pause').emit('click');assert(panel.find('gc-input').disabled);dispose();assert.equal(ticks.size,0);assert.equal(frames.size,0);assert.equal(listeners.size,0);console.log('PASS intro mount, typed character, language, pause, disposal');
const history=[{version:2,id:'fixture',kind:'guided',seconds:600,attempts:100,accuracy:90,nextLevel:0,weak:{}}];
const end=mount(panel,{history});calls.length=0;button('Start 15-minute').emit('click');assert(panel.find('gc-keys').hidden);assert(panel.find('gc-hands').hidden);for(let i=0;i<1000;i++){let k=panel.find('gc-current').textContent;stroke(k==='␣'?' ':k)}assert.equal(calls.length,0);assert.equal(panel.all('gc-metric')[1].children[1].textContent,'100.0%');end();console.log('PASS independent 1,000 input events, accuracy, silent, no hints');
const done=mount(panel,{history});button('Silent 15-minute').emit('click');k=panel.find('gc-current').textContent;stroke(k==='Z'?'A':'Z');assert.equal(panel.find('gc-past').textContent,k==='Z'?'A':'Z');panel.find('gc-input').emit('keydown',{key:'Backspace'});flush();assert.equal(panel.find('gc-current').textContent,k);assert(panel.find('gc-guide').hidden);assert.equal(calls.length,0);done();console.log('PASS assessment edits, no guidance, no voice');
