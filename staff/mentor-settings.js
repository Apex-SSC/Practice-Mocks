/* Owner-only settings UI. Database enforces authenticated AAL2 Owner. */
const MMMentorOwner=(()=>{
let sequence=0;
async function load(save=false){const f=document.getElementById('mm-mentor-form');if(!f||!ownerSessionActive)return;const status=f.querySelector('[role=status]'),submit=f.querySelector('[type=submit]'),expected=ownerGeneration,t=++sequence;const raw=Object.fromEntries(new FormData(f));submit.disabled=true;status.textContent=save?'Saving…':'Loading…';
try{const revision=Number(f.dataset.revision);if(save&&(!Number.isSafeInteger(revision)||revision<0))throw Error('Reload first');const data=save?{display_name:String(raw.display_name||'').trim(),emblem:raw.emblem,enabled:f.elements.enabled.checked,revision}:{};const v=await callOwnerRpc('mm_mentor_settings',{p_action:save?'save':'get',p_data:data});
if(t!==sequence||expected!==ownerGeneration||!ownerSessionActive)return;
if(v?.mode!=='verified-guide'||!Number.isSafeInteger(v.revision))throw Error('Invalid response');
f.elements.display_name.value=v.display_name===('Mock'+'Mint Guide')?'Go with Growth Guide':v.display_name;f.elements.emblem.value=v.emblem;f.elements.enabled.checked=v.enabled;f.dataset.revision=v.revision;preview();submit.disabled=false;status.textContent=save?'Saved. Students receive the updated guide on dashboard refresh.':'Settings loaded.';
}catch{if(t===sequence&&expected===ownerGeneration){delete f.dataset.revision;status.textContent='Unable to load/save. Reload the settings before retrying.'}}}
function preview(){const f=document.getElementById('mm-mentor-form');if(!f)return;const e=f.elements.emblem.value;f.querySelector('img').src='brand/'+(['app','boy','girl','dual'].includes(e)?e:'app')+'.webp';f.querySelector('[data-mentor-name]').textContent=f.elements.display_name.value.trim()||'Go with Growth Guide'}
function init(){const f=document.getElementById('mm-mentor-form');if(!f)return;f.addEventListener('submit',e=>{e.preventDefault();void load(true)});f.addEventListener('input',preview);f.querySelector('[data-reload]').onclick=()=>load();preview()}
return{load,init};})();
MMMentorOwner.init();
