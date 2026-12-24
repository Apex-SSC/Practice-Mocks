/* Go with Growth — adaptive self-practice only, not official exam scoring. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GWGTypingCoach=api})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const home='asdfjkl;', groups=['1qaz','2wsx','3edc','45rfvtgb','67yuhjnm','8ik,','9ol.','0p;/-=[]\\\''];
const names=['left little','left ring','left middle','left index','right index','right middle','right ring','right little','thumb'];
const hindiNames=['बाईं छोटी','बाईं अनामिका','बाईं मध्यमा','बाईं तर्जनी','दाईं तर्जनी','दाईं मध्यमा','दाईं अनामिका','दाईं छोटी','अंगूठे'];
const titles=['Home row','Home row reach','Upper row reach','Lower row reach','Common words','Short sentences','Capital letters','Numbers','Punctuation','Accuracy and rhythm','Speed and endurance','Exam-style passage'];
const pools=[home,home+'gh',home+'ghqwertyuiop',home+'ghqwertyuiopzxcvbnm,./','abcdefghijklmnopqrstuvwxyz','abcdefghijklmnopqrstuvwxyz.','abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.','abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.0123456789','abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,;:/!?-','abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,;:/!?-','abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,;:/!?-','abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,;:/!?-'];
const words=['ask dad sad lad fall flask lass salad all add','ash dash glad flag hall glass half flash sash gag','tree read quite write paper quiet idea wide task great study','calm move back quick next mix climb plan find sound time','focus learn practice steady improve correct careful repeat progress review'];
const starts=['a learner','the student','our team','each applicant','the office','a careful reader','the class','the training group'];
const verbs=['checks every detail','records the result','reviews the notes','works at a steady pace','plans the next session','reads the instructions','builds good habits','corrects small mistakes'];
const endings=['before the next task','with care and patience','during the morning session','to improve accuracy','without rushing','on a regular basis','after a short break'];
const paragraphs=['The library opens early on weekdays. Students arrive with notebooks and quietly choose a place to study. They review earlier lessons before starting a new chapter.','A reliable office keeps a clear record of every application. Staff review the details and prepare a concise report for the next meeting.','Progress comes from careful repetition rather than sudden bursts of speed. Relax your hands and read ahead while maintaining a consistent rhythm.','The training group received 48 files on 12 June. Each file was checked, numbered and placed in the correct folder. A second review confirmed the totals.'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=(a,rng)=>a[Math.min(a.length-1,Math.floor(rng()*a.length))];
const percent=(n,d)=>d?100*n/d:0;
const finger=k=>k===' '?8:groups.findIndex(g=>g.includes((k||'').toLowerCase()));
const fmt=k=>k===' '?'Space':k;
const uuid=()=>globalThis.crypto?.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return (c==='x'?r:(r&3|8)).toString(16)});
function nextLevel(level,accuracy,wpm,recent=accuracy,attempts=Infinity){
 const gates=[5,7,9,12,14,16,18,20,22,25,30,35];
 if(attempts<40)return level;
 if(accuracy<80||recent<78)return Math.max(0,level-1);
 return accuracy>=94&&recent>=92&&wpm>=gates[level]?Math.min(11,level+1):level;
}
function makeText(level,weak={},rng=Math.random){
 level=clamp(level|0,0,11);const pool=pools[level];
 const weighted=[...pool];for(const k of pool){const n=clamp(Number(weak[k])||0,0,6);for(let i=0;i<n;i++)weighted.push(k)}
 if(level<4){const list=words[level].split(' ').filter(w=>[...w].every(c=>pool.includes(c)));const chunks=[];
 for(let i=0;i<12;i++){if(i%3===2&&list.length)chunks.push(pick(list,rng));else{let s='';for(let j=0;j<3+Math.floor(rng()*3);j++)s+=pick(weighted,rng);chunks.push(s)}}
 return chunks.join(' ')+' ';}
 if(level===4)return Array.from({length:22},()=>pick(words[4].split(' '),rng)).join(' ')+' ';
 const sentence=()=>{let s=pick(starts,rng)+' '+pick(verbs,rng)+' '+pick(endings,rng)+'.';if(level>=6)s=s[0].toUpperCase()+s.slice(1);return s};
 if(level<=6)return Array.from({length:4},sentence).join(' ')+' ';
 if(level===7)return sentence()+' '+Array.from({length:5},()=>String(Math.floor(rng()*9999))).join(' ')+' '+sentence()+' ';
 if(level===8)return sentence()+' '+pick(['Check: 15, 28, 63; then review.','Is the file ready? Yes, mark it complete!','Read page 12/14; note 7-9.'],rng)+' '+sentence()+' ';
 const remedial=Object.keys(weak).filter(k=>pool.includes(k)&&weak[k]>1).sort((a,b)=>weak[b]-weak[a]).slice(0,4);
 return (level===9&&remedial.length?Array.from({length:8},()=>pick(remedial,rng)+pick(weighted,rng)+pick(remedial,rng)).join(' ')+'. ':'')+pick(paragraphs,rng)+' '+sentence()+' ';
}
class Engine{
 constructor({history=[],rng=Math.random,now=()=>performance.now()}={}){
 this.rng=rng;this.now=now;this.history=history;const last=history.filter(x=>x&&x.version===2&&x.kind!=='assessment').at(-1)||history.filter(x=>x?.version===2).at(-1);
 this.level=clamp(last?.nextLevel|0,0,11);this.weak=Object.create(null);for(const k of pools[11]+' ')if(Number.isFinite(last?.weak?.[k]))this.weak[k]=clamp(last.weak[k],0,100);
 this.phase=history.some(x=>x?.version===2&&((x.kind==='guided'&&x.seconds>=600&&x.accuracy>=80&&x.attempts>=30)||(['practice','assessment'].includes(x.kind)&&x.seconds===900)))?'ready':'intro';
 this.paused=true;this.elapsed=0;this.last=null;this.introStep=0;this.introHits=0;this.resetStats();
 }
 resetStats(){this.attempts=0;this.hits=0;this.net=0;this.backspaces=0;this.recent=new Uint8Array(80);this.recentLen=0;this.recentPos=0;this.recentHits=0;this.pos=0;this.text='';this.marks=[];this.typed=[];this.lastError=false;this.streak=0;this.speechQuiet=false;this.weakRound=Object.create(null);this.started=this.now();}
 begin(kind=this.phase){if(['practice','assessment'].includes(kind)&&this.phase!=='ready')return false;if(!['intro','guided','practice','assessment'].includes(kind))return false;this.phase=kind;this.elapsed=0;this.resetStats();this.roundLevel=this.level;this.paused=false;this.last=this.now();this.text=kind==='intro'?'fj asdf jkl; fj ':makeText(kind==='assessment'?11:this.level,this.weak,this.rng);return true}
 resume(){if(!this.paused||this.phase==='ready')return false;if(!this.text)return this.begin(this.phase);this.paused=false;this.last=this.now();return true}
 pause(){this.paused=true;this.last=null}
 snapshot(){if(this.phase==='ready'||!this.text)return null;return {version:2,savedAt:new Date().toISOString(),phase:this.phase,roundLevel:this.roundLevel,elapsed:this.elapsed,introHits:this.introHits,text:this.text,pos:this.pos,marks:this.marks.slice(),typed:this.typed.slice(),attempts:this.attempts,hits:this.hits,net:this.net,backspaces:this.backspaces,streak:this.streak,recent:Array.from(this.recent),recentLen:this.recentLen,recentPos:this.recentPos,recentHits:this.recentHits,weak:{...this.weak},speechQuiet:this.speechQuiet}}
 restore(d){
  if(!d||d.version!==2||!['intro','guided','practice','assessment'].includes(d.phase)||typeof d.text!=='string'||d.text.length<1||d.text.length>1000||![...d.text].every(c=>pools[11].includes(c)||c===' ')||!Number.isInteger(d.pos)||d.pos<0||d.pos>=d.text.length||!Number.isFinite(d.elapsed)||d.elapsed<0||d.elapsed>86400||!Number.isInteger(d.roundLevel)||d.roundLevel<0||d.roundLevel>11||!Array.isArray(d.marks)||d.marks.length!==d.pos||!d.marks.every(v=>typeof v==='boolean')||!Array.isArray(d.typed)||d.typed.length!==d.pos||!d.typed.every(v=>typeof v==='string'&&v.length===1)||!Array.isArray(d.recent)||d.recent.length!==80||!d.recent.every(x=>x===0||x===1)||!Number.isInteger(d.recentLen)||d.recentLen<0||d.recentLen>80||!Number.isInteger(d.recentPos)||d.recentPos<0||d.recentPos>=80||!Number.isInteger(d.recentHits)||d.recentHits<0||d.recentHits>d.recentLen)return false;
  if(['practice','assessment'].includes(d.phase)&&this.phase!=='ready')return false;
  if(d.phase==='intro'&&this.phase==='ready')return false;
  if(!['attempts','hits','net','backspaces','streak','introHits'].every(k=>Number.isInteger(d[k])&&d[k]>=0&&d[k]<=1000000)||d.hits>d.attempts||d.net>d.hits)return false;
  if(d.savedAt&&this.history.at(-1)?.completedAt&&d.savedAt<this.history.at(-1).completedAt)return false;
  this.phase=d.phase;this.roundLevel=d.roundLevel;this.level=d.roundLevel;this.elapsed=d.elapsed;this.introHits=d.introHits;this.text=d.text;this.pos=d.pos;this.marks=d.marks.slice();this.typed=d.typed.slice();this.attempts=d.attempts;this.hits=d.hits;this.net=d.net;this.backspaces=d.backspaces;this.streak=d.streak;this.recent=Uint8Array.from(d.recent);this.recentLen=d.recentLen;this.recentPos=d.recentPos;this.recentHits=d.recentHits;this.speechQuiet=!!d.speechQuiet;this.paused=true;this.last=null;
  for(const k of pools[11]+' ')if(Number.isFinite(d.weak?.[k]))this.weak[k]=clamp(d.weak[k],0,100);
  return true;
 }
 get key(){return this.text[this.pos]||' '}
 get accuracy(){return percent(this.hits,this.attempts)}
 get recentAccuracy(){return percent(this.recentHits,this.recentLen)}
 get wpm(){return this.elapsed>0?this.net*12/this.elapsed:0}
 get guidance(){return this.phase==='intro'||this.phase==='guided'&&!this.speechQuiet}
 get limit(){return this.phase==='intro'?180:this.phase==='guided'?600:900}
 tick(){if(this.paused||this.last===null)return null;const t=this.now();this.elapsed+=Math.max(0,(t-this.last)/1000);this.last=t;
 if(this.phase==='intro'&&this.elapsed>=180&&this.introHits>=8){this.begin('guided');return null}
 if(this.phase==='guided'&&this.elapsed>=600&&this.attempts>=30&&this.accuracy>=80&&this.recentAccuracy>=80)return this.finish();
 if(['practice','assessment'].includes(this.phase)&&this.elapsed>=900){this.elapsed=900;return this.finish()}return null}
 stroke(c){if(this.paused||this.phase==='ready'||typeof c!=='string'||c.length!==1||(!pools[11].includes(c)&&c!==' '&&c!=='\n'))return false;
 if(c==='\n')c=' ';const k=this.key,hit=c===k;this.attempts++;this.hits+=+hit;this.streak=hit?this.streak+1:0;this.lastError=!hit;
 if(this.recentLen===80)this.recentHits-=this.recent[this.recentPos];else this.recentLen++;this.recent[this.recentPos]=+hit;this.recentHits+=+hit;this.recentPos=(this.recentPos+1)%80;
 if(!hit){this.weak[k]=Math.min(100,(this.weak[k]||0)+1);this.weakRound[k]=(this.weakRound[k]||0)+1}else if(this.streak%12===0&&this.weak[k])this.weak[k]--;
 if(this.phase==='intro'&&hit)this.introHits++;
 if(hit||this.phase==='assessment'){this.marks[this.pos]=hit;this.typed[this.pos]=c;this.pos++;this.net+=+hit;if(this.pos>=this.text.length){this.pos=0;this.marks=[];this.typed=[];this.text=this.phase==='intro'?'fj asdf jkl; fj ':makeText(this.phase==='assessment'?11:this.roundLevel,this.weak,this.rng)}}
 if(this.phase==='guided'){if(this.recentLen>=50&&this.recentAccuracy>=94&&this.streak>=20)this.speechQuiet=true;if(this.recentLen>=30&&this.recentAccuracy<82)this.speechQuiet=false;}
 return hit}
 backspace(){if(this.paused||this.phase==='ready'||this.pos===0)return false;this.pos--;this.net=Math.max(0,this.net-(this.marks[this.pos]?1:0));this.marks.length=this.pos;this.typed.length=this.pos;this.backspaces++;this.lastError=false;return true}
 finish(){const kind=this.phase,level=this.roundLevel??this.level;const n=kind==='practice'?nextLevel(level,this.accuracy,this.wpm,this.recentAccuracy,this.attempts):level;
 const r={version:2,id:uuid(),kind,level,nextLevel:n,seconds:Math.floor(this.elapsed),attempts:this.attempts,correct:this.hits,net:this.net,backspaces:this.backspaces,accuracy:+this.accuracy.toFixed(2),recentAccuracy:+this.recentAccuracy.toFixed(2),wpm:+this.wpm.toFixed(2),weak:{...this.weak},completedAt:new Date().toISOString()};
 this.history=[...this.history,r].slice(-100);this.level=n;this.phase='ready';this.paused=true;this.last=null;return r}
}
const css=`
.gwg-coach{--gc-accent:var(--mm-accent,#286950);--gc-soft:var(--mm-accent-soft,#e3f2e9);--gc-border:var(--mm-border,#b7c9bf);color:inherit;max-width:1024px;margin:auto}
.gwg-coach *{box-sizing:border-box}.gc-top,.gc-actions,.gc-metrics{display:flex;flex-wrap:wrap;align-items:center;gap:9px}.gc-top{justify-content:space-between}.gc-metrics{margin:14px 0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}.gc-metric{padding:10px;border:1px solid var(--gc-border);border-radius:10px}.gc-metric strong{display:block;font-size:1.3rem;font-variant-numeric:tabular-nums}.gc-metric small{font-size:.8rem}.gc-progress{width:100%;height:8px;accent-color:var(--gc-accent)}.gc-guide{padding:12px;background:var(--gc-soft);border-radius:10px;line-height:1.55;margin:10px 0}.gc-guide p{margin:4px 0}.gc-keys{display:grid;gap:5px;margin:12px auto;max-width:720px}.gc-row{display:flex;justify-content:center;gap:4px}.gc-key{display:grid;place-items:center;min-width:0;width:8%;height:clamp(28px,5vw,44px);border:1px solid var(--gc-border);border-radius:6px;font-size:clamp(10px,2.2vw,15px);font-weight:650;position:relative}.gc-key.home:after{content:'';width:12px;height:2px;background:currentColor;position:absolute;bottom:4px}.gc-key.space{width:45%}.gc-key.active{background:#28704e;color:white;outline:2px solid #8ccc9d;outline-offset:1px}.gc-hands{display:flex;justify-content:center;gap:clamp(12px,6vw,60px);margin:14px 0}.gc-hand{position:relative;display:flex;align-items:end;gap:4px;border-bottom:24px solid #b9d5c4;border-radius:0 0 28px 28px;padding:5px 10px;max-width:48%}.gc-finger{display:grid;place-items:center;min-width:17px;width:clamp(20px,5vw,39px);height:var(--h);border-radius:20px 20px 5px 5px;background:#dbece3;color:#1b4835;transition:transform .12s,background .12s;font-size:12px}.gc-finger.active{background:#28704e;color:white;transform:translateY(-8px)}.gc-thumb{height:29px;transform:rotate(-20deg);border-radius:18px}.gc-thumb.active{transform:translateY(-6px) rotate(-20deg)}.gc-stream{font:clamp(17px,2.6vw,23px)/1.75 ui-monospace,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;min-height:95px;border:1px solid var(--gc-border);padding:12px;border-radius:10px;letter-spacing:.04em}.gc-past{opacity:.55}.gc-current{background:var(--gc-soft);color:inherit;border-bottom:3px solid var(--gc-accent);font-weight:bold}.gc-current.wrong{background:#f5c7c7;color:#8c2020}.gc-input{width:100%;margin:10px 0;padding:12px;border:1px solid var(--gc-border);border-radius:8px;font-size:16px;color:inherit;background:transparent}.gc-actions button[hidden],.gc-guide[hidden],.gc-keys[hidden],.gc-hands[hidden],.gc-stream[hidden],.gc-input[hidden]{display:none!important}.gc-history{font-size:.9rem;line-height:1.7;margin-top:14px}.gc-status{font-size:.86rem;margin-top:7px}.gc-error{color:#b45309}@media(max-width:480px){.gc-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.gc-row{gap:2px}.gc-hand{gap:2px;padding:4px}.gc-finger{width:19px}}@media(prefers-reduced-motion:reduce){.gc-finger{transition:none}}
`;
const intro=[
['Sit upright with relaxed shoulders. Keep feet flat, wrists neutral and eyes on the screen.','सीधे बैठें। कंधे ढीले, पैर ज़मीन पर और कलाई सीधी रखें। स्क्रीन की ओर देखें।'],
['Rest left fingers on A S D F and right fingers on J K L ;. Feel the raised marks on F and J.','बाईं उंगलियाँ A S D F और दाईं उंगलियाँ J K L ; पर रखें। F और J के उभरे निशान महसूस करें।'],
['Press the highlighted key with the matching finger; return to home row. Use a thumb for Space.','सही उंगली से चमकती कुंजी दबाएँ और होम रो पर लौटें। स्पेस के लिए अंगूठा प्रयोग करें।']];
function mount(panel,{hindi=false,history=[],draft=null,onDraft=()=>{},onComplete=()=>{},sync=null}={}){
 panel.replaceChildren();const doc=panel.ownerDocument,win=doc.defaultView;const engine=new Engine({history});engine.restore(draft);let lang=hindi?'hi':'en',voice=true,closed=false,raf=0,interval=0,lastSpeech=0,spoken='',activeKey='',activeFinger=-1,lastPhase='',lastResult=null,focusLost=false,syncMessage='',lastPaint=0,lastIntroIndex=-1,lastHistory=null,lastCheckpoint=0;
 const tr=(a,b)=>lang==='hi'?b:a;const el=(tag,txt,parent,cls)=>{const n=doc.createElement(tag);if(txt!==null)n.textContent=txt;if(cls)n.className=cls;parent.append(n);return n};
 const main=el('div',null,panel,'gwg-coach');el('style',css,main);const top=el('div',null,main,'gc-top'),heading=el('h3','Personal Typing Coach',top);const controlsTop=el('div',null,top,'gc-actions');
 const button=(title,fn,parent)=>{const b=el('button',title,parent,'mm-btn mm-btn-secondary');b.type='button';b.addEventListener('click',fn);return b};
 const toggleLang=button('हिन्दी / English',()=>{lang=lang==='en'?'hi':'en';spoken='';stopSpeech();draw();if(!engine.paused)input.focus();},controlsTop);
 const voiceBtn=button('Voice: on',()=>{voice=!voice;spoken='';if(!voice)stopSpeech();draw();if(!engine.paused)input.focus()},controlsTop), replay=button('Replay voice',()=>{if(engine.guidance&&!engine.paused){speak(prompt(),true);input.focus()}},controlsTop);
 const state=el('div','',main,'gc-status'),progress=el('progress',null,main,'gc-progress');progress.max=100;progress.setAttribute('aria-label','Session progress');
 const metrics=el('div',null,main,'gc-metrics'),values=[];for(const name of ['Time','Accuracy','Recent accuracy','Net WPM']){const box=el('div',null,metrics,'gc-metric');el('small',name,box);values.push(el('strong','—',box))}
 const guide=el('div',null,main,'gc-guide'),guideA=el('p','',guide),guideB=el('p','',guide);
 const keyboard=el('div',null,main,'gc-keys'),keyNodes=new Map();for(const row of ['1234567890','qwertyuiop','asdfghjkl;','zxcvbnm,./',' ']){const line=el('div',null,keyboard,'gc-row');for(const k of row){const n=el('span',fmt(k).toUpperCase(),line,'gc-key'+(k===' '?' space':'')+('fj'.includes(k)&&k!==' '?' home':''));n.title=finger(k)>=0?names[finger(k)]:'';keyNodes.set(k,n)}}
 const hands=el('div',null,main,'gc-hands'),fingers=[];for(let side=0;side<2;side++){const hand=el('div',null,hands,'gc-hand');if(side)fingers[8]=el('span','↔',hand,'gc-finger gc-thumb');for(let j=0;j<4;j++){const i=side*4+j,f=el('span',home[i].toUpperCase(),hand,'gc-finger');f.style.setProperty('--h',[42,57,65,53,53,65,57,42][i]+'px');f.title=names[i];fingers[i]=f}if(!side)fingers[9]=el('span','↔',hand,'gc-finger gc-thumb')}
 const stream=el('div',null,main,'gc-stream'),past=el('span','',stream,'gc-past'),current=el('span','',stream,'gc-current'),future=el('span','',stream);
 const input=el('input',null,main,'gc-input');input.type='text';input.autocomplete='off';input.autocapitalize='off';input.spellcheck=false;input.setAttribute('aria-label','Type the practice text');input.placeholder='Click here and use your physical keyboard';
 const actions=el('div',null,main,'gc-actions'),start=button('Start',()=>{if(engine.phase==='ready')engine.begin('practice');else engine.resume();focusLost=false;draw();input.focus()},actions),pause=button('Pause',()=>{pauseNow();draw()},actions),assess=button('Silent 15-minute assessment',()=>{if(engine.begin('assessment')){draw();input.focus()}},actions),restart=button('Guided refresher',()=>{if(engine.phase==='ready'){engine.begin('guided');draw();input.focus()}},actions);
 const status=el('div','',main,'gc-status');status.setAttribute('role','status');const results=el('div','',main,'gc-history');
 function set(n,t){if(n.textContent!==t)n.textContent=t}
 function stopSpeech(){if(win.speechSynthesis?.speaking||win.speechSynthesis?.pending)win.speechSynthesis.cancel()}
 function speak(t,force=false){if(!voice||!engine.guidance||engine.paused||!win.speechSynthesis||!win.SpeechSynthesisUtterance)return;const now=performance.now();if(!force&&(t===spoken||now-lastSpeech<1800||win.speechSynthesis.speaking))return;stopSpeech();const u=new win.SpeechSynthesisUtterance(t);u.lang=lang==='hi'?'hi-IN':'en-IN';u.rate=.88;const voices=win.speechSynthesis.getVoices();const matching=voices.find(v=>v.lang.toLowerCase().startsWith(lang));if(matching)u.voice=matching;win.speechSynthesis.speak(u);spoken=t;lastSpeech=now}
 function prompt(){const k=fmt(engine.key),i=finger(engine.key);const f=i>=0?names[i]:'matching',h=i>=0?hindiNames[i]:'सही';return tr('Press '+k.toUpperCase()+' with your '+f+(i===8?'':' finger')+'. Return to the home row.',h+' से '+k.toUpperCase()+' दबाएँ। फिर होम रो पर लौटें।')}
 function paintHistory(){const latest=lastResult||engine.history.at(-1);if(latest===lastHistory)return;lastHistory=latest;if(!latest){set(results,'');return}const weak=Object.entries(latest.weak||{}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>fmt(k)+' ('+v+')').join(', ');set(results,'Latest '+latest.kind+' · '+latest.accuracy+'% accuracy · '+latest.wpm+' WPM · Next: '+titles[engine.level]+(weak?' · Review: '+weak:'')+' · '+engine.history.length+' saved session(s). '+(latest.kind==='assessment'?'Practice estimate only, not an official SSC score.':''))}
 function draw(){if(closed)return;lastPaint=performance.now();const p=engine.phase,ready=p==='ready',introMode=p==='intro',show=engine.guidance&&!ready;const guided=p==='guided',elapsed=Math.floor(engine.elapsed);
 if(lastPhase!==p){stopSpeech();spoken='';lastPhase=p;}
 set(heading,tr('Personal Typing Coach','व्यक्तिगत टाइपिंग प्रशिक्षक'));set(state,ready?tr('Ready for your next session · ','अगले सत्र के लिए तैयार · ')+titles[engine.level]:tr(({intro:'Interactive introduction',guided:'Guided practice',practice:'Independent practice',assessment:'Silent assessment'})[p],({intro:'परिचय',guided:'निर्देशित अभ्यास',practice:'स्वतंत्र अभ्यास',assessment:'मौन मूल्यांकन'})[p])+' · '+titles[engine.level]+(engine.paused?' · Paused':''));
 progress.value=ready?100:Math.min(100,100*engine.elapsed/engine.limit);set(values[0],Math.floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0'));set(values[1],engine.attempts?engine.accuracy.toFixed(1)+'%':'—');set(values[2],engine.recentLen?engine.recentAccuracy.toFixed(1)+'%':'—');set(values[3],elapsed?engine.wpm.toFixed(1):'0.0');
 const introIndex=Math.min(2,Math.floor(engine.elapsed/60));guide.hidden=ready||p==='assessment';keyboard.hidden=hands.hidden=!show;stream.hidden=input.hidden=ready;input.disabled=engine.paused||ready;
 if(introMode){set(guideA,tr(...intro[introIndex]));set(guideB,prompt()+' · '+Math.min(engine.introHits,8)+'/8');if(!engine.paused){if(lastIntroIndex!==introIndex){speak(tr(...intro[introIndex]),true);lastIntroIndex=introIndex}else speak(prompt());}}
 else if(guided){set(guideA,show?prompt():tr('You are typing steadily. Continue without voice.','आप अच्छा कर रहे हैं। बिना आवाज़ जारी रखें।'));set(guideB,tr('At least 10 minutes, 80% overall and recent accuracy.','कम से कम 10 मिनट, कुल और हाल की शुद्धता 80%।'));if(show)speak((engine.lastError?tr('Try again. ','फिर प्रयास करें। '):'')+prompt())}
 else if(p==='practice'){set(guideA,tr('Type the passage at your pace. This session is silent.','अपनी गति से पाठ टाइप करें। इस सत्र में आवाज़ नहीं है।'));set(guideB,tr('15 minutes · difficulty adapts after each session.','15 मिनट · कठिनाई हर सत्र के बाद बदलेगी।'))}
 if(!show)stopSpeech();
 const k=show?engine.key.toLowerCase():'',f=show?finger(k):-1;if(activeKey!==k){keyNodes.get(activeKey)?.classList.remove('active');keyNodes.get(k)?.classList.add('active');activeKey=k}if(activeFinger!==f){for(const i of [activeFinger,activeFinger===8?9:-1])fingers[i]?.classList.remove('active');for(const i of [f,f===8?9:-1])fingers[i]?.classList.add('active');activeFinger=f}
 set(past,(p==='assessment'?engine.typed.slice(Math.max(0,engine.pos-22),engine.pos).join(''):engine.text.slice(Math.max(0,engine.pos-22),engine.pos)));set(current,engine.key===' '?'␣':engine.key);set(future,engine.text.slice(engine.pos+1,engine.pos+105));current.classList.toggle('wrong',p!=='assessment'&&engine.lastError);
 start.hidden=!ready&&!engine.paused;set(start,ready?tr('Start 15-minute practice','15 मिनट का अभ्यास शुरू करें'):engine.text?tr('Resume','जारी रखें'):tr('Start 3-minute introduction','3 मिनट का परिचय शुरू करें'));pause.hidden=ready||engine.paused;assess.hidden=restart.hidden=!ready;voiceBtn.hidden=replay.hidden=!show;set(voiceBtn,voice?'Voice: on':'Voice: off');set(status,(focusLost?tr('Paused when you left the practice area. ','अभ्यास क्षेत्र छोड़ने पर रुका। '):'')+syncMessage+(!win.speechSynthesis&&show?' Voice unavailable; follow the on-screen instructions.':''));paintHistory();
 }
 function schedule(){if(!raf&&!closed)raf=win.requestAnimationFrame(()=>{raf=0;draw()})}
 function checkpoint(){try{onDraft(engine.snapshot())}catch{}lastCheckpoint=performance.now()}
 function complete(r){if(!r)return;lastResult=r;stopSpeech();try{onComplete(r);onDraft(null)}catch{}if(sync){syncMessage='Syncing session…';Promise.resolve().then(()=>sync(r)).then(()=>{if(!closed){syncMessage='Session synced.';schedule()}}).catch(()=>{if(!closed){syncMessage='Saved on this device; cloud sync will retry.';schedule()}})}}
 function pauseNow(){if(!engine.paused){complete(engine.tick());engine.pause();stopSpeech();checkpoint()}}
 function onVisibility(){if(doc.hidden){focusLost=true;pauseNow();schedule()}}
 function onBlur(){if(!engine.paused){focusLost=true;pauseNow();schedule()}}
 input.addEventListener('beforeinput',e=>{if(e.cancelable)e.preventDefault();if(engine.paused)return;complete(engine.tick());if(engine.paused){schedule();return}if(e.inputType==='deleteContentBackward')engine.backspace();else if(e.inputType==='insertText'&&e.data?.length===1&&!e.isComposing)engine.stroke(e.data);schedule()});
 input.addEventListener('input',()=>{input.value=''});input.addEventListener('paste',e=>e.preventDefault());input.addEventListener('drop',e=>e.preventDefault());
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault()}if(e.key==='Backspace'){e.preventDefault();if(!engine.paused){complete(engine.tick());engine.backspace();schedule()}}if(e.key==='Tab'&&!engine.paused){focusLost=true;pauseNow();schedule()}});
 doc.addEventListener('visibilitychange',onVisibility);win.addEventListener('blur',onBlur);
 interval=win.setInterval(()=>{if(!panel.isConnected){dispose();return}if(doc.hidden||panel.hidden||!panel.getClientRects().length){if(!engine.paused){focusLost=true;pauseNow();schedule()}return}if(!engine.paused){complete(engine.tick());if(performance.now()-lastCheckpoint>=15000)checkpoint();schedule()}},200);
 function dispose(){if(closed)return;pauseNow();checkpoint();closed=true;engine.pause();win.clearInterval(interval);if(raf)win.cancelAnimationFrame(raf);doc.removeEventListener('visibilitychange',onVisibility);win.removeEventListener('blur',onBlur);stopSpeech()}
 draw();return dispose;
}
return {Engine,mount,nextLevel,makeText,finger,pools,titles};
});
