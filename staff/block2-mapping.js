/* Staff-only explicit column mapping, local review and lossless canonical JSON export.
   No direct DB action: mapped text passes through the existing authorization/approval workflow. */
(function(g){
 const required=['question_en','a_en','b_en','c_en','d_en','answer'];
 const fields=['question_en','question_hi','a_en','b_en','c_en','d_en','a_hi','b_hi','c_hi','d_hi','answer','solution_en','solution_hi','subject','chapter','topic','subtopic','difficulty','dictionary_type','concept_id','type_id','id','reviewissue','exam','tier','date','shift','source_question_number','sourcename','sourcepage','duration','positive','negative'];
 const aliases={question_en:['question','stem','english_question','question_english'],question_hi:['hindi_question','question_hindi'],answer:['ans','correct_answer','correct_option'],solution_en:['explanation','solution','english_solution'],solution_hi:['explanation_hindi','hindi_solution'],tier:['stage'],sourcename:['source_name'],sourcepage:['source_page']};
 for(const k of 'abcd'){aliases[k+'_en']=[k,'option_'+k,'option_'+k+'_en'];aliases[k+'_hi']=['option_'+k+'_hi',k+'_hindi']}
 const norm=x=>String(x??'').normalize('NFKC').trim().toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
 function matrix(raw){
  if(!Array.isArray(raw)||raw.length<2||raw.length>501||!Array.isArray(raw[0])||!raw[0].length||raw[0].length>64)throw Error('Provide one header row and 1–500 data rows, maximum 64 columns');
  const headers=Array.from(raw[0],x=>String(x??'').trim());
  if(headers.some(h=>!h||h.length>120)||new Set(headers.map(norm)).size!==headers.length)throw Error('Blank or duplicate column names: correct the header first');
  const rows=raw.slice(1).map((r,i)=>{if(!Array.isArray(r)||r.length>headers.length)throw Error('Row '+(i+2)+' has extra columns');return headers.map((_,j)=>r[j]??'')});
  return {headers,rows};
 }
 function suggest(headers){
  const h=headers.map(norm),out={};for(const f of fields){const options=[f,...(aliases[f]||[])],matches=h.map((v,i)=>options.includes(v)?i:-1).filter(i=>i>=0);if(matches.length===1)out[f]=matches[0];}return out;
 }
 function validate(table,mapping){
  const used=new Set();
  for(const f of required)if(!Number.isInteger(mapping[f]))throw Error('Map required field: '+f);
  for(const [f,i] of Object.entries(mapping)){if(!fields.includes(f)||!Number.isInteger(i)||i<0||i>=table.headers.length||used.has(i))throw Error('Each selected source column must map to one distinct field');used.add(i)}
  const valid=[],issues=[],texts=[];
  for(let n=0;n<table.rows.length;n++){const r=Object.fromEntries(Object.entries(mapping).map(([f,i])=>[f,table.rows[n][i]]));try{const txt=g.MMImport.rowsToTxt([r]);valid.push(r);texts.push(txt)}catch(e){issues.push({row:n+2,reason:e.message.replace(/^Row 1: /,'')})}}
  return {valid,issues,text:issues.length?'':texts.join('\n\n')};
 }
 async function read(file){
  if(!file||file.size>3*1024*1024)throw Error('Choose a CSV, TSV, XLSX or JSON file up to 3 MB');
  const ext=file.name.split('.').pop().toLowerCase();
  if(ext==='xlsx')return matrix(await g.MMOffice.workbook(g.MMOffice.index(await file.arrayBuffer()),true));
  const s=(await file.text()).replace(/^\uFEFF/,'');
  if(ext==='csv'||ext==='tsv')return matrix(g.MMImport.table(s,ext==='csv'?',':'\t'));
  if(ext==='json'){const obj=JSON.parse(s),rows=Array.isArray(obj)?obj:obj.questions;if(!Array.isArray(rows)||!rows.length||rows.length>500||rows.some(r=>!r||Array.isArray(r)||typeof r!=='object'))throw Error('JSON must contain 1–500 question objects');const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))];return matrix([keys,...rows.map(r=>keys.map(k=>Object.hasOwn(r,k)?r[k]:''))])}
  throw Error('Unsupported mapping format; use normal upload for TXT, TEX, DOCX and ZIP.');
 }
 function attach(root,textarea){
  if(!root||!textarea||root.querySelector('[data-mm-mapping]'))return;
  const d=root.ownerDocument,add=(p,t,text)=>{const e=d.createElement(t);if(text)e.textContent=text;p.append(e);return e};
  const box=add(root,'details');box.dataset.mmMapping='1';box.className='mm-editor-tools';add(box,'summary','Map spreadsheet columns (CSV / TSV / XLSX / JSON)');
  add(box,'p','Map your file headers, validate every row, and preview via the normal import workflow. No questions are saved or published here.');
  const input=add(box,'input');input.type='file';input.accept='.csv,.tsv,.xlsx,.json';input.setAttribute('aria-label','Select file for column mapping');
  const status=add(box,'p');status.setAttribute('role','status');const grid=add(box,'div'),report=add(box,'div');
  let table=null,version=0;const state={result:null};const maps={};
  const convert=add(box,'button','Validate mapped rows');convert.type='button';convert.disabled=true;
  const apply=add(box,'button','Use validated rows in importer');apply.type='button';apply.disabled=true;
  const download=add(box,'button','Export validated mapped JSON');download.type='button';download.disabled=true;
  function reset(){state.result=null;report.replaceChildren();apply.disabled=download.disabled=true}
  input.onchange=async()=>{const v=++version;reset();grid.replaceChildren();convert.disabled=true;table=null;try{const t=await read(input.files[0]);if(v!==version)return;table=t;const defaults=suggest(t.headers),primary=add(grid,'div');primary.className='mm-map-field-grid';const bilingual=add(grid,'details');add(bilingual,'summary','Hindi fields and solutions');const bGrid=add(bilingual,'div');bGrid.className='mm-map-field-grid';bilingual.open=['question_hi','a_hi','b_hi','c_hi','d_hi','solution_en','solution_hi'].some(f=>Number.isInteger(defaults[f]));const metadata=add(grid,'details');add(metadata,'summary','Exam, taxonomy and source details');const mGrid=add(metadata,'div');mGrid.className='mm-map-field-grid';metadata.open=fields.slice(13).some(f=>Number.isInteger(defaults[f]));for(const f of fields){const destination=required.includes(f)?primary:fields.indexOf(f)<13?bGrid:mGrid;const l=add(destination,'label',f.replaceAll('_',' ')+(required.includes(f)?' *':''));const pick=add(l,'select');const blank=add(pick,'option','Not mapped');blank.value='';t.headers.forEach((h,i)=>{const o=add(pick,'option',h);o.value=String(i)});pick.value=Number.isInteger(defaults[f])?String(defaults[f]):'';pick.onchange=reset;maps[f]=pick;}status.textContent=t.rows.length+' rows ready for mapping';convert.disabled=false}catch(e){if(v===version)status.textContent=e.message}};
  convert.onclick=()=>{reset();try{if(!table)throw Error('Choose file first');const m=Object.fromEntries(fields.filter(f=>maps[f].value!=='').map(f=>[f,Number(maps[f].value)]));const r=validate(table,m);state.result=r;status.textContent=r.valid.length+' valid / '+r.issues.length+' invalid';for(const issue of r.issues)add(report,'p','Row '+issue.row+': '+issue.reason);if(!r.issues.length){apply.disabled=download.disabled=false;const p=add(report,'pre',r.text.split('\n\n')[0].slice(0,4000));p.style.whiteSpace='pre-wrap'}}catch(e){status.textContent=e.message}};
  apply.onclick=()=>{if(!state.result||state.result.issues.length)return;if(textarea.value.trim()){status.textContent='Clear the existing pasted text first to avoid mixing batches.';return}textarea.value=state.result.text;textarea.dispatchEvent(new Event('input',{bubbles:true}));status.textContent='Mapped text ready. Run normal duplicate and metadata checks before submission.'};
  download.onclick=()=>{if(!state.result||state.result.issues.length)return;const a=d.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify({questions:state.result.valid},null,2)],{type:'application/json'}));a.href=u;a.download='Go_with_Growth_Mapped_Validated_Draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
 }
 g.MMMapping=Object.freeze({fields,required,matrix,suggest,validate,read,attach});
})(window);
