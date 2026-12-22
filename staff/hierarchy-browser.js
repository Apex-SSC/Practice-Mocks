/* Compact view over existing taxonomy rows. No database authority or mutations here. */
(function(g){
 const keys=['exam','subject','chapter','topic'],labels=['Exam','Subject','Chapter','Topic'],size=10;
 const value=(r,k)=>String(r?.[k]??'');
 const depth=r=>keys.filter(k=>value(r,k)!=='').length;
 const path=r=>keys.map(k=>value(r,k)).filter(Boolean).join(' / ');
 const sorted=a=>[...new Set(a.filter(Boolean))].sort((x,y)=>x.localeCompare(y,undefined,{numeric:true,sensitivity:'base'}));
 const defaultState=()=>({exam:'',subject:'',chapter:'',topic:'',status:'active',search:'',page:0});
 function eligible(rows,status){return rows.filter(r=>status==='all'||(status==='active'?r.active===true:r.active===false));}
 function options(rows,s,key){const i=keys.indexOf(key);return sorted(eligible(rows,s.status).filter(r=>keys.slice(0,i).every(k=>value(r,k)===s[k])).map(r=>value(r,key)));}
 function change(s,key,v){const out={...s,[key]:v,page:0};const i=keys.indexOf(key);if(i>=0){for(const k of keys.slice(i+1))out[k]='';out.search='';}if(key==='status')out.search='';return out;}
 function normalize(rows,s){
  const out={...defaultState(),...s};if(!['active','archived','all'].includes(out.status))out.status='active';
  for(const k of keys){const list=options(rows,out,k);if(out[k]&&!list.includes(out[k]))Object.assign(out,change(out,k,''));}
  return out;
 }
 function matching(rows,s){
  if(!s.exam)return [];
  const d=keys.filter(k=>s[k]).length,query=String(s.search||'').trim().toLocaleLowerCase();
  // Only the selected node and its immediate children, never all descendants.
  return eligible(rows,s.status).filter(r=>keys.slice(0,d).every(k=>value(r,k)===s[k])&&depth(r)>=d&&depth(r)<=Math.min(4,d+1)&&(!query||path(r).toLocaleLowerCase().includes(query))).sort((a,b)=>depth(a)-depth(b)||path(a).localeCompare(path(b),undefined,{numeric:true,sensitivity:'base'}));
 }
 function page(rows,s){const filtered=matching(rows,s),pages=Math.max(1,Math.ceil(filtered.length/size)),index=Math.min(Math.max(0,Number.isInteger(s.page)?s.page:0),pages-1);return {items:filtered.slice(index*size,(index+1)*size),total:filtered.length,index,pages};}
 function siblings(rows,r){const d=depth(r);return rows.filter(x=>x.active===true&&x.id!==r.id&&depth(x)===d&&keys.slice(0,d-1).every(k=>value(x,k)===value(r,k))).sort((a,b)=>path(a).localeCompare(path(b)));}
 function focus(s,r){const out={...s,search:'',page:0,status:r.active===false?'archived':'active'};for(const k of keys)out[k]=value(r,k);return out;}
 function mount(host,rows,config,previous){
  let s=normalize(rows,previous||defaultState());let busy=false;
  const d=host.ownerDocument,el=(tag,t,cls)=>{const e=d.createElement(tag);if(t!==undefined)e.textContent=t;if(cls)e.className=cls;return e};
  const button=(label,fn,cls='mm-tax-btn')=>{const b=el('button',label,cls);b.type='button';b.onclick=fn;return b};
  host.replaceChildren();const head=el('div',undefined,'mm-tax-head');
  const count=el('p',rows.length+' saved paths · '+rows.filter(r=>r.active===true).length+' active','mm-tax-muted');head.append(count);host.append(head);
  const filters=el('div',undefined,'mm-tax-filters'),selects={};
  for(const [i,k] of keys.entries()){const wrap=el('label',labels[i],'mm-tax-field');const select=el('select');select.setAttribute('aria-label',labels[i]);select.onchange=()=>{s=change(s,k,select.value);refresh()};wrap.append(select);filters.append(wrap);selects[k]=select}
  host.append(filters);
  const toolbar=el('div',undefined,'mm-tax-toolbar'),search=el('input');search.type='search';search.placeholder='Search selected branch';search.setAttribute('aria-label','Search selected hierarchy branch');
  const status=el('select');status.setAttribute('aria-label','Path status');for(const [v,t] of [['active','Active'],['archived','Archived'],['all','All statuses']]){const o=el('option',t);o.value=v;status.append(o)}
  search.oninput=()=>{s=change(s,'search',search.value);drawList();config.state(s)};
  status.onchange=()=>{s=normalize(rows,change(s,'status',status.value));refresh()};
  const reset=button('Reset filters',()=>{s=defaultState();refresh()});
  const add=button('Add path here',()=>config.add(s));
  toolbar.append(search,status,reset,add);host.append(toolbar);
  const list=el('div',undefined,'mm-tax-list'),nav=el('div',undefined,'mm-tax-pager'),info=el('p',undefined,'mm-tax-muted');info.setAttribute('aria-live','polite');
  host.append(info,list,nav);
  async function mutate(action,r,payload){
   if(busy)return;busy=true;host.setAttribute('aria-busy','true');try{await config.action(action,r,payload)}finally{busy=false;host.setAttribute('aria-busy','false')}
  }
  function drawList(){
   const p=page(rows,s);s.page=p.index;
   list.replaceChildren();nav.replaceChildren();info.textContent=s.exam?(p.total?'Showing '+(p.index*size+1)+'–'+Math.min(p.total,(p.index+1)*size)+' of '+p.total+' matching paths':'No paths at this level. Choose a child filter if available.'):'Select an exam, then its subject and chapter.';
   for(const r of p.items){
    const line=el('article',undefined,'mm-tax-row'),text=el('div',undefined,'mm-tax-row-text'),k=keys[depth(r)-1];
    text.append(el('strong',value(r,k)||'Path'),el('span',path(r),'mm-tax-muted'));
    const chip=el('span',r.active?'Active':'Archived','mm-tax-chip');chip.dataset.state=r.active?'active':'archived';
    line.append(text,chip);
    // Open child branch without listing all descendants.
    if(depth(r)<4){const open=button('Open',()=>{s={...focus(s,r),status:s.status};refresh()});line.append(open);}
    const actions=el('details',undefined,'mm-tax-actions');actions.append(el('summary','Actions'));
    actions.append(button(r.active?'Archive':'Restore',()=>{if(g.confirm((r.active?'Archive':'Restore')+' this exact hierarchy path?\n'+path(r)))mutate(r.active?'archive':'save',r,r)}));
    if(r.active){
      actions.append(button('Rename',()=>{const name=g.prompt('New label for '+path(r));if(name?.trim()&&g.confirm('Rename this path? Current linked metadata may change; server conflict checks remain active.'))mutate('rename',r,{id:r.id,name:name.trim()})}));
      // Only build merge destinations when the user opens this row's action menu.
      let mergeLoaded=false;
      actions.ontoggle=()=>{if(!actions.open||mergeLoaded)return;mergeLoaded=true;
       const choices=siblings(rows,r);
       if(choices.length){const select=el('select');select.setAttribute('aria-label','Merge into sibling path');const empty=el('option','Choose merge destination');empty.value='';select.append(empty);for(const [i,x] of choices.entries()){const o=el('option',path(x));o.value=String(i);select.append(o)}select.value='';
        actions.append(select,button('Merge into selected',()=>{const target=select.value===''?null:choices[Number(select.value)];if(target&&g.confirm('Merge '+path(r)+' into '+path(target)+'? The source will be archived. Historical attempts remain unchanged.'))mutate('merge',r,{source_id:r.id,target_id:target.id})}));
       }
      };
    }
    line.append(actions);list.append(line);
   }
   if(p.pages>1){const prev=button('Previous',()=>{s.page--;drawList();config.state(s)}),next=button('Next',()=>{s.page++;drawList();config.state(s)});prev.disabled=p.index===0;next.disabled=p.index>=p.pages-1;nav.append(prev,el('span','Page '+(p.index+1)+' of '+p.pages),next);}
  }
  function refresh(){
   s=normalize(rows,s);
   for(const [i,k] of keys.entries()){
    const select=selects[k],vals=options(rows,s,k),empty=el('option',i===0?'Select exam':i===3?'All topics in chapter':'Select '+labels[i].toLowerCase());empty.value='';select.replaceChildren(empty);
    for(const v of vals){const o=el('option',v);o.value=v;select.append(o)}select.value=s[k];select.disabled=i>0&&!s[keys[i-1]];
   }
   status.value=s.status;search.value=s.search;search.disabled=!s.exam;add.disabled=!s.exam;drawList();config.state(s);
  }
  refresh();return {state:()=>({...s})};
 }
 g.MMTaxonomyBrowser=Object.freeze({keys,depth,path,options,change,normalize,matching,page,siblings,focus,defaultState,mount});
})(window);
