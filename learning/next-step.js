/* Evidence-based recommendations for completed results only. */
(function(g){
 const validTime=x=>x!==null&&x!==''&&x!==undefined&&Number.isFinite(Number(x))&&Number(x)>=0;
 const answered=q=>typeof q?.selected==='string'&&/^[A-D]$/.test(q.selected);
 const known=q=>typeof q?.answer==='string'&&/^[A-D]$/.test(q.answer);
 function recommend(rows){
  const qs=Array.isArray(rows)?rows:[], groups=new Map();
  const correct=qs.filter(q=>answered(q)&&known(q)&&q.selected===q.answer);
  const time=correct.filter(q=>validTime(q.time_spent_seconds)).map(q=>Number(q.time_spent_seconds)).sort((a,b)=>a-b);
  const median=time.length>=3?time.length%2?time[(time.length-1)/2]:(time[time.length/2-1]+time[time.length/2])/2:null;
  let wrong=0,skipped=0,slow=0,unknown=0;
  for(const q of qs){
   const topic=String(q.topic||'General'),a=groups.get(topic)||{topic,total:0,wrong:0,skipped:0,slow:0,correct:0};
   a.total++;
   if(!answered(q)){a.skipped++;skipped++;}
   else if(!known(q)){unknown++;}
   else if(q.selected!==q.answer){a.wrong++;wrong++;}
   else {a.correct++;if(median!==null&&median>0&&validTime(q.time_spent_seconds)&&Number(q.time_spent_seconds)>Math.max(median*1.5,median+15)){a.slow++;slow++;}}
   groups.set(topic,a);
  }
  const topics=[...groups.values()].filter(x=>x.topic!=='General'&&(x.wrong||x.skipped||x.slow)).sort((a,b)=>(b.wrong*3+b.skipped*2+b.slow)-(a.wrong*3+a.skipped*2+a.slow)||b.total-a.total||a.topic.localeCompare(b.topic));
  if(unknown)return {kind:'review',label:'Review available answers',detail:'Some answer data is unavailable. Do not infer accuracy or strengths from incomplete records.',wrong,skipped,slow};
  if(topics.length){const a=topics[0],reason=[a.wrong?a.wrong+' incorrect':null,a.skipped?a.skipped+' skipped':null,a.slow?a.slow+' slower correct':null].filter(Boolean).join(' · ');return {kind:'topic',topic:a.topic,label:'Practise '+a.topic,detail:reason+' in this assessment. Start a targeted 25-question selection (subject to availability).',wrong,skipped,slow};}
  if(wrong)return {kind:'mistakes',label:'Practise mistakes',detail:wrong+' incorrect answers. Rework them before attempting another full mock.',wrong,skipped,slow};
  if(skipped)return {kind:'review',label:'Review skipped questions',detail:skipped+' unanswered. Work out which were deliberate skips and which need concept practice.',wrong,skipped,slow};
  if(slow)return {kind:'slow',label:'Practise slow questions',detail:slow+' correct answers were relatively slow compared with your other correct answers. Practise accuracy under time pressure.',wrong,skipped,slow};
  if(!qs.length)return {kind:'review',label:'Review available results',detail:'Not enough completed-question evidence.',wrong,skipped,slow};
  return {kind:'fresh',label:'Practise fresh mixed questions',detail:'No incorrect or skipped answers in this set. Try another eligible set rather than repeating mastered questions.',wrong,skipped,slow};
 }
 function weakestType(rows){
  return (Array.isArray(rows)?rows:[]).filter(x=>x&&typeof x.type_id==='string'&&/^[a-f0-9]{64}$/.test(x.type_id)&&Number(x.attempts)>=3&&Number.isFinite(Number(x.avg_mastery))&&Number(x.avg_mastery)<75)
   .slice().sort((a,b)=>Number(a.avg_mastery)-Number(b.avg_mastery)||Number(b.attempts)-Number(a.attempts))[0]||null;
 }
 function mount(host,rows,act){
  const r=recommend(rows),d=host.ownerDocument,p=d.createElement('section');p.className='mm-card space-y-2';
  const h=d.createElement('h3');h.className='mm-card-title';h.textContent='Your next practice step';
  const note=d.createElement('p');note.className='mm-secondary-text';note.textContent=r.detail;
  const b=d.createElement('button');b.type='button';b.className='mm-btn mm-btn-primary mm-btn-sm';b.textContent=r.label;b.onclick=()=>act(r);
  p.append(h,note,b);const first=host.children[0];if(first)first.after(p);else host.append(p);return r;
 }
 g.MMNext=Object.freeze({recommend,weakestType,mount});
})(window);
