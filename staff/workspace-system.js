/* Presentation-only tabs; shell visibility, server permissions and form actions remain unchanged. */
(function(g){
 const config={
 catalog:{hierarchy:'Subject & exam hierarchy',mocks:'Mock tests'},
 bank:{questions:'Question bank',dictionary:'Dictionary'},
 import:{upload:'Upload & validation',closure:'Question closure'},
 verification:{review:'Verification queue'},
 reports:{reports:'Student reports'},
 team:{roster:'Team & assigned tasks',manage:'Roles, permissions & assignments'},
 business:{overview:'Overview',plans:'Plans, coupons & grants',support:'Support channels',records:'Tickets & records',payments:'Payment reconciliation'},
 typing:{analytics:'Analytics',plans:'Plans & coupons',entitlements:'Subscriber access',content:'Passages & imports',catalog:'Catalog & exam profiles'},
 audit:{security:'Audit & security'}
 };
 const selected=new Map(), observers=new Map();
 const el=(t,txt)=>{const n=document.createElement(t);if(txt)n.textContent=txt;return n};
 function classify(n){
  if(n.dataset.mmWorkspacePage)return n.dataset.mmWorkspacePage;
  if(n.querySelector('#mm-dict-panel'))return 'dictionary';
  if(n.querySelector('#mm-closure'))return 'closure';
  return 'other';
 }
 function sync(key,focus=false){
  const sec=document.getElementById('sec-'+key),labels=config[key];if(!sec||!labels)return;
  let bar=sec.querySelector(':scope > .mm-workspace-tabs');
  if(!bar){bar=el('div');bar.className='mm-workspace-tabs';bar.setAttribute('role','group');bar.setAttribute('aria-label','Workspace views');sec.prepend(bar)}
  const panels=Array.from(sec.children).filter(n=>n!==bar&&n.tagName!=='SCRIPT'&&n.tagName!=='STYLE');
  const groups=new Map();panels.forEach(n=>{const k=classify(n);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(n)});
  const keys=[...Object.keys(labels),'other'].filter(k=>groups.has(k));
  let chosen=selected.get(key);if(!keys.includes(chosen))chosen=keys[0];selected.set(key,chosen);
  // Hide via an independent presentation attribute, never modifying original hidden/permission states.
  groups.forEach((nodes,k)=>nodes.forEach(n=>{if(k==='shared'||k===chosen)n.removeAttribute('data-mm-sub-hidden');else n.setAttribute('data-mm-sub-hidden','true')}));
  const signature=keys.join('|');if(bar.dataset.signature!==signature){bar.replaceChildren();bar.dataset.signature=signature;for(const k of keys){const b=el('button',labels[k]||'Additional tools');b.type='button';b.dataset.view=k;b.onclick=()=>{selected.set(key,k);sync(key,true)};bar.append(b)}}
  bar.hidden=keys.length<2;Array.from(bar.children).forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.view===chosen));if(focus&&b.dataset.view===chosen)b.focus()});
  if(!observers.has(key)){const obs=new MutationObserver(()=>sync(key));obs.observe(sec,{childList:true});observers.set(key,obs)}
 }
 function activate(key){sync(key);window.scrollTo({top:0,behavior:'instant'})}
 function go(key,view){if(view)selected.set(key,view);if(typeof g.selectOwnerSection==='function')g.selectOwnerSection(key)}
 function init(){
  Object.keys(config).forEach(k=>sync(k));
  const overview=document.getElementById('sec-overview');if(!overview||overview.querySelector('.mm-owner-shortcuts'))return;
  const box=el('section');box.className='mm-owner-shortcuts';const title=el('h2','Quick actions');box.append(title);
  const grid=el('div');grid.className='mm-shortcut-grid';
  for(const [label,detail,key,view] of [['Manage mocks','Create, review and publish','catalog','mocks'],['Import questions','Validate content and duplicates','import','upload'],['Review content','Source and solution checks','verification','review'],['Manage team','Assignments and permissions','team','manage']]){
   const b=el('button');b.type='button';b.append(el('strong',label),el('span',detail));b.onclick=()=>go(key,view);grid.append(b)
  }box.append(grid);overview.insertBefore(box,overview.children[1]||null);
 }
 g.MMOwnerWorkspace={activate,go,init};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})(window);
