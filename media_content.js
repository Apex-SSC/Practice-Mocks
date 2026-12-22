/* Transient editor image tokens -> compact stored references + bounded asset map.
   Only canvas-reencoded PNGs. No external URLs, arbitrary markup or active SVG. */
(function(g){
 const token=/\[\[img:([a-f0-9]{64}):([A-Za-z0-9+/=]{1,60000})\]\]/g,ref=/\[\[image:([a-f0-9]{64})\]\]/g;
 function png(data){
  if(typeof data!=='string'||data.length>60000||!/^[A-Za-z0-9+/]+={0,2}$/.test(data)||data.length%4!==0)throw Error('Invalid or oversized PNG asset');
  let b;try{b=atob(data);}catch{throw Error('Invalid image encoding');}
  if(b.length<33||b.length>45000||b.slice(0,8)!=='\x89PNG\r\n\x1a\n'||b.slice(12,16)!=='IHDR')throw Error('PNG image required');
  const number=i=>b.charCodeAt(i)*16777216+b.charCodeAt(i+1)*65536+b.charCodeAt(i+2)*256+b.charCodeAt(i+3);
  const w=number(16),h=number(20);if(w<1||h<1||w>1200||h>1200)throw Error('Image dimensions exceed 1200 pixels');return {w,h};
 }
 function expand(s,media){
  return String(s??'').replace(ref,(m,id)=>{try{if(!media||!Object.hasOwn(media,id))return m;png(media[id]);return '[[img:'+id+':'+media[id]+']]';}catch{return m;}});
 }
 function unpackObject(o){if(!o||typeof o!=='object')return o;const out={...o};for(const k of ['en','hi'])if(typeof out[k]==='string')out[k]=expand(out[k],o.media);
  for(const k of ['options','options_hi'])if(Array.isArray(out[k]))out[k]=out[k].map(v=>expand(v,o.media));delete out.media;return out;}
 function packObject(o){
  const out={...o},map={};const old=o.media||{};
  function one(s){const result=String(s??'').replace(token,(_,id,data)=>{png(data);if(Object.hasOwn(map,id)&&map[id]!==data)throw Error('Conflicting asset ID');map[id]=data;return '[[image:'+id+']]';});
   if(result.includes('[[img:'))throw Error('Malformed image token');for(const m of result.matchAll(ref))if(!Object.hasOwn(map,m[1])){if(!Object.hasOwn(old,m[1]))throw Error('Missing image attachment');png(old[m[1]]);map[m[1]]=old[m[1]];}
   if(result.replace(ref,'').includes('[[image:'))throw Error('Malformed image reference');return result;}
  for(const k of ['en','hi'])if(typeof out[k]==='string')out[k]=one(out[k]);for(const k of ['options','options_hi'])if(Array.isArray(out[k]))out[k]=out[k].map(one);
  delete out.media;if(Object.keys(map).length){if(Object.keys(map).length>4)throw Error('Maximum four images per question or solution');out.media=map;if(new TextEncoder().encode(JSON.stringify(out)).length>185000)throw Error('Combined image assets too large; use native figures or crop');}return out;
 }
 function packRow(row){return {...row,content:packObject(row.content||{}),explanation:packObject(row.explanation||{})};}
 function validateText(s){const stripped=String(s??'').replace(token,(_,id,data)=>{png(data);return '[[image:'+id+']]';});if(stripped.includes('[[img:'))throw Error('Malformed image token');return stripped;}
 function make(d,data){const {w,h}=png(data);const img=d.createElement('img');img.src='data:image/png;base64,'+data;img.alt='Question illustration';img.className='mm-question-image';img.width=w;img.height=h;img.decoding='async';return img;}
 async function fromFile(file){
  if(!file||file.size>5000000||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Select a PNG, JPEG or WebP image under 5 MB');
  const raw=new Uint8Array(await file.arrayBuffer());const ext=file.type==='image/jpeg'?'jpg':file.type.split('/')[1];g.MMExtract.imageDimensions(raw,ext);
  const bmp=await createImageBitmap(file);try{const factor=Math.min(1,1200/Math.max(bmp.width,bmp.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bmp.width*factor));canvas.height=Math.max(1,Math.round(bmp.height*factor));canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob||blob.size>45000)throw Error('PNG too large for safe inline asset; crop to the relevant diagram or use drawing tools (45 KB encoded image limit)');
   const bytes=new Uint8Array(await blob.arrayBuffer()),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join(''),data=btoa(String.fromCharCode(...bytes));png(data);return '[[img:'+hash+':'+data+']]';
  }finally{bmp.close();}
 }
 function render(root){const d=root?.ownerDocument;if(!d?.createTreeWalker)return;const walker=d.createTreeWalker(root,4),nodes=[];while(walker.nextNode()){const n=walker.currentNode;if(n.nodeValue.includes('[[img:')&&!n.parentElement.closest('textarea,input,script,style,pre,code,.mmt-no-math,[contenteditable="true"]'))nodes.push(n)}for(const n of nodes){let s=n.nodeValue,i=0;const f=d.createDocumentFragment();for(const m of s.matchAll(token)){try{const el=make(d,m[2]);f.append(d.createTextNode(s.slice(i,m.index)),el);i=m.index+m[0].length}catch{}}if(i){f.append(d.createTextNode(s.slice(i)));n.replaceWith(f)}}}
 function packDeep(value){if(Array.isArray(value))return value.map(packDeep);if(!value||typeof value!=='object')return value;if(value.content&&value.explanation)return packRow(value);const out={};for(const [k,v] of Object.entries(value))out[k]=packDeep(v);return out;}
 g.MMMedia=Object.freeze({png,expand,unpackObject,packObject,packRow,packDeep,validateText,make,fromFile,render,token,ref});
})(window);
