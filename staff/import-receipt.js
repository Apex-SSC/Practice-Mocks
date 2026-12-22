/* Per-run import receipts. Ambiguous network responses are never automatically retried. */
(function(g){
 function key(group){return JSON.stringify([group.exam,group.stage,group.date,group.shift,group.title].map(x=>String(x??'').trim().toLowerCase()));}
 function row(group,status,result){
  const rec={exam:group.exam,tier:group.stage,date:group.date,shift:group.shift,title:group.title,questions:group.rows.length,status};
  if(status==='confirmed'){rec.mock_id=result.mock_id;rec.created=Number(result.created||0);rec.linked=Number(result.linked||0);rec.pending=Number(result.pending||0);}
  return rec;
 }
 // One local, Test-origin Owner journal. No question bodies, credentials or personal data are stored.
 const storageKey='mockmint_prod_tcjloughtxmogxcpqdqw_owner_import_journal_v1';
 let memory=[],storageFailed=false;
 function journal(){if(storageFailed)return memory.slice();try{const raw=g.localStorage?.getItem(storageKey);if(raw){const x=JSON.parse(raw);if(Array.isArray(x))memory=x.filter(r=>r&&typeof r.key==='string'&&['uncertain','confirmed','released'].includes(r.status));}}catch{storageFailed=true}return memory.slice()}
 function write(records){memory=records;try{if(!g.localStorage){storageFailed=true;return false}g.localStorage.setItem(storageKey,JSON.stringify(records));storageFailed=false;return true}catch{storageFailed=true;return false}}
 function keys(){return journal().filter(r=>r.status!=='released').map(r=>r.key)}
 function start(group){const k=key(group),all=journal();if(all.some(r=>r.key===k&&r.status!=='released'))throw Error('Check the saved import journal before repeating this shift');if(all.length>=5000)throw Error('Import journal limit reached; export and reconcile records before continuing');const rec={...row(group,'uncertain',{}),key:k,started_at:new Date().toISOString()};const persisted=write([...all,rec]);return persisted}
 function finish(group,status,result){const k=key(group),all=journal(),idx=all.findLastIndex(r=>r.key===k&&r.status!=='released');if(idx<0)return false;all[idx]={...all[idx],...row(group,status,result),updated_at:new Date().toISOString()};return write(all)}
 function release(k,reason){if(String(reason).trim().length<15)throw Error('Record at least 15 characters describing the server reconciliation');const all=journal(),idx=all.findLastIndex(r=>r.key===k&&r.status!=='released');if(idx<0||all[idx].status!=='uncertain')throw Error('Only an uncertain request may be released. Confirmed imports must not be repeated.');all[idx]={...all[idx],status:'released',reconciliation:String(reason).trim().slice(0,240),updated_at:new Date().toISOString()};return write(all)}
 function saveJson(d,name,object){const a=d.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(object,null,2)],{type:'application/json'}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
 function history(root,onRelease){
  if(root.querySelector('[data-mm-import-journal]'))return;
  const d=root.ownerDocument,box=d.createElement('details');box.dataset.mmImportJournal='1';root.append(box);
  const title=d.createElement('summary');title.textContent='Saved import history & reconciliation';box.append(title);
  const list=d.createElement('div');box.append(list);
  function paint(){list.replaceChildren();const add=(p,t,text)=>{const e=d.createElement(t);if(text)e.textContent=text;p.append(e);return e};const all=journal();add(list,'p','Local browser journal; check the actual Owner mock library for authoritative results. No automatic server rollback or retry. '+(storageFailed?'Browser storage unavailable: export receipt before reload. ':'')+all.length+' records.');
   const download=add(list,'button','Export import history');download.type='button';download.onclick=()=>saveJson(d,'Go_with_Growth_Import_History.json',{records:journal()});
   const filter=add(list,'select');filter.setAttribute('aria-label','Import receipt status');for(const k of ['all','uncertain','confirmed','released']){const o=add(filter,'option',k);o.value=k;}
   const rows=add(list,'div');function draw(){rows.replaceChildren();const matched=all.filter(r=>filter.value==='all'||r.status===filter.value);add(rows,'p','Showing latest '+Math.min(30,matched.length)+' of '+matched.length+' receipts');for(const r of matched.slice(-30).reverse()){const item=add(rows,'article'),txt=[r.exam,r.tier,r.date,r.shift,r.status,r.mock_id||'',r.started_at||''].join(' · ');add(item,'p',txt);if(r.status==='uncertain'){const reason=add(item,'input');reason.placeholder='Describe checked server result';reason.maxLength=240;reason.setAttribute('aria-label','Reconciliation reason');const confirm=add(item,'button','Allow retry after confirming no draft');confirm.type='button';const note=add(item,'p','');confirm.onclick=()=>{try{if(!g.confirm('You checked the server mock library and confirmed this uncertain request did not create a draft. Allow another validation and import attempt?'))return;const saved=release(r.key,reason.value);onRelease?.(r.key);paint();if(!saved)note.textContent='Browser storage unavailable; keep the exported receipt.'}catch(e){note.textContent=e.message}}}}}filter.onchange=draw;draw();
  }box.ontoggle=()=>{if(box.open)paint()};paint();
 }
 function bankExport(d,rows,offset,search){
  const approved=rows.filter(r=>['approved','published'].includes(r.status)).map(r=>Object.fromEntries(['question_id','question_code','version','status','subject','chapter','topic','subtopic','difficulty','dictionary_type','concept_id','type_id','content','correct_answer','explanation','source_name','source_page','source_question_number','source_code'].filter(k=>Object.hasOwn(r,k)).map(k=>[k,r[k]])));
  if(!approved.length)throw Error('No approved or published rows on this bank page');
  saveJson(d,'Go_with_Growth_Reviewed_Bank_Page.json',{exported_at:new Date().toISOString(),offset,search,scope:'approved/published rows from one authorized page; publication rights require separate verification',rows:approved});
 }
 function reviewExport(host,groups){const d=host.ownerDocument,b=d.createElement('button');b.type='button';b.textContent='Download validated draft review JSON';b.onclick=()=>saveJson(d,'Go_with_Growth_Validated_Draft_Review.json',{status:'local_validation_only_not_approved',groups:groups.map(({rows,...group})=>({...group,rows:rows.map(({_normStem,_normSortedOpts,_answerText,...r})=>r)}))});host.append(b)}
 function show(host,records,complete){
  host.replaceChildren();const d=host.ownerDocument,add=(tag,t)=>{const e=d.createElement(tag);e.textContent=t;host.append(e);return e};
  add('h3',complete?'Import receipt':'Import stopped — reconcile before retry');
  add('p',complete?'Server-confirmed draft batches; publication remains a separate approval.':'Previously confirmed batches are not automatically repeated. An uncertain request may have committed on the server; check the Owner mock library before retrying.');
  for(const r of records)add('p',[r.exam,r.tier,r.date,r.shift,r.status,r.status==='confirmed'?'Draft '+r.mock_id+' · '+r.created+' new / '+r.linked+' linked / '+r.pending+' pending':'Verify server status'].join(' · '));
  const b=add('button','Download import receipt');b.type='button';b.onclick=()=>{const a=d.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({created_at:new Date().toISOString(),complete,records},null,2)],{type:'application/json'}));a.download='Go_with_Growth_Import_Receipt.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 }
 g.MMImportReceipt=Object.freeze({key,row,show,journal,keys,start,finish,release,history,reviewExport,bankExport});
})(window);
