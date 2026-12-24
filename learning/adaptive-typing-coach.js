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
const shifted={'!':'1','@':'2','#':'3','$':'4','%':'5','^':'6','&':'7','*':'8','(':'9',')':'0','_':'-','+':'=','{':'[','}':']','|':'\\',':':';','"':"'",'<':',','>':'.','?':'/','~':'`'};
const baseKey=k=>shifted[k]||(k||'').toLowerCase();
const needsShift=k=>Boolean(shifted[k])||/^[A-Z]$/.test(k||'');
const finger=k=>k===' '?8:groups.findIndex(g=>g.includes(baseKey(k)));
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
// A lesson is a series of short, achievable missions, not an endless random stream.
const introStages=[
 {title:['Find your home keys','होम कुंजियाँ पहचानें'],text:'fj fj dk dk sl sl a; a; fj dk ',lesson:['Sit upright, relax your wrists, and feel the raised bumps on F and J. Rest your fingers on A S D F and J K L semicolon.','सीधे बैठें, कलाई ढीली रखें। एफ और जे के उभरे निशान महसूस करें। उंगलियाँ ए एस डी एफ और जे के एल सेमीकोलन पर रखें।']},
 {title:['Both hands work together','दोनों हाथों का अभ्यास'],text:'asdf jkl; fdsa ;lkj asdf jkl; ',lesson:['Use the highlighted finger. Press a key gently, then return each finger to its home position.','चमक रही उंगली से कुंजी दबाएँ और हर बार होम रो पर वापस लौटें।']},
 {title:['Build your first rhythm','अपनी पहली लय बनाएँ'],text:'fj dk sl a; sad lad fall ask dad ',lesson:['Use a thumb for Space. Look at the screen, not your hands. Accuracy comes before speed.','स्पेस के लिए अंगूठा इस्तेमाल करें। नीचे कीबोर्ड पर नहीं, स्क्रीन पर देखें। पहले सही टाइप करें, फिर गति बढ़ाएँ।']}
];
const guidedMissions=[
 {title:['Find F and J','एफ और जे पहचानें'],text:'fj jf fj jf fj jf '},
 {title:['Left-hand control','बाएँ हाथ का नियंत्रण'],text:'as df fd sa ad sf '},
 {title:['Right-hand control','दाएँ हाथ का नियंत्रण'],text:'jk l; ;l kj jl k; '},
 {title:['Alternate both hands','दोनों हाथों की बारी'],text:'fj dk sl a; jf kd ls ;a '},
 {title:['Space and rhythm','स्पेस और लय'],text:'fj dk sl a; fj dk sl a; '},
 {title:['Real home-row words','होम रो के शब्द'],text:'sad lad fall ask dad salad '},
 {title:['Weak-key rescue','कमज़ोर कुंजियों पर अभ्यास'],text:null},
 {title:['Steady flow','स्थिर गति'],text:null}
];
function guidedText(mission,level,weak,rng){
 const m=guidedMissions[mission%guidedMissions.length]; if(level===0&&m.text)return m.text;
 if(mission%guidedMissions.length===6){const targets=Object.keys(weak).filter(k=>k!==' '&&pools[level].includes(k)&&weak[k]>0).sort((a,b)=>weak[b]-weak[a]).slice(0,4);if(targets.length){return Array.from({length:8},()=>pick(targets,rng)+pick([...pools[level]],rng)).join(' ')+' '}}
 return makeText(level,weak,rng);
}
class Engine{
 constructor({history=[],rng=Math.random,now=()=>performance.now()}={}){
 this.rng=rng;this.now=now;this.history=history;const last=history.filter(x=>x&&x.version===2&&x.kind!=='assessment').at(-1)||history.filter(x=>x?.version===2).at(-1);
 this.level=clamp(last?.nextLevel|0,0,11);this.weak=Object.create(null);for(const k of pools[11]+' ')if(Number.isFinite(last?.weak?.[k]))this.weak[k]=clamp(last.weak[k],0,100);
 this.phase=history.some(x=>x?.version===2&&((x.kind==='guided'&&x.seconds>=600&&x.accuracy>=80&&x.attempts>=30)||(['practice','assessment'].includes(x.kind)&&x.seconds===900)))?'ready':'intro';
 this.paused=true;this.elapsed=0;this.last=null;this.introStep=0;this.introHits=0;this.introStageHits=0;this.introStageStarted=0;this.resetStats();
 }
 resetStats(){this.attempts=0;this.hits=0;this.net=0;this.backspaces=0;this.recent=new Uint8Array(80);this.recentLen=0;this.recentPos=0;this.recentHits=0;this.pos=0;this.text='';this.marks=[];this.typed=[];this.lastError=false;this.streak=0;this.speechQuiet=false;this.weakRound=Object.create(null);this.started=this.now();this.bestStreak=0;this.mission=0;this.missionAttempts=0;this.missionHits=0;this.roundsCompleted=0;this.lastMission=null;}
 begin(kind=this.phase){if(['practice','assessment'].includes(kind)&&this.phase!=='ready')return false;if(!['intro','guided','practice','assessment'].includes(kind))return false;this.phase=kind;this.elapsed=0;this.resetStats();this.roundLevel=this.level;this.paused=false;this.last=this.now();if(kind==='intro'){this.introStep=0;this.introHits=0;this.introStageHits=0;this.introStageStarted=0;}this.text=kind==='intro'?introStages[this.introStep].text:kind==='guided'?guidedText(this.mission,this.level,this.weak,this.rng):makeText(kind==='assessment'?11:this.level,this.weak,this.rng);return true}
 resume(){if(!this.paused||this.phase==='ready')return false;if(!this.text)return this.begin(this.phase);this.paused=false;this.last=this.now();return true}
 pause(){this.paused=true;this.last=null}
 snapshot(){if(this.phase==='ready'||!this.text)return null;return {version:2,savedAt:new Date().toISOString(),phase:this.phase,roundLevel:this.roundLevel,elapsed:this.elapsed,introHits:this.introHits,introStep:this.introStep,introStageHits:this.introStageHits,introStageStarted:this.introStageStarted,bestStreak:this.bestStreak,mission:this.mission,missionAttempts:this.missionAttempts,missionHits:this.missionHits,roundsCompleted:this.roundsCompleted,lastMission:this.lastMission,text:this.text,pos:this.pos,marks:this.marks.slice(),typed:this.typed.slice(),attempts:this.attempts,hits:this.hits,net:this.net,backspaces:this.backspaces,streak:this.streak,recent:Array.from(this.recent),recentLen:this.recentLen,recentPos:this.recentPos,recentHits:this.recentHits,weak:{...this.weak},speechQuiet:this.speechQuiet}}
 restore(d){
  if(!d||d.version!==2||!['intro','guided','practice','assessment'].includes(d.phase)||typeof d.text!=='string'||d.text.length<1||d.text.length>1000||![...d.text].every(c=>pools[11].includes(c)||c===' ')||!Number.isInteger(d.pos)||d.pos<0||d.pos>=d.text.length||!Number.isFinite(d.elapsed)||d.elapsed<0||d.elapsed>86400||!Number.isInteger(d.roundLevel)||d.roundLevel<0||d.roundLevel>11||!Array.isArray(d.marks)||d.marks.length!==d.pos||!d.marks.every(v=>typeof v==='boolean')||!Array.isArray(d.typed)||d.typed.length!==d.pos||!d.typed.every(v=>typeof v==='string'&&v.length===1)||!Array.isArray(d.recent)||d.recent.length!==80||!d.recent.every(x=>x===0||x===1)||!Number.isInteger(d.recentLen)||d.recentLen<0||d.recentLen>80||!Number.isInteger(d.recentPos)||d.recentPos<0||d.recentPos>=80||!Number.isInteger(d.recentHits)||d.recentHits<0||d.recentHits>d.recentLen)return false;
  if(['practice','assessment'].includes(d.phase)&&this.phase!=='ready')return false;
  if(d.phase==='intro'&&(this.phase==='ready'||!Number.isInteger(d.introStep)||d.introStep<0||d.introStep>2||!Number.isInteger(d.introStageHits)||d.introStageHits<0||d.introStageHits>1000000||!Number.isFinite(d.introStageStarted)||d.introStageStarted<0||d.introStageStarted>d.elapsed))return false;
  if(!['attempts','hits','net','backspaces','streak','introHits'].every(k=>Number.isInteger(d[k])&&d[k]>=0&&d[k]<=1000000)||d.hits>d.attempts||d.net>d.hits)return false;
  if(d.savedAt&&this.history.at(-1)?.completedAt&&d.savedAt<this.history.at(-1).completedAt)return false;
  this.phase=d.phase;this.roundLevel=d.roundLevel;this.level=d.roundLevel;this.elapsed=d.elapsed;this.introHits=d.introHits;this.text=d.text;this.pos=d.pos;this.marks=d.marks.slice();this.typed=d.typed.slice();this.attempts=d.attempts;this.hits=d.hits;this.net=d.net;this.backspaces=d.backspaces;this.streak=d.streak;this.recent=Uint8Array.from(d.recent);this.recentLen=d.recentLen;this.recentPos=d.recentPos;this.recentHits=d.recentHits;this.speechQuiet=!!d.speechQuiet;this.paused=true;this.last=null;this.introStep=d.introStep||0;this.introStageHits=d.introStageHits||0;this.introStageStarted=d.introStageStarted||0;for(const k of ['bestStreak','mission','missionAttempts','missionHits','roundsCompleted'])this[k]=Number.isInteger(d[k])&&d[k]>=0&&d[k]<=1000000?d[k]:0;this.lastMission=null;
  for(const k of pools[11]+' ')if(Number.isFinite(d.weak?.[k]))this.weak[k]=clamp(d.weak[k],0,100);
  return true;
 }
 get key(){return this.text[this.pos]||' '}
 get accuracy(){return percent(this.hits,this.attempts)}
 get recentAccuracy(){return percent(this.recentHits,this.recentLen)}
 get wpm(){return this.elapsed>0?this.net*12/this.elapsed:0}
 get guidance(){return this.phase==='intro'||this.phase==='guided'&&!this.speechQuiet}
 get limit(){return this.phase==='intro'?180:this.phase==='guided'?600:900}
 tick(holdCue=false){if(this.paused||this.last===null)return null;const t=this.now();this.elapsed+=Math.max(0,(t-this.last)/1000);this.last=t;
 if(!holdCue&&this.phase==='intro'&&this.elapsed-this.introStageStarted>=60&&this.introStageHits>=8){
  if(this.introStep===2){this.begin('guided');return null}
  this.introStep++;this.introStageStarted=this.elapsed;this.introStageHits=0;this.text=introStages[this.introStep].text;this.pos=0;this.marks=[];this.typed=[];this.streak=0;this.lastError=false;this.lastMission=null;return null;
 }
 if(!holdCue&&this.phase==='guided'&&this.elapsed>=600&&this.attempts>=30&&this.accuracy>=80&&this.recentAccuracy>=80)return this.finish();
 if(['practice','assessment'].includes(this.phase)&&this.elapsed>=900){this.elapsed=900;return this.finish()}return null}
 stroke(c){if(this.paused||this.phase==='ready'||typeof c!=='string'||c.length!==1||(!/^[ -~]$/.test(c)&&c!=='\n'))return false;
 if(c==='\n')c=' ';const k=this.key,hit=c===k;this.attempts++;this.hits+=+hit;this.streak=hit?this.streak+1:0;this.bestStreak=Math.max(this.bestStreak,this.streak);this.missionAttempts++;this.missionHits+=+hit;this.lastError=!hit;
 if(this.recentLen===80)this.recentHits-=this.recent[this.recentPos];else this.recentLen++;this.recent[this.recentPos]=+hit;this.recentHits+=+hit;this.recentPos=(this.recentPos+1)%80;
 if(!hit){this.weak[k]=Math.min(100,(this.weak[k]||0)+1);this.weakRound[k]=(this.weakRound[k]||0)+1}else if(this.streak%12===0&&this.weak[k])this.weak[k]--;
 if(this.phase==='intro'&&hit){this.introHits++;this.introStageHits++;}
 if(hit||this.phase==='assessment'){this.marks[this.pos]=hit;this.typed[this.pos]=c;this.pos++;this.net+=+hit;if(this.pos>=this.text.length){const a=percent(this.missionHits,this.missionAttempts);this.roundsCompleted++;this.lastMission={accuracy:a,passed:a>=80,number:this.roundsCompleted};if(this.phase==='guided'&&a>=80)this.mission++;this.missionAttempts=this.missionHits=0;this.pos=0;this.marks=[];this.typed=[];this.text=this.phase==='intro'?introStages[this.introStep].text:this.phase==='guided'?guidedText(this.mission,this.roundLevel,this.weak,this.rng):makeText(this.phase==='assessment'?11:this.roundLevel,this.weak,this.rng)}}
 if(this.phase==='guided'){if(this.recentLen>=24&&this.recentAccuracy>=94&&this.streak>=16)this.speechQuiet=true;if(this.recentLen>=24&&this.recentAccuracy<82)this.speechQuiet=false;}
 return hit}
 backspace(){if(this.paused||this.phase==='ready'||this.phase==='intro'||this.phase==='guided'||this.pos===0)return false;this.pos--;this.net=Math.max(0,this.net-(this.marks[this.pos]?1:0));this.marks.length=this.pos;this.typed.length=this.pos;this.backspaces++;this.lastError=false;return true}
 finish(){const kind=this.phase,level=this.roundLevel??this.level;const n=kind==='practice'?nextLevel(level,this.accuracy,this.wpm,this.recentAccuracy,this.attempts):level;
 const r={version:2,id:uuid(),kind,level,nextLevel:n,seconds:Math.floor(this.elapsed),attempts:this.attempts,correct:this.hits,net:this.net,backspaces:this.backspaces,accuracy:+this.accuracy.toFixed(2),recentAccuracy:+this.recentAccuracy.toFixed(2),wpm:+this.wpm.toFixed(2),weak:{...this.weak},completedAt:new Date().toISOString()};
 this.history=[...this.history,r].slice(-100);this.level=n;this.phase='ready';this.paused=true;this.last=null;return r}
}
/* One cue owns one highlighted key. A stale speech callback can never release a newer cue. */
class CueFlow{
 constructor({synth=null,Utterance=null,setTimer=(fn,ms)=>setTimeout(fn,ms),clearTimer=id=>clearTimeout(id),onState=()=>{},onBuffered=()=>{}}={}){
  Object.assign(this,{synth,Utterance,setTimer,clearTimer,onState,onBuffered});this.id=0;this.cue=null;this.state='idle';this.timer=null;this.buffer=null;this.unavailable=false;this.failedLanguages=new Set();
 }
 _state(next){this.state=next;this.onState(next,this.cue)}
 _invalidate(){this.id++;if(this.timer!==null){this.clearTimer(this.timer);this.timer=null}if(this.cue?.enabled&&(this.state==='starting'||this.state==='speaking'))try{this.synth?.cancel()}catch{}}
 cancel(){this._invalidate();this.cue=null;this.buffer=null;this._state('idle')}
 present(cue,{force=false}={}){
  if(!cue){if(this.cue)this.cancel();return}
  if(!force&&this.cue?.token===cue.token&&this.cue.lang===cue.lang&&this.cue.enabled===cue.enabled)return;
  this._invalidate();this.cue=cue;this.buffer=null;this.unavailable=false;const id=this.id;
  if(!cue.enabled){this._state('ready');return}
  if(!this.synth||!this.Utterance||this.failedLanguages.has(cue.lang)){this.unavailable=true;this._state('ready');return}
  const finish=(failed=false)=>{if(this.id!==id||!this.cue||this.state==='ready')return;if(this.timer!==null){this.clearTimer(this.timer);this.timer=null}if(failed){this.unavailable=true;this.failedLanguages.add(cue.lang);this._invalidate()}const buffered=this.buffer;this.buffer=null;this._state('ready');if(buffered!==null)this.onBuffered(buffered,cue.token)};
  try{
   const u=new this.Utterance(cue.text);u.lang=cue.lang==='hi'?'hi-IN':'en-IN';u.rate=cue.rate||1;u.volume=1;
   const voices=this.synth.getVoices?.()||[];const matching=voices.find(v=>String(v.lang).toLowerCase()===u.lang.toLowerCase())||voices.find(v=>String(v.lang).toLowerCase().startsWith(cue.lang+'-'));
   if(matching)u.voice=matching;else if(voices.length){this.unavailable=true;this._state('ready');return}
   u.onstart=()=>{if(this.id===id&&this.state==='starting')this._state('speaking')};
   u.onend=()=>finish(false);u.onerror=()=>finish(true);
   this._state('starting');
   this.timer=this.setTimer(()=>finish(true),Math.min(22000,Math.max(4500,cue.text.length*95+1800)));
   this.synth.speak(u);
  }catch{finish(true)}
 }
 receive(key){
  if(this.state==='starting'||this.state==='speaking'){
   if(key===this.cue?.key){if(this.buffer===null){this.buffer=key;this.onState(this.state,this.cue);return 'buffered'}return 'already-buffered'}
   return 'listen';
  }
  return 'accept';
 }
 takeBuffered(){const key=this.buffer;this.buffer=null;return key}
 retry(lang){this.failedLanguages.delete(lang)}
}
const hindiLetters={a:'ए',b:'बी',c:'सी',d:'डी',e:'ई',f:'एफ़',g:'जी',h:'एच',i:'आई',j:'जे',k:'के',l:'एल',m:'एम',n:'एन',o:'ओ',p:'पी',q:'क्यू',r:'आर',s:'एस',t:'टी',u:'यू',v:'वी',w:'डब्ल्यू',x:'एक्स',y:'वाय',z:'ज़ेड',' ':'स्पेस',';':'सेमीकोलन',',':'कॉमा','.':'डॉट','/':'स्लैश','?':'प्रश्न चिह्न',':':'कोलन','!':'विस्मय चिह्न','-':'हाइफ़न'};
function spokenKey(k,lang){if(lang==='hi')return hindiLetters[k.toLowerCase()]||k;return {' ':'Space',';':'semicolon',',':'comma','.':'period','/':'slash','?':'question mark',':':'colon','!':'exclamation mark','-':'hyphen'}[k]||k.toUpperCase()}
const css=`
.gwg-coach{--gc-accent:var(--mm-accent,#286950);--gc-soft:var(--mm-accent-soft,#e3f2e9);--gc-border:var(--mm-border,#b7c9bf);color:inherit;max-width:1024px;margin:auto}
.gwg-coach *{box-sizing:border-box}.gc-top,.gc-actions,.gc-metrics{display:flex;flex-wrap:wrap;align-items:center;gap:9px}.gc-top{justify-content:space-between}.gc-metrics{margin:14px 0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}.gc-metric{padding:10px;border:1px solid var(--gc-border);border-radius:10px}.gc-metric strong{display:block;font-size:1.3rem;font-variant-numeric:tabular-nums}.gc-metric small{font-size:.8rem}.gc-progress{width:100%;height:8px;accent-color:var(--gc-accent)}.gc-guide{padding:12px;background:var(--gc-soft);border-radius:10px;line-height:1.55;margin:10px 0}.gc-guide p{margin:4px 0}.gc-keys{display:grid;gap:5px;margin:12px auto;max-width:720px}.gc-row{display:flex;justify-content:center;gap:4px}.gc-key{display:grid;place-items:center;min-width:0;width:8%;height:clamp(28px,5vw,44px);border:1px solid var(--gc-border);border-radius:6px;font-size:clamp(10px,2.2vw,15px);font-weight:650;position:relative}.gc-key.home:after{content:'';width:12px;height:2px;background:currentColor;position:absolute;bottom:4px}.gc-key.space{width:45%}.gc-key.active{background:#28704e;color:white;outline:2px solid #8ccc9d;outline-offset:1px}.gc-hands{display:flex;justify-content:center;gap:clamp(12px,6vw,60px);margin:14px 0}.gc-hand{position:relative;display:flex;align-items:end;gap:4px;border-bottom:24px solid #b9d5c4;border-radius:0 0 28px 28px;padding:5px 10px;max-width:48%}.gc-finger{display:grid;place-items:center;min-width:17px;width:clamp(20px,5vw,39px);height:var(--h);border-radius:20px 20px 5px 5px;background:#dbece3;color:#1b4835;transition:transform .12s,background .12s;font-size:12px}.gc-finger.active{background:#28704e;color:white;transform:translateY(-8px)}.gc-thumb{height:29px;transform:rotate(-20deg);border-radius:18px}.gc-thumb.active{transform:translateY(-6px) rotate(-20deg)}.gc-stream{font:clamp(17px,2.6vw,23px)/1.75 ui-monospace,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;min-height:95px;border:1px solid var(--gc-border);padding:12px;border-radius:10px;letter-spacing:.04em}.gc-past{opacity:.55}.gc-current{background:var(--gc-soft);color:inherit;border-bottom:3px solid var(--gc-accent);font-weight:bold}.gc-current.wrong{background:#f5c7c7;color:#8c2020}.gc-input{width:100%;margin:10px 0;padding:12px;border:1px solid var(--gc-border);border-radius:8px;font-size:16px;color:inherit;background:transparent}.gc-actions button[hidden],.gc-guide[hidden],.gc-keys[hidden],.gc-hands[hidden],.gc-stream[hidden],.gc-input[hidden]{display:none!important}.gc-history{font-size:.9rem;line-height:1.7;margin-top:14px}.gc-status{font-size:.86rem;margin-top:7px}.gc-error{color:#b45309}@media(max-width:480px){.gc-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.gc-row{gap:2px}.gc-hand{gap:2px;padding:4px}.gc-finger{width:19px}}@media(prefers-reduced-motion:reduce){.gc-finger{transition:none}}
`;
const engagementCSS=`
.gwg-coach{--gc-success:#2e7456;--gc-success-soft:#e4f3ea;--gc-warn:#9a5429;--gc-warn-soft:#fff0df}
.gc-journey{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:13px 0}.gc-stage{padding:9px;border:1px solid var(--gc-border);border-radius:9px;font-size:.82rem;line-height:1.3;text-align:center}.gc-stage.active{background:var(--gc-soft);border-color:#50936d;font-weight:700}.gc-stage.done{color:var(--gc-success);border-color:#9ec7ad}.gc-challenge{border:1px solid var(--gc-border);border-radius:13px;padding:12px 14px;margin:10px 0}.gc-challenge-header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}.gc-chip{font-size:.76rem;background:var(--gc-soft);padding:5px 9px;border-radius:99px}.gc-mission-progress{width:100%;accent-color:var(--gc-success);height:8px;margin:8px 0;display:block}.gc-challenge-stats{font-size:.82rem;opacity:.9}.gc-guide{background:var(--gc-soft);border:1px solid var(--gc-border);padding:13px}.gc-cue-card{display:flex;align-items:center;gap:16px;padding:8px;border:1px solid transparent;border-radius:10px;margin-bottom:8px}.gc-cue-card.listening{border-color:#c59b61}.gc-cue-card.turn{border-color:#5c9c77}.gc-target{display:grid;place-items:center;min-width:65px;min-height:65px;padding:5px 9px;background:#286950;color:#fff;border-radius:11px;box-shadow:0 4px 0 #194b37;font:700 clamp(21px,5vw,32px) ui-monospace,Consolas,monospace}.gc-cue-content{flex:1;min-width:0;display:grid;gap:4px}.gc-cue-label{font-size:1rem}.gc-cue-finger{font-size:.82rem;opacity:.85}.gc-cue-state{font-weight:700;font-size:.87rem}.gc-row{gap:4px}.gc-key{transition:background .12s,transform .12s,outline .12s;box-shadow:0 2px 0 var(--gc-border);height:clamp(32px,5vw,48px)}.gc-key.active{outline:3px solid #65ad81;outline-offset:1px;box-shadow:0 3px 0 #20583e;transform:translateY(-2px)}.gc-key.hit{background:#acd8b9;color:#234a34}.gc-key.bad{background:#f3bfb9;color:#8d2727;outline:2px solid #cc665b}.gc-shift{width:11%;font-size:.7rem}.gc-hands{gap:clamp(12px,4vw,42px)}.gc-hand-group{text-align:center;max-width:48%}.gc-hand-group .gc-hand{max-width:100%;padding:5px 8px;border-bottom:25px solid #b9d5c4}.gc-hand-label{font-size:.72rem;display:block;margin-top:5px}.gc-finger.active{transform:translateY(-12px) scale(1.08);box-shadow:0 0 0 3px #aad6b8}.gc-thumb{font-size:8px;min-width:25px}.gc-feedback{min-height:38px;padding:9px 11px;border-radius:9px;margin:8px 0;font-weight:650;font-size:.88rem;border:1px solid var(--gc-border);background:transparent}.gc-feedback.good{background:var(--gc-success-soft);color:#235d3d;border-color:#98c6a6}.gc-feedback.wrong{background:var(--gc-warn-soft);color:#874721;border-color:#dfb992}.gc-stage[hidden],.gc-challenge[hidden],.gc-journey[hidden],.gc-cue-card[hidden],.gc-feedback[hidden]{display:none!important}
@media(max-width:520px){.gc-journey{gap:4px}.gc-stage{font-size:.72rem;padding:6px}.gc-cue-card{gap:10px;padding:5px}.gc-target{min-width:48px;min-height:48px}.gc-hand-group .gc-hand{gap:2px;padding:4px}.gc-thumb{min-width:16px;font-size:6px}.gc-key{height:35px}.gc-shift{font-size:.61rem}}@media(prefers-reduced-motion:reduce){.gc-key,.gc-finger{transition:none}}
`;
function mount(panel,{hindi=false,history=[],draft=null,onDraft=()=>{},onComplete=()=>{},sync=null}={}){
 panel.replaceChildren();const doc=panel.ownerDocument,win=doc.defaultView;const engine=new Engine({history});engine.restore(draft);let lang=hindi?'hi':'en',voice=true,closed=false,raf=0,interval=0,activeKey='',activeFinger=-1,lastPhase='',lastResult=null,focusLost=false,syncMessage='',lastHistory=null,lastCheckpoint=0,serial=0,cueToken='',introSpokenStage=-1,lastResultMessage='',feedbackKind='',flashKey='',flashUntil=0,paintedFlash='',paintedFlashKind='',forceGuideUntil=0,lastActivity=0,lastWaitingHint='';
 const tr=(a,b)=>lang==='hi'?b:a;const el=(tag,txt,parent,cls)=>{const n=doc.createElement(tag);if(txt!==null)n.textContent=txt;if(cls)n.className=cls;parent.append(n);return n};
 const main=el('div',null,panel,'gwg-coach');el('style',css+engagementCSS,main);const top=el('div',null,main,'gc-top'),heading=el('h3','Personal Typing Coach',top),controlsTop=el('div',null,top,'gc-actions');
 const button=(title,fn,parent)=>{const b=el('button',title,parent,'mm-btn mm-btn-secondary');b.type='button';b.addEventListener('click',fn);return b};
 const flow=new CueFlow({synth:win.speechSynthesis,Utterance:win.SpeechSynthesisUtterance,setTimer:(fn,ms)=>win.setTimeout?win.setTimeout(fn,ms):setTimeout(fn,ms),clearTimer:id=>win.clearTimeout?win.clearTimeout(id):clearTimeout(id),onState:()=>schedule(),onBuffered:(key,token)=>{if(!closed&&!engine.paused&&token===cueToken&&key===engine.key)commitStroke(key,true)}});
 function flushBuffered(){const b=flow.takeBuffered();if(b!==null&&!engine.paused&&b===engine.key)commitStroke(b,true,false)}
 const toggleLang=button('हिन्दी / English',()=>{flushBuffered();lang=lang==='en'?'hi':'en';introSpokenStage=-1;serial++;draw();if(!engine.paused)input.focus()},controlsTop);
 const voiceBtn=button('Voice: on',()=>{flushBuffered();voice=!voice;if(voice)flow.retry(lang);serial++;draw();if(!engine.paused)input.focus()},controlsTop);
 const replay=button('Replay voice',()=>{if(showGuide()&&!engine.paused){flushBuffered();flow.retry(lang);serial++;introSpokenStage=-1;draw();input.focus()}},controlsTop);
 const help=button('Coach help',()=>{if(engine.phase==='guided'&&!engine.paused){forceGuideUntil=engine.attempts+12;serial++;draw();input.focus()}},controlsTop);
 const state=el('div','',main,'gc-status');const progress=el('progress',null,main,'gc-progress');progress.max=100;progress.setAttribute('aria-label','Session progress');
 const journey=el('div',null,main,'gc-journey');const stageNodes=[];for(const [a,b] of [['Learn the fingers','उंगलियों की पहचान'],['Guided mastery','निर्देशित अभ्यास'],['Independent practice','स्वतंत्र अभ्यास']]){const n=el('span',a,journey,'gc-stage');stageNodes.push([n,a,b])}
 const challenge=el('div',null,main,'gc-challenge'),challengeHeader=el('div',null,challenge,'gc-challenge-header'),missionTitle=el('strong','',challengeHeader),missionCount=el('span','',challengeHeader,'gc-chip'),missionProgress=el('progress',null,challenge,'gc-mission-progress');missionProgress.max=100;missionProgress.setAttribute('aria-label','Current drill progress');const challengeStats=el('div','',challenge,'gc-challenge-stats');
 const metrics=el('div',null,main,'gc-metrics'),values=[];for(const name of ['Time','Accuracy','Recent accuracy','Net WPM']){const box=el('div',null,metrics,'gc-metric');el('small',name,box);values.push(el('strong','—',box))}
 const guide=el('div',null,main,'gc-guide'),cueCard=el('div',null,guide,'gc-cue-card'),target=el('div','',cueCard,'gc-target'),cueContent=el('div',null,cueCard,'gc-cue-content'),cueLabel=el('strong','',cueContent,'gc-cue-label'),cueFinger=el('span','',cueContent,'gc-cue-finger'),guideA=el('p','',guide),guideB=el('p','',guide,'gc-cue-state');
 const keyboard=el('div',null,main,'gc-keys'),keyNodes=new Map();let shiftLeft,shiftRight;
 for(const row of ['1234567890-','qwertyuiop','asdfghjkl;','zxcvbnm,./',' ']){const line=el('div',null,keyboard,'gc-row');if(row==='zxcvbnm,./')shiftLeft=el('span','Shift',line,'gc-key gc-shift');for(const k of row){const n=el('span',fmt(k).toUpperCase(),line,'gc-key'+(k===' '?' space':'')+('fj'.includes(k)&&k!==' '?' home':''));n.title=finger(k)>=0?names[finger(k)]:'';n.style.setProperty('--finger-zone',String(finger(k)));keyNodes.set(k,n)}if(row==='zxcvbnm,./')shiftRight=el('span','Shift',line,'gc-key gc-shift')}
 const hands=el('div',null,main,'gc-hands'),fingers=[];for(let side=0;side<2;side++){const group=el('div',null,hands,'gc-hand-group');const hand=el('div',null,group,'gc-hand');if(side)fingers[8]=el('span','Space',hand,'gc-finger gc-thumb');for(let j=0;j<4;j++){const i=side*4+j,f=el('span',home[i].toUpperCase(),hand,'gc-finger');f.style.setProperty('--h',[42,57,65,53,53,65,57,42][i]+'px');f.title=names[i];fingers[i]=f}if(!side)fingers[9]=el('span','Space',hand,'gc-finger gc-thumb');el('small',side?'Right hand':'Left hand',group,'gc-hand-label')}
 const feedback=el('div','',main,'gc-feedback');feedback.setAttribute('aria-live','polite');
 const stream=el('div',null,main,'gc-stream'),past=el('span','',stream,'gc-past'),current=el('span','',stream,'gc-current'),future=el('span','',stream);
 const input=el('input',null,main,'gc-input');input.type='text';input.autocomplete='off';input.autocapitalize='off';input.spellcheck=false;input.setAttribute('aria-label','Type the practice text');input.placeholder='Click here and type on your keyboard';
 const actions=el('div',null,main,'gc-actions'),start=button('Start',()=>{if(engine.phase==='ready')engine.begin('practice');else engine.resume();focusLost=false;lastActivity=performance.now();serial++;introSpokenStage=-1;draw();input.focus()},actions),pause=button('Pause',()=>{pauseNow();draw()},actions),assess=button('Silent 15-minute assessment',()=>{if(engine.begin('assessment')){serial++;lastResultMessage='';draw();input.focus()}},actions),restart=button('Guided refresher',()=>{if(engine.phase==='ready'){engine.begin('guided');serial++;lastResultMessage='';draw();input.focus()}},actions);
 const status=el('div','',main,'gc-status');status.setAttribute('role','status');const results=el('div','',main,'gc-history');
 function set(n,t){if(n.textContent!==t)n.textContent=t}
 function showGuide(){return engine.phase==='intro'||engine.phase==='guided'&&(engine.guidance||engine.attempts<forceGuideUntil)}
 function fingerName(k){const i=finger(k);return i>=0?tr(names[i]+(i===8?'':' finger'),hindiNames[i]+(i===8?'':' उंगली')):tr('matching finger','सही उंगली')}
 function prompt(){return tr('Press '+fmt(engine.key).toUpperCase()+' with your '+fingerName(engine.key)+'. Return to home row.',fingerName(engine.key)+' से '+fmt(engine.key).toUpperCase()+' दबाएँ और होम रो पर लौटें।')}
 function shortVoice(){const k=spokenKey(engine.key,lang),i=finger(engine.key),f=i>=0?tr(names[i],hindiNames[i]):tr('matching finger','सही उंगली');return tr(k+', '+f+'.',k+'। '+f+'।')}
 function paintHistory(){const latest=lastResult||engine.history.at(-1);if(latest===lastHistory)return;lastHistory=latest;if(!latest){set(results,'');return}const weak=Object.entries(latest.weak||{}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>fmt(k)+' ('+v+')').join(', ');set(results,'Latest '+latest.kind+' · '+latest.accuracy+'% accuracy · '+latest.wpm+' WPM · Next: '+titles[engine.level]+(weak?' · Review: '+weak:'')+' · '+engine.history.length+' saved session(s). '+(latest.kind==='assessment'?'Practice estimate only, not an official SSC score.':''))}
 function renderMission(p,ready){const introMode=p==='intro';challenge.hidden=ready||p==='assessment';journey.hidden=p==='assessment';const stage=p==='intro'?0:p==='guided'?1:2;
 for(let i=0;i<stageNodes.length;i++){const [n,a,b]=stageNodes[i];set(n,(i<stage?'✓ ':i===stage?'● ':'○ ')+tr(a,b));n.classList.toggle('active',i===stage);n.classList.toggle('done',i<stage)}
 if(introMode){const m=introStages[engine.introStep];set(missionTitle,tr(...m.title));set(missionCount,tr('Step ','चरण ')+(engine.introStep+1)+'/3');missionProgress.value=Math.min(100,Math.min((engine.elapsed-engine.introStageStarted)/60,engine.introStageHits/8)*100);set(challengeStats,tr('Correct actions ','सही कुंजियाँ ')+Math.min(8,engine.introStageHits)+'/8 · '+tr('Step time ','समय ')+Math.min(60,Math.floor(engine.elapsed-engine.introStageStarted))+'/60s')}
 else if(p==='guided'){const m=guidedMissions[engine.mission%guidedMissions.length];set(missionTitle,tr(...m.title));set(missionCount,tr('Drills completed ','पूर्ण अभ्यास ')+engine.roundsCompleted);missionProgress.value=100*engine.pos/Math.max(1,engine.text.length);set(challengeStats,tr('Current streak ','लगातार सही ')+engine.streak+' · '+tr('Best ','श्रेष्ठ ')+engine.bestStreak+' · '+tr('Aim for 80%+ overall and recent','कुल और हाल की शुद्धता 80%+'))}
 else if(p==='practice'){set(missionTitle,tr('Personal practice challenge','व्यक्तिगत अभ्यास'));set(missionCount,tr('Passages ','अनुच्छेद ')+engine.roundsCompleted);missionProgress.value=100*engine.pos/Math.max(1,engine.text.length);set(challengeStats,tr('Current streak ','लगातार सही ')+engine.streak+' · '+tr('Best ','श्रेष्ठ ')+engine.bestStreak+' · '+tr('Aim for 94%+','लक्ष्य 94%+'))}
 }
 function draw(){if(closed)return;const p=engine.phase,ready=p==='ready',introMode=p==='intro',guided=p==='guided',show=showGuide()&&!ready,elapsed=Math.floor(engine.elapsed);
 if(lastPhase!==p){flow.cancel();serial++;lastPhase=p;introSpokenStage=-1;lastResultMessage='';feedbackKind=''}
 set(heading,tr('Personal Typing Coach','व्यक्तिगत टाइपिंग प्रशिक्षक'));set(state,ready?tr('Ready for your next session · ','अगले सत्र के लिए तैयार · ')+titles[engine.level]:tr(({intro:'Interactive introduction',guided:'Guided practice',practice:'Independent practice',assessment:'Silent assessment'})[p],({intro:'परिचय',guided:'निर्देशित अभ्यास',practice:'स्वतंत्र अभ्यास',assessment:'मौन मूल्यांकन'})[p])+' · '+titles[engine.level]+(engine.paused?' · Paused':''));
 progress.value=ready?100:introMode?(100/3)*(engine.introStep+Math.min(1,(engine.elapsed-engine.introStageStarted)/60,engine.introStageHits/8)):Math.min(100,100*engine.elapsed/engine.limit);set(values[0],Math.floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0'));set(values[1],engine.attempts?engine.accuracy.toFixed(1)+'%':'—');set(values[2],engine.recentLen?engine.recentAccuracy.toFixed(1)+'%':'—');set(values[3],elapsed?engine.wpm.toFixed(1):'0.0');renderMission(p,ready);
 guide.hidden=ready||p==='assessment';cueCard.hidden=!show;keyboard.hidden=hands.hidden=!show;stream.hidden=input.hidden=ready;input.disabled=engine.paused||ready;
 if(show){set(target,fmt(engine.key).toUpperCase());set(cueLabel,prompt());set(cueFinger,fingerName(engine.key)+(needsShift(engine.key)?tr(' · Use opposite Shift',' · विपरीत शिफ्ट'):''));
  set(guideA,introMode?tr(...introStages[engine.introStep].lesson):tr('Press the highlighted key. Your coach waits for you.','चमकती कुंजी दबाएँ। प्रशिक्षक आपके उत्तर की प्रतीक्षा करता है।'));
 }else if(guided)set(guideA,tr('You are ready to practise without voice. Keep a steady rhythm.','अब बिना आवाज़ अभ्यास करें। स्थिर लय बनाए रखें।'));
 else if(p==='practice')set(guideA,tr('Type at your own pace. No voice, no finger hints.','अपनी गति से पाठ टाइप करें। आवाज़ और उंगली के संकेत नहीं हैं।'));
 const k=show?baseKey(engine.key):'',f=show?finger(engine.key):-1;
 if(activeKey!==k){keyNodes.get(activeKey)?.classList.remove('active');keyNodes.get(k)?.classList.add('active');activeKey=k}if(activeFinger!==f){for(const i of [activeFinger,activeFinger===8?9:-1])fingers[i]?.classList.remove('active');for(const i of [f,f===8?9:-1])fingers[i]?.classList.add('active');activeFinger=f}
 shiftLeft?.classList.toggle('active',show&&needsShift(engine.key)&&f>=4);shiftRight?.classList.toggle('active',show&&needsShift(engine.key)&&f>=0&&f<4);
 const nextFlash=show&&performance.now()<flashUntil?flashKey:'',nextFlashKind=nextFlash?feedbackKind:'';if(paintedFlash!==nextFlash||paintedFlashKind!==nextFlashKind){const old=keyNodes.get(paintedFlash);old?.classList.remove('hit');old?.classList.remove('bad');const node=keyNodes.get(nextFlash);if(nextFlashKind==='good')node?.classList.add('hit');else if(nextFlashKind==='wrong')node?.classList.add('bad');paintedFlash=nextFlash;paintedFlashKind=nextFlashKind}
 set(past,(p==='assessment'?engine.typed.slice(Math.max(0,engine.pos-22),engine.pos).join(''):engine.text.slice(Math.max(0,engine.pos-22),engine.pos)));set(current,engine.key===' '?'␣':engine.key);set(future,engine.text.slice(engine.pos+1,engine.pos+105));current.classList.toggle('wrong',p!=='assessment'&&engine.lastError);
 // DOM target and finger are painted BEFORE requesting this exact speech cue.
 if(show&&!engine.paused){cueToken=[p,engine.introStep,engine.mission,engine.roundsCompleted,engine.pos,engine.key,serial].join('|');let spoken=shortVoice();
  if(introMode&&introSpokenStage!==engine.introStep){spoken=tr(...introStages[engine.introStep].lesson)+' '+spoken;introSpokenStage=engine.introStep}
  flow.present({token:cueToken,key:engine.key,lang,enabled:voice,text:spoken,rate:introMode?.93:1.03});
 }else{cueToken='';if(flow.cue)flow.cancel()}
 const listening=show&&!engine.paused&&(flow.state==='starting'||flow.state==='speaking');cueCard.classList.toggle('listening',listening);cueCard.classList.toggle('turn',show&&!engine.paused&&!listening);
 if(show)set(guideB,engine.paused?tr('Press Start or Resume when ready.','तैयार होने पर शुरू करें।'):flow.buffer!==null?tr('Correct key received — wait for the cue to finish.','सही कुंजी मिली — निर्देश पूरा होने दें।'):listening?tr('LISTEN · This key stays highlighted.','सुनें · यही कुंजी चमकती रहेगी।'):tr('YOUR TURN · Press the highlighted key.','आपकी बारी · चमकती कुंजी दबाएँ।'));
 else if(guided)set(guideB,tr('Minimum 10 minutes, both accuracy measures ≥80%.','कम से कम 10 मिनट, दोनों शुद्धता माप ≥80%।'));
 else if(p==='practice')set(guideB,tr('15 minutes · difficulty adapts after each session.','15 मिनट · कठिनाई हर सत्र के बाद बदलेगी।'));
 feedback.hidden=ready||p==='assessment';feedback.classList.toggle('good',feedbackKind==='good');feedback.classList.toggle('wrong',feedbackKind==='wrong');
 const waiting=show&&!engine.paused&&!listening&&performance.now()-lastActivity>6500;
 set(feedback,flow.buffer!==null&&show?tr('✓ Key captured. The next cue will follow.','✓ सही कुंजी मिली। अगला निर्देश आएगा।'):(waiting?tr('Take your time. You can replay the instruction.','जल्दी नहीं है। निर्देश फिर सुन सकते हैं।'):lastResultMessage|| (show?tr('Follow the cue, then type.','निर्देश सुनें, फिर टाइप करें।'):tr('Focus on accuracy and build a steady rhythm.','शुद्धता पर ध्यान दें और लय बनाएँ।'))));
 start.hidden=!ready&&!engine.paused;set(start,ready?tr('Start 15-minute practice','15 मिनट का अभ्यास शुरू करें'):engine.text?tr('Resume','जारी रखें'):tr('Start 3-minute introduction','3 मिनट का परिचय शुरू करें'));pause.hidden=ready||engine.paused;assess.hidden=restart.hidden=!ready;voiceBtn.hidden=replay.hidden=!show;help.hidden=!(guided&&!show&&!engine.paused);set(voiceBtn,voice?'Voice: on':'Voice: off');set(status,(focusLost?tr('Paused when you left the practice area. ','अभ्यास क्षेत्र छोड़ने पर रुका। '):'')+syncMessage+(show&&voice&&flow.unavailable?tr(' Voice unavailable for this language; visual cue remains active.',' इस भाषा की आवाज़ उपलब्ध नहीं है; स्क्रीन निर्देश सक्रिय हैं।'):''));paintHistory();
 }
 function schedule(){if(!raf&&!closed)raf=win.requestAnimationFrame(()=>{raf=0;draw()})}
 function checkpoint(){try{onDraft(engine.snapshot())}catch{}lastCheckpoint=performance.now()}
 function complete(r){if(!r)return;lastResult=r;flow.cancel();try{onComplete(r);onDraft(null)}catch{}if(sync){syncMessage='Syncing session…';Promise.resolve().then(()=>sync(r)).then(()=>{if(!closed){syncMessage='Session synced.';schedule()}}).catch(()=>{if(!closed){syncMessage='Saved on this device; cloud sync will retry.';schedule()}})}}
 function tickNow(){complete(engine.tick(flow.state==='starting'||flow.state==='speaking'))}
 function commitStroke(key,fromBuffer=false,redraw=true){
  if(engine.paused||engine.phase==='ready')return;const p=engine.phase,wasShow=showGuide(),before=engine.roundsCompleted,expected=engine.key;
  const correct=engine.stroke(key);const becameSilent=wasShow&&!showGuide();lastActivity=performance.now();serial++;
  if(p!=='assessment'){
   feedbackKind=correct?'good':'wrong';flashKey=baseKey(key);flashUntil=performance.now()+300;
   if(!correct)lastResultMessage=showGuide()?tr('Try again — '+fmt(expected).toUpperCase()+', '+fingerName(expected)+'.','फिर कोशिश करें — '+fmt(expected).toUpperCase()+'।'):tr('Try again. Stay accurate.','फिर कोशिश करें। शुद्धता बनाए रखें।');
   else if(engine.roundsCompleted!==before)lastResultMessage=engine.lastMission?.passed?tr('Drill complete! Accuracy '+engine.lastMission.accuracy.toFixed(0)+'%.','अभ्यास पूरा! शुद्धता '+engine.lastMission.accuracy.toFixed(0)+'%।'):tr('Good effort. Repeat this drill to improve accuracy.','अच्छा प्रयास। शुद्धता के लिए फिर अभ्यास करें।');
   else if(becameSilent)lastResultMessage=tr('Great control! Voice coach is stepping back.','बहुत अच्छा! अब आवाज़ के बिना जारी रखें।');
   else if(engine.streak>0&&engine.streak%10===0)lastResultMessage=tr(engine.streak+' correct in a row! Keep your rhythm.','लगातार '+engine.streak+' सही! लय बनाए रखें।');
   else lastResultMessage=showGuide()?tr('Correct!','सही!'):tr('Keep a steady rhythm.','स्थिर लय बनाए रखें।');
  }
  if(redraw){if(wasShow||showGuide())draw();else schedule()}
 }
 function receiveKey(c){
  if(engine.paused||engine.phase==='ready')return;const wasCue=cueToken,oldPhase=engine.phase,oldStep=engine.introStep,oldKey=engine.key;tickNow();if(oldPhase!==engine.phase||oldStep!==engine.introStep||oldKey!==engine.key){draw();return}if(engine.paused||engine.phase==='ready') {schedule();return}
  if(showGuide()&&voice&&flow.cue?.token===wasCue){const action=flow.receive(c);if(action!=='accept'){if(action==='listen'){lastResultMessage=tr('Listen first; wait for this key.','पहले सुनें; इसी कुंजी की प्रतीक्षा करें।');feedbackKind=''}schedule();return}}
  commitStroke(c);
 }
 function pauseNow(){if(!engine.paused){flushBuffered();tickNow();engine.pause();flow.cancel();serial++;checkpoint()}}
 function onVisibility(){if(doc.hidden){focusLost=true;pauseNow();schedule()}}
 function onBlur(){if(!engine.paused){focusLost=true;pauseNow();schedule()}}
 // Physical keyboard uses keydown, preventing the native beforeinput so a stroke is counted exactly once.
 // beforeinput remains a fallback for virtual keyboards and accessible input methods.
 input.addEventListener('keydown',e=>{if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Enter'){e.preventDefault();return}if(e.key==='Backspace'){e.preventDefault();if(!engine.paused){if(showGuide()&&flow.buffer!==null){flow.takeBuffered();schedule();return}tickNow();if(engine.backspace()){serial++;lastResultMessage='';flow.cancel();if(showGuide())draw();else schedule()}}return}if(e.key==='Tab'&&!engine.paused){focusLost=true;pauseNow();schedule();return}if(typeof e.key==='string'&&/^[ -~]$/.test(e.key)){e.preventDefault();receiveKey(e.key)}});
 input.addEventListener('beforeinput',e=>{if(e.cancelable)e.preventDefault();if(engine.paused||e.isComposing)return;if(e.inputType==='deleteContentBackward'){tickNow();if(engine.backspace()){serial++;flow.cancel();schedule()}}else if(e.inputType==='insertText'&&e.data?.length===1)receiveKey(e.data)});
 input.addEventListener('input',()=>{input.value=''});input.addEventListener('paste',e=>e.preventDefault());input.addEventListener('drop',e=>e.preventDefault());
 doc.addEventListener('visibilitychange',onVisibility);win.addEventListener('blur',onBlur);
 interval=win.setInterval(()=>{if(!panel.isConnected){dispose();return}if(doc.hidden||panel.hidden||!panel.getClientRects().length){if(!engine.paused){focusLost=true;pauseNow();schedule()}return}if(!engine.paused){tickNow();if(performance.now()-lastCheckpoint>=15000)checkpoint();schedule()}},200);
 function dispose(){if(closed)return;pauseNow();checkpoint();closed=true;engine.pause();win.clearInterval(interval);if(raf)win.cancelAnimationFrame(raf);doc.removeEventListener('visibilitychange',onVisibility);win.removeEventListener('blur',onBlur);flow.cancel()}
 draw();return dispose;
}
return {Engine,CueFlow,mount,nextLevel,makeText,finger,baseKey,needsShift,pools,titles,introStages,guidedMissions};
});
