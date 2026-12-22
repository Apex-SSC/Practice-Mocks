/* Assigned mock review workspace; server remains authoritative for access and reports. */
(function(g){
 const el=(tag,text)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;return e};
 const categories=['Question / wording','Hindi translation','Options / answer key','Solution / method','Figure / formatting','Exam pattern / timing','Other'];
 function stats(tasks,mine){
  const approved=mine.filter(s=>s.status==='approved').length;
  const corrections=mine.filter(s=>['rejected','correction_required'].includes(s.status)).length;
  return {completed:tasks.filter(t=>t.status==='completed').length,waiting:tasks.filter(t=>t.status==='submitted').length,approved,corrections,decided:approved+corrections,rate:approved+corrections?Math.round(100*approved/(approved+corrections)):null};
 }
 function qualityBreakdown(mine){
  const groups=new Map();
  for(const s of mine||[]){
   const kind=String(s.kind||'other'),v=groups.get(kind)||{kind,submitted:0,approved:0,pending:0,returned:0,resubmitted:0};
   v.submitted++;if(s.status==='approved')v.approved++;if(s.status==='pending')v.pending++;
   // Superseded rows from the correction path retain their Owner decision note.
   if(['rejected','correction_required'].includes(s.status)||(s.status==='superseded'&&String(s.decision_note||'').trim()))v.returned++;
   if(s.previous_id!=null)v.resubmitted++;
   groups.set(kind,v);
  }
  return [...groups.values()].sort((a,b)=>b.returned-a.returned||b.submitted-a.submitted||a.kind.localeCompare(b.kind));
 }
 function qualityPanel(parent,mine){
  const data=qualityBreakdown(mine);const section=el('details');section.append(el('summary','Quality breakdown by work type'));
  if(!data.length){section.append(el('p','No accessible question submissions yet.'));parent.append(section);return;}
  section.append(el('p','Recent accessible submission records (up to 100). Returned includes earlier corrections that were later superseded; not a lifetime productivity score.'));
  const wrap=el('div');wrap.style.overflowX='auto';const table=el('table');table.className='staff-quality-table';const head=el('tr');
  for(const label of ['Work type','Records','Approved','Pending','Returned','Resubmitted'])head.append(el('th',label));
  const thead=el('thead');thead.append(head);table.append(thead);const body=el('tbody');
  for(const v of data){const row=el('tr');for(const value of [v.kind.replaceAll('_',' '),v.submitted,v.approved,v.pending,v.returned,v.resubmitted])row.append(el('td',String(value)));body.append(row);}
  table.append(body);wrap.append(table);section.append(wrap);parent.append(section);
 }
 function report(qs,findings,reviewed,summary){
  const lines=[summary.trim(),'Questions inspected: '+reviewed.size+' / '+qs.length];
  for(const q of qs){const f=findings.get(q.position);if(f)lines.push('Q'+q.position+' — '+f.category+': '+f.note);}
  return lines.filter(Boolean).join('\n');
 }
 function mount(host,{task,content,submit,error,onDirty,canSubmit=true,now=()=>Date.now()}){
  const qs=content.questions||[];
  if(!qs.length){host.append(el('p','This assigned mock contains no questions.'));return;}
  const seconds=Number(content.duration)*60;
  if(!Number.isFinite(seconds)||seconds<=0)throw Error('Invalid assigned duration');
  if(new Set(qs.map(q=>q.position)).size!==qs.length||qs.some(q=>!Number.isInteger(q.position)||!Array.isArray(q.order)||q.order.length!==4||new Set(q.order).size!==4||q.order.some(j=>!Number.isInteger(j)||j<0||j>3)))throw Error('Invalid assigned question order');
  const answers=Object.create(null),findings=new Map(),reviewed=new Set(),revealed=new Set();
  const deadline=now()+seconds*1000;let index=0,sending=false,closed=false;
  const dirty=()=>onDirty(true);
  const heading=el('h3',content.title||task.title);const timer=el('output');timer.className='qa-timer';timer.setAttribute('aria-label','Practice timer');
  const top=el('div');top.className='qa-top';top.append(heading,timer);host.append(top,el('p','Inspect the actual mock, record findings by question and submit one report for Owner review. The timer limits answer selection, not quality inspection.'));
  const progress=el('p');progress.setAttribute('aria-live','polite');host.append(progress);
  const layout=el('div');layout.className='qa-layout';const area=el('div'),side=el('aside');layout.append(area,side);host.append(layout);
  const palette=el('div');palette.className='qa-palette';side.append(el('h3','Question navigator'),palette,el('p','Green: inspected · amber: finding · dot: answered'));
  const summaryLabel=el('label','Overall findings');const summary=el('textarea');summary.placeholder='Overall review conclusion (at least 15 characters)';summary.maxLength=4000;summaryLabel.append(summary);host.append(summaryLabel);
  const length=el('output');host.append(length);const submitBtn=el('button','Submit report for Owner review');submitBtn.type='button';if(canSubmit)host.append(submitBtn);else host.append(el('p','Review-only access. Report submission is not permitted.'));
  const left=()=>Math.max(0,Math.ceil((deadline-now())/1000));
  function status(){progress.textContent=reviewed.size+' / '+qs.length+' inspected · '+Object.keys(answers).length+' answered · '+findings.size+' findings';length.textContent=report(qs,findings,reviewed,summary.value).length+' / 4000 report characters';submitBtn.disabled=sending||closed||reviewed.size!==qs.length||summary.value.trim().length<15||report(qs,findings,reviewed,summary.value).length>4000;}
  const btn=(p,label,fn,secondary=false)=>{const b=el('button',label);b.type='button';if(secondary)b.className='staff-secondary';b.onclick=()=>{if(!sending&&!closed)fn()};p.append(b);return b};
  function nav(){palette.replaceChildren();qs.forEach((q,i)=>{const b=btn(palette,String(q.position)+(answers[q.position]?' ·':''),()=>{index=i;render()});b.dataset.state=findings.has(q.position)?'finding':reviewed.has(q.position)?'reviewed':'new';b.setAttribute('aria-current',String(i===index));b.setAttribute('aria-label','Question '+q.position+(findings.has(q.position)?', finding':reviewed.has(q.position)?', inspected':'')+(answers[q.position]?', answered':''));});status();}
  function render(){
   area.replaceChildren();const q=qs[index],c=g.MMMedia.unpackObject(q.content||{}),ex=typeof q.explanation==='string'?{en:q.explanation}:g.MMMedia.unpackObject(q.explanation||{});
   area.append(el('h3','Question '+q.position));const stem=el('div');g.MMMath.preview(stem,[['English',c.en],['Hindi',c.hi]]);area.append(stem);
   q.order.forEach((j,i)=>{const b=btn(area,'',()=>{if(!left())return;answers[q.position]='ABCD'[j];dirty();render()});b.className='qa-option';b.disabled=!left();b.setAttribute('aria-pressed',String(answers[q.position]==='ABCD'[j]));const body=el('div');g.MMMath.preview(body,[[String.fromCharCode(65+i),c.options?.[j]],['Hindi',c.options_hi?.[j]]]);b.append(body);});
   const controls=el('div');area.append(controls);btn(controls,'Clear answer',()=>{if(left()){delete answers[q.position];dirty();render()}},true).disabled=!left();
   btn(controls,revealed.has(q.position)?'Hide solution':'Inspect solution',()=>{if(revealed.has(q.position))revealed.delete(q.position);else revealed.add(q.position);render()},true);
   if(revealed.has(q.position)){const sol=el('article');const canon=typeof q.answer==='string'?q.answer:'';const displayed=q.order.indexOf('ABCD'.indexOf(canon));g.MMMath.preview(sol,[['Displayed correct option',displayed>=0?'ABCD'[displayed]:'Unavailable'],['English solution',ex.en],['Hindi solution',ex.hi]]);area.append(sol);}
   const label=el('label','Issue category'),select=el('select');select.add(new Option('No issue selected',''));categories.forEach(c=>select.add(new Option(c,c)));label.append(select);area.append(label);
   const noteLabel=el('label','Question-specific finding'),note=el('textarea');note.maxLength=800;note.placeholder='Describe the issue and suggested correction';noteLabel.append(note);area.append(noteLabel);
   const old=findings.get(q.position);select.value=old?.category||'';note.value=old?.note||'';
   // Store edits immediately so navigation never drops a finding.
   function change(){const category=select.value,n=note.value; if(category||n.trim()){findings.set(q.position,{category:category||'Other',note:n});reviewed.delete(q.position)}else{findings.delete(q.position);reviewed.delete(q.position)}dirty();nav();mark.textContent='Mark inspected';}
   select.onchange=note.oninput=change;
   const mark=btn(area,reviewed.has(q.position)?'Inspected ✓':'Mark inspected',()=>{const f=findings.get(q.position);if(f&&!f.note.trim()){error('Describe the finding before marking inspected.');return;}reviewed.add(q.position);dirty();mark.textContent='Inspected ✓';nav();});
   btn(area,'Previous',()=>{index--;render()},true).disabled=index===0;
   btn(area,'Next',()=>{index++;render()},true).disabled=index===qs.length-1;
   nav();
  }
  summary.oninput=()=>{dirty();status()};
  submitBtn.onclick=async()=>{if(submitBtn.disabled||!canSubmit||sending||closed)return;sending=true;status();try{await submit({task_id:task.task_id,snapshot:content.snapshot,answers:{...answers},note:report(qs,findings,reviewed,summary.value)});closed=true;onDirty(false);status();}catch(e){error(e.message||'Report could not be submitted.');}finally{sending=false;status();}};
  function tick(){if(!host.isConnected||closed)return;const n=left();timer.textContent=n?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'Time elapsed · inspection open';if(n)setTimeout(tick,1000);else render();}
  render();tick();return {answers,findings,reviewed,render};
 }
 g.MMStaffQA={stats,qualityBreakdown,qualityPanel,report,mount};
})(window);
