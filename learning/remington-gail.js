/* Context adapter for MIT licensed SIL layout, not SSC's proprietary IME. */
(function(g){
const map=g.MMRemingtonGailMap;
function key(code,shift=false,alt=false){return map[(alt?'A':'')+(shift?'S':'')+':'+code]??null;}
const vowels={'अ|ा':'आ','आ|ॅ':'ऑ','आ|े':'ओ','आ|ै':'औ','इ|र्':'ई','उ|ु':'ऊ','ए|ॅ':'ऍ','ए|े':'ऐ','ा|ॅ':'ॉ','ा|े':'ो','ा|ै':'ौ','ॅ|ं':'ँ','।|।':'॥','ृ|ृ':'ॄ','ॉ|ं':'ाँ','ं|ॅ':'ँ','ॅ|ा':'ँ','‘|‘':'“','’|’':'”'};
const nuktaMap=Object.fromEntries(Array.from('नरळकखगजडढफय').map((x,i)=>[x,Array.from('ऩऱऴक़ख़ग़ज़ड़ढ़फ़य़')[i]]));
function edit(prefix,code,shift=false,alt=false){
 const v=key(code,shift,alt);if(v===null)return null;
 if(!alt){
  if(v==='ा'&&/[\u0904-\u0939]्\u200d?$/.test(prefix))return {remove:prefix.endsWith('\u200d')?2:1,text:''};
  if(code==='Backquote'&&!shift&&nuktaMap[prefix.slice(-1)])return {remove:1,text:nuktaMap[prefix.slice(-1)]};
  const tail=prefix.slice(-1),r=vowels[tail+'|'+v];if(r)return {remove:1,text:r};
  if(code==='Digit3'&&shift&&/[0-9;,()/*\-‘’“”÷×! ]$/.test(prefix))return {remove:0,text:':'};
 }
 return {remove:0,text:v};
}
g.MMRemingtonGail=Object.freeze({key,edit});
})(window);
